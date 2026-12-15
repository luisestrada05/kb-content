/**
 * Ingestion plugin — kb-content
 *
 * Carga en la KB las reglas de negocio (rules/**.yaml), las notas de decisión
 * del vault (vault/decisiones/), los estándares por capa
 * (standards/<capa>/*.yaml), las lecciones (lessons/<area>/*.yaml), el
 * catálogo de componentes (catalogo/) y los precedentes
 * (precedentes/<area>/*.yaml). La lógica de ingesta vive en el motor
 * (`@kb/mcp-server/content`); aquí solo se decide de dónde se lee y cómo se
 * resume una decisión de este negocio.
 *
 * Uso (local):
 *   kb-ingest ingest --db ./kb.db --plugin ./plugin/ingest.mjs --opt root=./rules --opt vault=./vault \
 *     --opt standards=./standards --opt lessons=./lessons --opt catalogo=./catalogo --opt precedentes=./precedentes
 */
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  findYamlFiles,
  loadStandards,
  ingestDecisionNotes,
  ingestRuleFiles,
  ingestStandardFiles,
  loadLessons,
  ingestLessonFiles,
  loadCatalog,
  ingestCatalog,
  loadPrecedents,
  ingestPrecedentFiles,
} from '@kb/mcp-server/content'
import * as content from '@kb/mcp-server/content'
import { loadDecisions, decisionSummary } from './decisions.mjs'

const REPO_ROOT = join(fileURLToPath(import.meta.url), '..', '..')

function dirOption(ctx, key, fallback) {
  return ctx.options?.[key] ? String(ctx.options[key]) : join(REPO_ROOT, fallback)
}

export default {
  name: 'kb-content',
  description:
    'Reglas, decisiones, estándares, lecciones, catálogo, precedentes, constitución y narrativas (--opt root=, vault=, standards=, lessons=, catalogo=, precedentes=, constitucion=, narrativas=)',

  async run(ctx) {
    const files = findYamlFiles(dirOption(ctx, 'root', 'rules'))
    const decisions = loadDecisions(join(dirOption(ctx, 'vault', 'vault'), 'decisiones'))
    const opts = { decisions, summarize: decisionSummary }

    // Las decisiones primero: las aristas justified_by tienen llave foránea.
    ingestDecisionNotes(ctx, decisions, { summarize: decisionSummary })
    const standards = ingestStandardFiles(ctx, loadStandards(dirOption(ctx, 'standards', 'standards')), opts)
    const rules = ingestRuleFiles(ctx, files, opts)
    // Las lecciones al final: enlazan a reglas y decisiones que ya deben existir.
    const lessons = ingestLessonFiles(ctx, loadLessons(dirOption(ctx, 'lessons', 'lessons')))
    // El catálogo después de reglas y lecciones: ellas crean los objetos y él
    // les agrega la ubicación. Los precedentes al final: enlazan a todo lo anterior.
    const catalog = ingestCatalog(ctx, loadCatalog(dirOption(ctx, 'catalogo', 'catalogo')))
    const precedents = ingestPrecedentFiles(
      ctx,
      loadPrecedents(dirOption(ctx, 'precedentes', 'precedentes'))
    )

    // La constitución después del catálogo: enlaza cada dominio con sus repos.
    // Si el motor es anterior a la constitución, se omite en vez de fallar.
    let constitution = { domains: 0, principles: 0, edges: 0 }
    if (typeof content.ingestConstitution === 'function') {
      constitution = content.ingestConstitution(
        ctx,
        content.loadConstitution(dirOption(ctx, 'constitucion', 'constitucion'))
      )
    } else {
      ctx.log('motor sin soporte de constitución: actualiza @kb/mcp-server para ingerir constitucion/')
    }

    // Versión de la KB (commit de kb-content que la construyó): `kb_get kb:version`.
    // Los agentes la citan en lo que publican, para saber con qué KB se generó.
    const version = ctx.options?.version ? String(ctx.options.version) : 'local'
    ctx.entities.upsert({
      id: 'kb:version',
      type: 'meta',
      name: 'Versión de la KB',
      body: `KB ${version}. Cítala como "KB ${version}" en la línea "Generado con:" de DISEÑO, ESPECIFICACIÓN, VEREDICTO y CIERRE.`,
      metadata: { version },
    })
    ctx.search.clearTerms('kb:version')
    ctx.search.addTerms('kb:version', ['version_kb', 'version'])

    // Las narrativas al final: enlazan a reglas, lecciones y objetos ya creados.
    let narratives = { narratives: 0, edges: 0 }
    if (typeof content.ingestNarratives === 'function') {
      narratives = content.ingestNarratives(
        ctx,
        content.loadNarratives(dirOption(ctx, 'narrativas', 'narrativas'))
      )
    } else {
      ctx.log('motor sin soporte de narrativas: actualiza @kb/mcp-server para ingerir narrativas/')
    }

    const edges =
      rules.edges +
      standards.edges +
      lessons.edges +
      catalog.edges +
      precedents.edges +
      constitution.edges +
      narratives.edges
    ctx.log(
      `ingested ${rules.rules} rules, ${decisions.size} decisions, ${standards.standards} standards, ` +
        `${lessons.lessons} lessons, ${catalog.components} components in ${catalog.repos} repos, ` +
        `${precedents.precedents} precedents, ${constitution.domains} domains, ` +
        `${constitution.principles} principles, ${narratives.narratives} narratives, ${edges} edges`
    )
  },
}
