---
description: Registra en Jira una decisión o un desvío del diseño (resolver un pendiente, cambiar el alcance de una sub-tarea) sin perder historia
mode: agent
---
# Registrar una decisión o un desvío

Úsalo cuando, durante el desarrollo, alguien confirma un **pendiente de decisión** del diseño o se **desvía** de lo diseñado. El objetivo: que quien lea la épica (persona o agente) vea el diseño vigente y el porqué de cada cambio.

La épica tiene el formato del prompt `publicar-en-jira`. **Solo tocas lo que se indica abajo**; nunca reescribas otras secciones de la épica.

## Paso 1 — Entender la decisión

Pide (si no te lo dieron): la épica, qué se decidió, el motivo, quién lo decidió y qué sub-tareas afecta. Si el motivo no está claro, pregúntalo: una decisión sin porqué no sirve al siguiente que la lea.

Lee la épica y las sub-tareas afectadas antes de proponer cambios.

## Paso 2 — Proponer 🧑

Muestra exactamente lo que vas a cambiar y **espera aprobación**:

1. **Épica → Registro de decisiones:** una fila nueva al final (nunca edites ni borres filas anteriores):
   `| <AAAA-MM-DD> | <decisión> | <motivo> | <quién> | <claves de sub-tareas> |`
2. **Épica → Pendientes de decisión:** si resuelve un pendiente, márcalo `[x]` y agrega al final ` → ver decisión del <AAAA-MM-DD>`. No lo borres.
3. **Sub-tareas afectadas**, solo si cambia lo que hay que hacer:
   - Actualiza **Alcance**, **Criterios de aceptación** o **Contexto técnico** para que reflejen lo vigente.
   - Agrega un comentario: `DECISIÓN <AAAA-MM-DD>: <decisión>. Antes: <lo que decía>. Motivo: <motivo>. Ver épica <EPICA>.`
4. Si la decisión cambia el **Diseño** o las **Actividades** de la épica (p. ej. un objeto nuevo, una actividad que ya no aplica), propón el cambio en esa sección y menciónalo en la fila del registro.

## Paso 3 — Aplicar

Con el MCP de Atlassian, aplica solo lo aprobado. Antes de guardar la descripción de la épica, vuelve a leerla: si cambió desde el Paso 1 (otra persona la editó), detente y vuelve a proponer sobre la versión nueva para no pisar sus cambios.

## Paso 4 — ¿Va a la KB?

Pregunta: *"¿Esta decisión debería aplicar siempre, no solo en esta épica?"* Si sí, propón una nota de decisión (`DEC-…`) para `kb-content/vault/decisiones/` **por PR**, sin datos internos en el repo público.
