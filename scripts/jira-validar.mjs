#!/usr/bin/env node
/**
 * Valida que la configuración de Jira y el archivo de publicación de una tarea
 * tengan SIEMPRE la misma estructura, y que la publicación cumpla las reglas
 * del equipo antes de crear nada en Jira.
 *
 *   node scripts/jira-validar.mjs config [ruta]
 *   node scripts/jira-validar.mjs publicacion <ruta> [--config ruta]
 *
 * La configuración real vive fuera del repo: ~/.kb/jira.config.json
 * (formato: jira/jira.config.example.json). Sin dependencias externas.
 */
import { readFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const CONFIG_DEFAULT = join(homedir(), '.kb', 'jira.config.json')
const TIPOS = ['historia', 'subtarea', 'control_cambios', 'testing']
const SUBTAREAS_DINAMICAS = ['desde_diseno', 'desde_casos_de_prueba']

const errores = []
const avisos = []
const err = (m) => errores.push(m)
const aviso = (m) => avisos.push(m)

const esObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const esTexto = (v) => typeof v === 'string' && v.trim() !== ''

function leer(ruta) {
  if (!existsSync(ruta)) {
    console.error(`✖ No existe: ${ruta}`)
    process.exit(2)
  }
  try {
    return JSON.parse(readFileSync(ruta, 'utf8'))
  } catch (e) {
    console.error(`✖ ${ruta} no es JSON válido: ${e.message}`)
    process.exit(2)
  }
}

function soloClaves(obj, permitidas, donde) {
  for (const k of Object.keys(obj)) {
    if (!permitidas.includes(k)) err(`${donde}: campo "${k}" no está en el formato (permitidos: ${permitidas.join(', ')})`)
  }
}

function validarConfig(c) {
  if (!esObj(c)) return err('config: debe ser un objeto')
  soloClaves(c, ['version', 'proyecto', 'tipos_issue', 'estimacion', 'campos_personalizados', 'historias_fijas', 'asignados', 'etiquetas'], 'config')
  if (c.version !== 1) err('config.version: debe ser 1')
  if (c.etiquetas !== undefined) {
    if (!esObj(c.etiquetas)) err('config.etiquetas: debe ser un objeto')
    else {
      soloClaves(c.etiquetas, ['pendiente_priorizacion'], 'config.etiquetas')
      const e = c.etiquetas.pendiente_priorizacion
      if (e !== undefined && (!esTexto(e) || /\s/.test(e))) err('config.etiquetas.pendiente_priorizacion: texto sin espacios (Jira no acepta espacios en etiquetas)')
    }
  }

  if (!esObj(c.proyecto) || !esTexto(c.proyecto.clave)) err('config.proyecto.clave: obligatorio')
  if (!esObj(c.tipos_issue)) err('config.tipos_issue: obligatorio')
  else for (const t of TIPOS) if (!esTexto(c.tipos_issue[t])) err(`config.tipos_issue.${t}: obligatorio`)

  const e = c.estimacion
  if (!esObj(e)) err('config.estimacion: obligatorio')
  else {
    if (!['horas', 'story_points'].includes(e.unidad)) err('config.estimacion.unidad: "horas" o "story_points"')
    if (!(e.max_por_subtarea > 0)) err('config.estimacion.max_por_subtarea: número mayor a 0')
    if (!(e.qa_porcentaje >= 0 && e.qa_porcentaje <= 100)) err('config.estimacion.qa_porcentaje: entre 0 y 100')
    if (e.max_objetos_por_subtarea !== undefined && !(Number.isInteger(e.max_objetos_por_subtarea) && e.max_objetos_por_subtarea > 0)) err('config.estimacion.max_objetos_por_subtarea: entero mayor a 0')
  }

  const ta = c.campos_personalizados?.tipo_actividad
  if (!esObj(ta) || !esTexto(ta.id) || !esObj(ta.valores)) err('config.campos_personalizados.tipo_actividad: requiere "id" y "valores"')

  if (!Array.isArray(c.historias_fijas) || c.historias_fijas.length === 0) err('config.historias_fijas: lista no vacía')
  else {
    const claves = new Set()
    c.historias_fijas.forEach((h, i) => {
      const d = `config.historias_fijas[${i}]`
      if (!esTexto(h.clave)) err(`${d}.clave: obligatorio`)
      else if (claves.has(h.clave)) err(`${d}.clave: "${h.clave}" repetida`)
      else claves.add(h.clave)
      if (!esTexto(h.titulo)) err(`${d}.titulo: obligatorio`)
      if (!TIPOS.includes(h.tipo)) err(`${d}.tipo: uno de ${TIPOS.join(', ')}`)
      const s = h.subtareas
      if (!(Array.isArray(s) || SUBTAREAS_DINAMICAS.includes(s))) {
        err(`${d}.subtareas: lista o uno de ${SUBTAREAS_DINAMICAS.join(', ')}`)
      }
    })
    if (!claves.has('desarrollo')) err('config.historias_fijas: falta la historia con clave "desarrollo"')
  }

  if (!esObj(c.asignados) || !esTexto(c.asignados.default)) err('config.asignados.default: obligatorio')
  else if (/ACCOUNT_ID/.test(c.asignados.default)) err('config.asignados.default: sigue con el valor de ejemplo; pon tu accountId')
}

const PARECE_TECNICO = /\b(select|insert|update|delete|exec)\b|\b[A-Z]{2}[A-Z0-9]{4,}\b|\w+\.(sql|java|ts)\b|\b[A-Z][a-z]{2}_[A-Z]\w+/

function validarPublicacion(p, c) {
  if (!esObj(p)) return err('publicacion: debe ser un objeto')
  soloClaves(p, ['version', 'epica', 'nombre', 'diseno', 'estado_diseno', 'historias', 'orden_sugerido'], 'publicacion')
  if (p.version !== 1) err('publicacion.version: debe ser 1')
  const clave = c.proyecto?.clave
  if (!esTexto(p.epica) || (clave && !p.epica.startsWith(`${clave}-`))) err(`publicacion.epica: clave de la épica del proyecto ${clave ?? ''}`)
  if (!esTexto(p.nombre)) err('publicacion.nombre: nombre corto de la iniciativa (va en el título de cada historia)')
  else if (p.nombre.length > 60) err('publicacion.nombre: máximo 60 caracteres')
  if (!esTexto(p.diseno)) err('publicacion.diseno: ruta al diseño')
  if (p.estado_diseno !== 'cerrado') err('publicacion.estado_diseno: el diseño debe estar "cerrado" antes de publicar')
  if (!Array.isArray(p.historias) || p.historias.length === 0) return err('publicacion.historias: lista no vacía')

  const fijas = new Map((c.historias_fijas ?? []).map((h) => [h.clave, h]))
  const max = c.estimacion?.max_por_subtarea ?? 8
  const maxObjetos = c.estimacion?.max_objetos_por_subtarea ?? 3
  const valoresActividad = Object.keys(c.campos_personalizados?.tipo_actividad?.valores ?? {})
  const roles = Object.keys(c.asignados ?? {})
  let totalDesarrollo = 0

  p.historias.forEach((h, i) => {
    const d = `historias[${i}]`
    soloClaves(h, ['clave', 'titulo', 'jira_id', 'subtareas'], d)
    if (!esTexto(h.clave)) err(`${d}.clave: obligatorio`)
    if (!esTexto(h.titulo)) err(`${d}.titulo: obligatorio`)
    if (!Array.isArray(h.subtareas)) return err(`${d}.subtareas: lista`)

    h.subtareas.forEach((s, j) => {
      const ds = `${d}.subtareas[${j}]`
      soloClaves(s, ['titulo', 'estimado', 'tipo_actividad', 'rol', 'capa', 'descripcion', 'jira_id'], ds)
      if (!esTexto(s.titulo)) err(`${ds}.titulo: obligatorio`)
      else if (PARECE_TECNICO.test(s.titulo)) aviso(`${ds}.titulo: parece técnico ("${s.titulo}"); debe ser funcional`)
      if (typeof s.estimado !== 'number' || s.estimado <= 0) err(`${ds}.estimado: número mayor a 0 (en ${c.estimacion?.unidad ?? 'la unidad de la config'})`)
      else if (s.estimado > max) err(`${ds}.estimado: ${s.estimado} supera el máximo de ${max}; partir en sub-tareas`)
      if (!valoresActividad.includes(s.tipo_actividad)) err(`${ds}.tipo_actividad: uno de ${valoresActividad.join(', ')}`)
      if (!roles.includes(s.rol)) err(`${ds}.rol: uno de ${roles.join(', ')}`)
      if (s.capa !== undefined && !['bd', 'ms', 'web'].includes(s.capa)) err(`${ds}.capa: bd, ms o web`)

      // Las sub-tareas predefinidas en la config (análisis, paquete, QA…) no
      // necesitan descripción propia; las que salen del diseño, sí.
      const predefinida = Array.isArray(fijas.get(h.clave)?.subtareas)
      const desc = s.descripcion
      if (desc === undefined && predefinida) return
      if (!esObj(desc)) return err(`${ds}.descripcion: obligatoria`)
      soloClaves(desc, ['objetivo', 'alcance', 'criterios_aceptacion', 'contexto_tecnico', 'trazabilidad'], `${ds}.descripcion`)
      if (!esTexto(desc.objetivo)) err(`${ds}.descripcion.objetivo: obligatorio`)
      if (!esTexto(desc.alcance) || desc.alcance.trim().length < 40) err(`${ds}.descripcion.alcance: detallarlo (qué cubre y qué no)`)
      else if (desc.alcance.trim() === desc.objetivo?.trim()) err(`${ds}.descripcion.alcance: no puede repetir el objetivo`)
      const ca = desc.criterios_aceptacion
      if (!Array.isArray(ca) || ca.filter(esTexto).length < 2) err(`${ds}.descripcion.criterios_aceptacion: al menos 2 verificables`)
      if (!esTexto(desc.trazabilidad)) err(`${ds}.descripcion.trazabilidad: obligatoria`)

      // Sub-tareas de desarrollo chicas: una capa y pocos objetos, para que el
      // agente las implemente en una sola sesión sin perder el contexto.
      if (h.clave === 'desarrollo') {
        if (s.capa === undefined) err(`${ds}.capa: obligatoria en desarrollo (una sola capa por sub-tarea)`)
        const objetos = desc.contexto_tecnico?.objetos
        if (!Array.isArray(objetos) || objetos.length === 0) err(`${ds}.descripcion.contexto_tecnico.objetos: lista los objetos que toca`)
        else if (objetos.length > maxObjetos) err(`${ds}: toca ${objetos.length} objetos (máximo ${maxObjetos}); partir en sub-tareas`)
      }

      if (h.clave === 'desarrollo' && typeof s.estimado === 'number') totalDesarrollo += s.estimado
    })
  })

  for (const [k] of fijas) {
    if (!p.historias.some((h) => h.clave === k)) err(`publicacion.historias: falta la historia fija "${k}" de la config`)
  }
  for (const h of p.historias) {
    if (esTexto(h.clave) && !fijas.has(h.clave)) aviso(`historia "${h.clave}" no está en la config: es una historia funcional adicional`)
  }

  const qa = p.historias.find((h) => h.clave === 'testing_qa')
  const pct = c.estimacion?.qa_porcentaje
  if (qa && pct !== undefined && totalDesarrollo > 0) {
    const esperado = Math.round(((totalDesarrollo * pct) / 100) * 100) / 100
    const real = qa.subtareas.reduce((a, s) => a + (typeof s.estimado === 'number' ? s.estimado : 0), 0)
    if (Math.abs(real - esperado) > 0.01) err(`testing_qa: suma ${real}, debe ser ${pct}% de desarrollo (${totalDesarrollo}) = ${esperado}`)
  }
}

const [modo, ruta, ...resto] = process.argv.slice(2)
const iCfg = resto.indexOf('--config')
const rutaConfig = iCfg >= 0 ? resto[iCfg + 1] : modo === 'config' && ruta ? ruta : CONFIG_DEFAULT

if (modo === 'config') {
  validarConfig(leer(rutaConfig))
} else if (modo === 'publicacion' && ruta) {
  const c = leer(rutaConfig)
  validarConfig(c)
  if (errores.length === 0) validarPublicacion(leer(ruta), c)
} else {
  console.error('Uso:\n  node scripts/jira-validar.mjs config [ruta]\n  node scripts/jira-validar.mjs publicacion <ruta> [--config ruta]')
  process.exit(2)
}

for (const a of avisos) console.log(`⚠ ${a}`)
for (const e of errores) console.log(`✖ ${e}`)
if (errores.length > 0) {
  console.log(`\n✖ ${errores.length} error(es). No publicar hasta corregir.`)
  process.exit(1)
}
console.log(`✔ Estructura válida${avisos.length ? ` (${avisos.length} aviso(s))` : ''}`)
