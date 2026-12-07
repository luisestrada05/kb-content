#!/usr/bin/env node
/**
 * Lista las decisiones de Jira que quedaron marcadas para la KB y todavía no
 * llegan a ella. Sin dependencias y sin IA: solo cruza Jira con vault/.
 *
 * Una DECISIÓN o un DESVÍO (prompt registrar-decision) lleva la línea
 *   KB: pendiente     → debe volverse nota DEC en vault/decisiones/
 *   KB: no aplica     → se queda solo en la épica
 * Queda resuelta cuando
 *   - una nota de vault/ cita en su `origen` "<ISSUE>#comment-<id>", o
 *   - un comentario posterior de la misma issue dice
 *     "KB-RESUELTO comment-<id>: <DEC-… | no aplica>".
 *
 * Uso:
 *   JIRA_URL=https://tu-sitio JIRA_TOKEN=… [JIRA_EMAIL=…] JIRA_PROJECT=PROJ \
 *     node scripts/kb-pendientes.mjs [--vault vault] [--json]
 *
 * Con JIRA_EMAIL usa autenticación básica (Jira Cloud: correo + API token);
 * sin él, Bearer (token personal de Jira Server / Data Center).
 * Si falta JIRA_URL o JIRA_TOKEN, avisa y sale con 0: así el workflow
 * programado no falla en repos sin credenciales (p. ej. la base genérica).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { jiraClient } from './lib/jira.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const opt = (name, def) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : def
}

const VAULT = opt('--vault', 'vault')
const AS_JSON = flag('--json')
const { JIRA_URL, JIRA_TOKEN, JIRA_EMAIL, JIRA_PROJECT } = process.env

if (!JIRA_URL || !JIRA_TOKEN) {
  console.error('kb-pendientes: sin JIRA_URL / JIRA_TOKEN, no hay nada que revisar.')
  process.exit(0)
}
if (!JIRA_PROJECT) {
  console.error('kb-pendientes: falta JIRA_PROJECT (clave del proyecto, p. ej. PROJ).')
  process.exit(2)
}

const jira = jiraClient({ url: JIRA_URL, token: JIRA_TOKEN, email: JIRA_EMAIL })
const { base, searchIssues, comments, text } = jira

const HEADER = /^[\s*_#]*(?:h\d\.\s*)?[*_]*(DECISIÓN|DECISION|DESVÍO|DESVIO)\b/i
const PENDING = /^[\s*_]*KB:[*_]*\s*pendiente\b/im
const RESOLVED = /KB-RESUELTO\s+comment-(\d+)\s*:\s*([^\n]+)/gi

function vaultText(dir) {
  let all = ''
  const walk = (d) => {
    let entries = []
    try {
      entries = readdirSync(d)
    } catch {
      return
    }
    for (const name of entries) {
      const p = join(d, name)
      if (statSync(p).isDirectory()) walk(p)
      else if (name.endsWith('.md')) all += readFileSync(p, 'utf-8') + '\n'
    }
  }
  walk(dir)
  return all
}

const vault = vaultText(VAULT)
const issues = await searchIssues(`project = "${JIRA_PROJECT}" AND comment ~ "\\"KB: pendiente\\"" ORDER BY updated DESC`)

const pending = []
for (const { key, summary } of issues) {
  const list = await comments(key)
  const resolved = new Map()
  for (const c of list) for (const m of text(c.body).matchAll(RESOLVED)) resolved.set(m[1], m[2].trim())

  for (const c of list) {
    const body = text(c.body)
    if (!HEADER.test(body) || !PENDING.test(body)) continue
    const ref = `${key}#comment-${c.id}`
    const cited = new RegExp(`(?<![A-Z0-9_-])${ref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\d)`)
    if (cited.test(vault) || resolved.has(String(c.id))) continue
    const tipo = HEADER.exec(body)[1].toUpperCase().replace('DECISION', 'DECISIÓN').replace('DESVIO', 'DESVÍO')
    const que = /Qu[ée] se decidi[óo]:\s*([^\n]+)/i.exec(body)?.[1]?.trim() ?? body.split('\n')[1]?.trim() ?? ''
    const fecha = (c.created ?? '').slice(0, 10)
    pending.push({
      ref,
      issue: key,
      resumen_issue: summary,
      tipo,
      fecha,
      dias: fecha ? Math.floor((Date.now() - Date.parse(fecha)) / 86_400_000) : null,
      autor: c.author?.displayName ?? c.author?.name ?? '—',
      que_se_decidio: que,
      url: `${base}/browse/${key}?focusedCommentId=${c.id}`,
    })
  }
}

pending.sort((a, b) => (a.fecha < b.fecha ? -1 : 1))

if (AS_JSON) {
  console.log(JSON.stringify(pending, null, 2))
} else if (pending.length === 0) {
  console.log('Sin decisiones pendientes de pasar a la KB.')
} else {
  console.log(`## ${pending.length} decisión(es) marcadas "KB: pendiente" sin nota en la KB\n`)
  console.log('| Desde | Autor | Issue | Decisión | Origen para la nota |')
  console.log('|---|---|---|---|---|')
  for (const p of pending) {
    const que = p.que_se_decidio.replace(/\|/g, '\\|').slice(0, 120)
    console.log(`| ${p.fecha} (${p.dias} d) | ${p.autor} | [${p.issue}](${p.url}) | ${p.tipo}: ${que} | \`jira:${p.ref}\` |`)
  }
  console.log(
    '\nCada una se resuelve con una nota en `vault/decisiones/` cuyo `origen` cite `jira:<ISSUE>#comment-<id>` ' +
      '(prompt `cierre-del-dia`), o con un comentario `KB-RESUELTO comment-<id>: no aplica` en la issue.'
  )
}
