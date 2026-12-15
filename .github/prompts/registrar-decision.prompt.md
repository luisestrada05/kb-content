---
description: Registra en Jira, como comentario de la épica, una decisión o un desvío del diseño, para leer su evolución en orden cronológico
mode: agent
---
# Registrar una decisión o un desvío

Úsalo cuando, durante el desarrollo, alguien confirma un **pendiente** del diseño o se **desvía** de lo diseñado.

La épica tiene el formato del prompt `publicar-en-jira`: la **descripción** es la narrativa del negocio y **no se toca**; el diseño y su evolución viven en los **comentarios**, en orden cronológico. Jira pone el autor y la fecha.

**Regla de oro: solo se agregan comentarios. Nunca edites ni borres comentarios anteriores**, aunque estén equivocados: la corrección es otro comentario.

## Paso 1 — Entender

Pide (si no te lo dieron): la épica, qué se decidió, el motivo, quién lo decidió y qué sub-tareas afecta. Si el motivo no está claro, pregúntalo: una decisión sin porqué no sirve al siguiente que la lea.

Lee los comentarios de la épica: el último `DISEÑO vN` y las `DECISIÓN`/`DESVÍO` posteriores. Así sabes cuál es el diseño vigente y qué pendientes (`P1`, `P2`…) siguen abiertos.

## Paso 2 — Proponer 🧑

Elige el tipo y muestra el comentario exacto. **Espera aprobación.**

- `DECISIÓN`: se resolvió un pendiente o se eligió entre opciones que el diseño dejó abiertas.
- `DESVÍO`: se hace algo distinto a lo que dice el diseño vigente.

```
DECISIÓN | DESVÍO
Resuelve: <P1, P2… o "—">
Afecta: <claves de sub-tareas>
Decidió: <quién>

Qué se decidió: <la decisión>
Antes decía: <lo que decía el diseño vigente; "—" si era un pendiente>
Por qué: <el motivo>
Impacto: <qué cambia en las sub-tareas, objetos o estimación; "ninguno" si nada>
KB: pendiente | no aplica
```

**`KB:`** — pregunta: *"¿Esta decisión debería aplicar siempre, no solo en esta épica?"* Sí o con duda → `pendiente`; no → `no aplica`. Es lo que revisa cada día `scripts/kb-pendientes.mjs` (y el workflow `Pendientes de la KB`): una `pendiente` sigue en la lista hasta que exista su nota `DEC`.

Por cada sub-tarea afectada en la que **cambie lo que hay que hacer**, propón también:
- Un comentario corto en la sub-tarea: `DECISIÓN — ver comentario del <AAAA-MM-DD> en la épica <EPICA>: <una línea>`.
- La actualización de su **Alcance**, **Criterios de aceptación** o **Contexto técnico**, para que la sub-tarea diga lo vigente.

## Paso 3 — ¿Toca consolidar?

Si después del último `DISEÑO vN` ya hay **5 o más** `DECISIÓN`/`DESVÍO`, o uno de ellos cambia la estructura del diseño (objetos nuevos, actividades que ya no aplican), propón publicar un comentario `DISEÑO v<N+1>` con la plantilla de `publicar-en-jira` y esta primera línea bajo el encabezado:

`Reemplaza a DISEÑO v<N>. Incorpora: <fechas o resumen de las decisiones>.`

Así quien llegue después lee un solo diseño en vez de reconstruirlo comentario por comentario.

## Paso 4 — Aplicar

Con el MCP de Atlassian, aplica solo lo aprobado.

## Paso 5 — ¿Va a la KB?

Si quedó `KB: pendiente`, propón ya la nota de decisión (`DEC-…`, `proposed`) para `vault/decisiones/` **por PR** en el kb-content de la organización, con `origen: jira:<ISSUE>#comment-<id del comentario publicado>`. Esa cita es la que la saca de la lista de pendientes. Si el dev prefiere hacerlo después, queda en la lista y el prompt `cierre-del-dia` la retoma.

Si al revisarla después resulta que no aplica, no se edita el comentario: se agrega `KB-RESUELTO comment-<id>: no aplica` en la misma issue.

**Siguiente paso:** vuelve a donde estabas. Si una sub-tarea afectada ya tenía especificación y cambió lo que hay que hacer, prompt `especificar-subtarea` para su `ESPECIFICACIÓN v<N+1>`. Si dudas, prompt `que-sigue`.
