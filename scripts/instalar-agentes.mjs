#!/usr/bin/env node
/**
 * Instala, a nivel usuario, los agentes (agentes/*.agent.md) y los prompts
 * (.github/prompts/*.prompt.md) para que estén disponibles en TODOS tus repos
 * de código, no solo dentro de kb-content. A cada uno le pone el modelo de su
 * nivel según agentes/modelos.json (y ~/.kb/modelos.json si existe).
 *
 *   npm run agentes:instalar
 *   npm run agentes:instalar -- --agents-dir <ruta> --prompts-dir <ruta>
 *   npm run agentes:instalar -- --dry-run
 *
 * Genera copias (no enlaces) porque el modelo se inyecta al instalar: después
 * de cada `git pull` en kb-content vuelve a correrlo. Es idempotente y solo
 * sobreescribe archivos que él mismo generó (o enlaces viejos a este repo).
 */
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { homedir, platform } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..')
const MARCA = '<!-- generado por kb-content (npm run agentes:instalar): no lo edites aquí -->'

/** Commit de kb-content; "+cambios" si hay cambios locales sin commit en lo que se instala. */
function versionPrompts() {
  try {
    const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf-8' }).trim()
    const sha = git('rev-parse', '--short', 'HEAD')
    const dirty = git('status', '--porcelain', '--', 'agentes', '.github/prompts') !== ''
    return `kb-content@${sha}${dirty ? '+cambios' : ''}`
  } catch {
    return 'desconocida'
  }
}
const VERSION = versionPrompts()

const args = process.argv.slice(2)
const opt = (name, def) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? resolve(args[i + 1]) : def
}
const DRY = args.includes('--dry-run')

function vscodePromptsDir() {
  const h = homedir()
  if (platform() === 'darwin') return join(h, 'Library', 'Application Support', 'Code', 'User', 'prompts')
  if (platform() === 'win32') return join(process.env.APPDATA ?? join(h, 'AppData', 'Roaming'), 'Code', 'User', 'prompts')
  return join(h, '.config', 'Code', 'User', 'prompts')
}

const targets = [
  {
    tipo: 'agente',
    origen: join(ROOT, 'agentes'),
    sufijo: '.agent.md',
    destino: opt('--agents-dir', join(homedir(), '.copilot', 'agents')),
  },
  {
    tipo: 'prompt',
    origen: join(ROOT, '.github', 'prompts'),
    sufijo: '.prompt.md',
    destino: opt('--prompts-dir', vscodePromptsDir()),
  },
]

// --- modelos ---------------------------------------------------------------
const modelos = JSON.parse(readFileSync(join(ROOT, 'agentes', 'modelos.json'), 'utf-8'))
const personal = join(homedir(), '.kb', 'modelos.json')
if (existsSync(personal)) {
  const p = JSON.parse(readFileSync(personal, 'utf-8'))
  Object.assign(modelos.niveles, p.niveles ?? {})
  console.log(`Modelos: niveles sobreescritos con ${personal}`)
}

function modeloDe(nombre) {
  const nivel = modelos.asignacion[nombre]
  if (!nivel) return { nivel: null, modelo: null }
  if (!(nivel in modelos.niveles)) throw new Error(`modelos.json: "${nombre}" usa el nivel "${nivel}", que no existe`)
  return { nivel, modelo: modelos.niveles[nivel] ?? null }
}

/** Reescribe el frontmatter: quita un `model:` previo y pone el del nivel (si hay). */
function conModelo(texto, modelo) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(texto)
  // La versión va en texto visible, no en un comentario HTML: así le llega
  // seguro al modelo, que la copia en la línea "Generado con:".
  const cabecera = `${MARCA}\n> Versión de estos prompts: ${VERSION}\n`
  if (!m) return `${cabecera}\n${texto}`
  const front = m[1]
    .split(/\r?\n/)
    .filter((l) => !/^model\s*:/.test(l))
  if (modelo) front.push(`model: ${JSON.stringify(modelo)}`)
  return `---\n${front.join('\n')}\n---\n${cabecera}\n${texto.slice(m[0].length)}`
}

/** Solo tocamos lo nuestro: archivos con la marca o enlaces viejos a este repo. */
function esNuestro(ruta) {
  const st = lstatSync(ruta)
  if (st.isSymbolicLink()) return resolve(join(ruta, '..'), readlinkSync(ruta)).startsWith(ROOT)
  return readFileSync(ruta, 'utf-8').includes(MARCA)
}

// --- instalar --------------------------------------------------------------
let conflictos = 0
const sinNivel = []
for (const t of targets) {
  const archivos = readdirSync(t.origen).filter((f) => f.endsWith(t.sufijo))
  if (!DRY) mkdirSync(t.destino, { recursive: true })
  console.log(`\n${t.tipo}s → ${t.destino}`)
  for (const file of archivos) {
    const nombre = basename(file, t.sufijo)
    const { nivel, modelo } = modeloDe(nombre)
    if (!nivel) sinNivel.push(nombre)
    const destino = join(t.destino, file)
    const contenido = conModelo(readFileSync(join(t.origen, file), 'utf-8'), modelo)

    let existe = false
    try {
      lstatSync(destino)
      existe = true
    } catch {}
    if (existe && !esNuestro(destino)) {
      console.log(`  ! ${file}: ya existe y no lo generó este script — no lo toco`)
      conflictos++
      continue
    }
    const igual = existe && !lstatSync(destino).isSymbolicLink() && readFileSync(destino, 'utf-8') === contenido
    const etiqueta = `${nivel ?? 'sin nivel'}${modelo ? ` → ${modelo}` : ''}`
    if (igual) {
      console.log(`  = ${file} (${etiqueta})`)
      continue
    }
    if (!DRY) {
      if (existe) unlinkSync(destino)
      writeFileSync(destino, contenido)
    }
    console.log(`  ${existe ? '~' : '+'} ${file} (${etiqueta})`)
  }
}

if (sinNivel.length) console.log(`\nSin nivel en agentes/modelos.json: ${sinNivel.join(', ')} (usarán el modelo seleccionado).`)
console.log(`\nVersión instalada: ${VERSION}`)
console.log('\nDespués de cada git pull en kb-content, vuelve a correr: npm run agentes:instalar')
if (conflictos > 0) {
  console.log(`${conflictos} conflicto(s): bórralos o renómbralos y vuelve a correr el comando.`)
  process.exit(1)
}
