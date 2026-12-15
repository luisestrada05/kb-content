#!/usr/bin/env node
/**
 * Reporte de uso de la KB: qué tanto se consultó y qué tanto se aportó en los
 * últimos N días. Sin IA: cuenta lo que ya queda escrito.
 *
 *  - Consulta: en los comentarios fijos de Jira (DISEÑO, ESPECIFICACIÓN,
 *    VEREDICTO, HALLAZGO, CIERRE) cuenta los IDs de la KB citados
 *    (P-, L-, R-, DEC-, STD-, N-, CONST-), lo marcado [NUEVO] y lo que dijo
 *    "sin precedente en la KB".
 *  - Aporte: en el historial de git de kb-content, quién agregó o cambió qué
 *    (reglas, lecciones, precedentes, decisiones, narrativas…).
 *
 * Uso:
 *   JIRA_URL=… JIRA_TOKEN=… [JIRA_EMAIL=…] JIRA_PROJECT=PROJ \
 *     node scripts/kb-uso.mjs [--dias 7] [--json]
 * Sin credenciales de Jira, reporta solo el aporte (git).
 */
import { execFileSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { jiraClient } from './lib/jira.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const opt = (name, def) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : def
}
const DIAS = Number(opt('--dias', '7'))
const AS_JSON = args.includes('--json')
const desde = new Date(Date.now() - DIAS * 86_400_000)
const { JIRA_URL, JIRA_TOKEN, JIRA_EMAIL, JIRA_PROJECT } = process.env

const TIPOS = { P: 'precedente', L: 'lección', R: 'regla', E: 'excepción', DEC: 'decisión', STD: 'estándar', N: 'narrativa', CONST: 'principio' }
const ID = /\b(?:(P|L|R|E|DEC|STD|N)-[A-Z]{2,5}-\d{3,4}|(CONST)-\d{3,4})\b/g
const HEADER = /^[\s*_#]*(?:h\d\.\s*)?[*_]*(DISEÑO|ESPECIFICACIÓN|VEREDICTO|HALLAZGO|CIERRE|DECISIÓN|DESVÍO)\b/i
const VEREDICTO = /VEREDICTO:\s*(APROBAR|CAMBIOS REQUERIDOS|REQUIERE HUMANO)/i
const GENERADO = /Generado con:\s*prompts\s+(\S+)/i

// ── Consulta (Jira) ───────────────────────────────────────────────────────────
const consulta = {
  disponible: false,
  comentarios: {},
  citas: {},
  porId: {},
  nuevos: 0,
  sinPrecedente: 0,
  veredictos: {},
  conVersion: 0,
  versionesPrompts: {},
}

if (JIRA_URL && JIRA_TOKEN && JIRA_PROJECT) {
  consulta.disponible = true
  const jira = jiraClient({ url: JIRA_URL, token: JIRA_TOKEN, email: JIRA_EMAIL })
  const issues = await jira.searchIssues(`project = "${JIRA_PROJECT}" AND updated >= -${DIAS}d ORDER BY updated DESC`)
  for (const { key } of issues) {
    for (const c of await jira.comments(key)) {
      if (!c.created || Date.parse(c.created) < desde.getTime()) continue
      const body = jira.text(c.body)
      const h = HEADER.exec(body)
      if (!h) continue
      const tipo = h[1].toUpperCase()
      consulta.comentarios[tipo] = (consulta.comentarios[tipo] ?? 0) + 1

      const vistos = new Set()
      for (const m of body.matchAll(ID)) {
        if (vistos.has(m[0])) continue
        vistos.add(m[0])
        const t = TIPOS[m[1] ?? m[2]]
        consulta.citas[t] = (consulta.citas[t] ?? 0) + 1
        consulta.porId[m[0]] = (consulta.porId[m[0]] ?? 0) + 1
      }
      consulta.nuevos += (body.match(/\[NUEVO/g) ?? []).length
      if (/sin precedente en la KB/i.test(body)) consulta.sinPrecedente++
      const v = VEREDICTO.exec(body)
      if (v) consulta.veredictos[v[1].toUpperCase()] = (consulta.veredictos[v[1].toUpperCase()] ?? 0) + 1
      const g = GENERADO.exec(body)
      if (g) {
        consulta.conVersion++
        consulta.versionesPrompts[g[1]] = (consulta.versionesPrompts[g[1]] ?? 0) + 1
      }
    }
  }
}

// ── Aporte (git de kb-content) ────────────────────────────────────────────────
const AREAS = {
  rules: 'reglas',
  lessons: 'lecciones',
  precedentes: 'precedentes',
  'vault/decisiones': 'decisiones',
  narrativas: 'narrativas',
  catalogo: 'catálogo',
  standards: 'estándares',
  constitucion: 'constitución',
}
const aporte = { porPersona: {}, porArea: {}, commits: 0 }
try {
  const log = execFileSync(
    'git',
    ['-C', ROOT, 'log', `--since=${desde.toISOString()}`, '--no-merges', '--name-status', '--format=@@%aN'],
    { encoding: 'utf-8' }
  )
  let autor = null
  for (const line of log.split('\n')) {
    if (line.startsWith('@@')) {
      autor = line.slice(2)
      aporte.commits++
      continue
    }
    const m = /^([AM])\t(.+)$/.exec(line)
    if (!m || !autor) continue
    const [, estado, ruta] = m
    if (ruta.includes('/_plantillas/') || !/\.(ya?ml|md)$/.test(ruta) || ruta.endsWith('README.md')) continue
    const area = Object.keys(AREAS).find((a) => ruta.startsWith(`${a}/`))
    if (!area) continue
    const nombre = AREAS[area]
    const p = (aporte.porPersona[autor] ??= {})
    p[nombre] = (p[nombre] ?? 0) + 1
    const a = (aporte.porArea[nombre] ??= { nuevos: 0, cambiados: 0 })
    estado === 'A' ? a.nuevos++ : a.cambiados++
  }
} catch (e) {
  aporte.error = `sin historial de git: ${e.message.split('\n')[0]}`
}

// ── Salida ────────────────────────────────────────────────────────────────────
const reporte = { dias: DIAS, desde: desde.toISOString().slice(0, 10), consulta, aporte }
if (AS_JSON) {
  console.log(JSON.stringify(reporte, null, 2))
  process.exit(0)
}

const out = []
const fila = (...c) => out.push(`| ${c.join(' | ')} |`)
out.push(`# Uso de la KB — últimos ${DIAS} días (desde ${reporte.desde})`, '')

out.push('## Se consultó')
if (!consulta.disponible) {
  out.push('', '_Sin credenciales de Jira (`JIRA_URL`, `JIRA_TOKEN`, `JIRA_PROJECT`): no se midió._')
} else {
  const totalCitas = Object.values(consulta.citas).reduce((a, b) => a + b, 0)
  const reusos = (consulta.citas['precedente'] ?? 0) + (consulta.citas['lección'] ?? 0)
  out.push(
    '',
    `- **${reusos}** veces se partió de algo ya resuelto o ya aprendido (precedentes y lecciones citados).`,
    `- **${totalCitas}** citas a la KB en total; **${consulta.nuevos}** cosas marcadas \`[NUEVO]\`; **${consulta.sinPrecedente}** comentarios "sin precedente en la KB" (huecos que vale la pena cubrir).`,
    ''
  )
  fila('Comentario', 'Cuántos')
  fila('---', '---')
  for (const [t, n] of Object.entries(consulta.comentarios)) fila(t, n)
  out.push('')
  if (totalCitas) {
    fila('Tipo citado', 'Citas')
    fila('---', '---')
    for (const [t, n] of Object.entries(consulta.citas).sort((a, b) => b[1] - a[1])) fila(t, n)
    out.push('', '**Lo más citado**', '')
    for (const [id, n] of Object.entries(consulta.porId).sort((a, b) => b[1] - a[1]).slice(0, 10)) out.push(`- ${id} — ${n}`)
    out.push('')
  }
  if (Object.keys(consulta.veredictos).length) {
    out.push(`**Veredictos del revisor:** ${Object.entries(consulta.veredictos).map(([v, n]) => `${v} ${n}`).join(' · ')}`, '')
  }
  // Solo estos llevan la línea "Generado con:".
  const fijos = ['DISEÑO', 'ESPECIFICACIÓN', 'VEREDICTO', 'CIERRE'].reduce((a, t) => a + (consulta.comentarios[t] ?? 0), 0)
  if (fijos) {
    out.push(
      `**Trazabilidad:** ${consulta.conVersion} de ${fijos} comentarios dicen con qué versión se generaron` +
        (Object.keys(consulta.versionesPrompts).length
          ? ` (${Object.entries(consulta.versionesPrompts).map(([v, n]) => `${v}: ${n}`).join(', ')})`
          : '') +
        '.',
      ''
    )
  }
}

out.push('## Se aportó')
if (aporte.error) out.push('', `_${aporte.error}_`)
else if (!Object.keys(aporte.porPersona).length) out.push('', '_Nada nuevo en la KB en el periodo._')
else {
  out.push('')
  fila('Qué', 'Nuevos', 'Cambiados')
  fila('---', '---', '---')
  for (const [a, n] of Object.entries(aporte.porArea)) fila(a, n.nuevos, n.cambiados)
  out.push('', '**Quién aportó** (archivos nuevos o cambiados)', '')
  for (const [p, areas] of Object.entries(aporte.porPersona)) {
    out.push(`- ${p}: ${Object.entries(areas).map(([a, n]) => `${n} ${a}`).join(', ')}`)
  }
}
out.push('', '_Generado por `scripts/kb-uso.mjs`. Las decisiones que faltan subir: issue "Pendientes de la KB"._')
console.log(out.join('\n'))
