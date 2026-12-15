---
description: Cinco minutos al final del día — qué se aprendió y qué decisiones deben subir a la KB (nota DEC), desde el último cierre, para que nada se quede en la cabeza de alguien
mode: agent
---
# Cierre del día

Lo que se aprende en el día se olvida en una semana. Este prompt toma **cinco minutos**: junta lo que pasó, te hace tres preguntas y propone lo que vale la pena subir a la KB. **No inventa**: todo sale de lo que hiciste o de lo que respondes.

Cubre **desde el último cierre**, no solo hoy: si te saltaste días, no se pierde nada.

## Paso 1 — Desde cuándo

Lee la fecha de `~/.kb/diario/ultimo-cierre` (si no existe, usa hoy). Ese es el inicio del periodo.

## Paso 2 — Juntar lo que pasó (sin preguntar)

1. **Decisiones sin subir a la KB.** Si hay credenciales de Jira (`JIRA_URL`, `JIRA_TOKEN`), corre `node scripts/kb-pendientes.mjs` en kb-content. Si no, con el MCP de Atlassian busca en el proyecto comentarios `DECISIÓN` / `DESVÍO` con `KB: pendiente`. Quédate con las tuyas y las de tus épicas.
2. **Tu trabajo en Jira.** Con el MCP de Atlassian, comentarios que escribiste en el periodo: `DECISIÓN`, `DESVÍO`, `HALLAZGO`, `ESPECIFICACIÓN`, `VEREDICTO`.
3. **Tus notas locales.** `.kb/tareas/*/estado.md` de los repos en `~/.kb/repos-locales.yaml`: objetos nuevos, rutas que diste a mano, divergencias regla↔código que anotó el `implementador`.
4. **Tu código.** En esos repos, `git log --since=<inicio> --author=<tu correo de git> --oneline`.

Muestra un resumen corto (una línea por cosa). Si no hubo nada, dilo y salta al Paso 3.

## Paso 3 — Tres preguntas 🧑

Hazlas **una por una**, cortas. "Nada" es una respuesta válida.

1. **¿Qué aprendiste del sistema que no sabías?** (algo que hace el código, una regla, por qué algo es como es)
2. **¿Algo te sorprendió o salió mal?** (un error, un dato raro, una regla que el código no respeta, algo que costó más de lo que debía)
3. **¿Decidiste algo que no quedó escrito en Jira?** (cómo resolver algo, qué opción elegir, qué no hacer)

## Paso 4 — Clasificar y proponer 🧑

Por cada cosa del Paso 2 y del Paso 3, propone **una** de estas salidas, consultando antes la KB para no duplicar (`kb_by_term`, `kb_find`):

| Si es… | Sale como |
|---|---|
| `DECISIÓN` / `DESVÍO` con `KB: pendiente` | Nota `DEC-…` `proposed` en `vault/decisiones/` con `origen: jira:<ISSUE>#comment-<id>`, o, si al revisarla no aplica más allá de su épica, el comentario `KB-RESUELTO comment-<id>: no aplica` en esa issue |
| Una decisión de la pregunta 3 | Primero el prompt `registrar-decision` en su épica (que quede en Jira); después, si aplica siempre, la nota `DEC` |
| Algo que salió mal, con evidencia (issue, PR, incidente) | Lección (`lessons/`). Si es un incidente que necesita épica: prompt `registrar-incidente` |
| Una regla que el código no respeta, o una mala lectura | `no_significa` de la regla o lección |
| Algo nuevo del sistema | Regla (`rules/`) si es de negocio; catálogo (`catalogo/`) si es dónde vive algo |
| Una solución que podría repetirse | Precedente, pero solo cuando esté mergeado (lo propone `cerrar-tarea`) |
| Nada de lo anterior | No se sube. Está bien |

Reglas: un porqué que nadie sabe es `"heredado, sin documentar"`; algo sin evidencia no es lección; una decisión sin "por qué" no se sube hasta tenerlo.

Muestra la lista y **espera aprobación de cada propuesta**. Lo que el dev no apruebe no se escribe.

## Paso 5 — Escribir

- Lo de Jira (`KB-RESUELTO`, `registrar-decision`) con el MCP de Atlassian.
- Lo de la KB en **una sola rama del día** del kb-content **de la organización** (`git remote -v`: si no es el de la organización, detente). Corre `npm run validate`. Abre el PR solo si el dev lo pide; si ya hay un PR de cierre abierto del mismo dev, agrégalo ahí.

## Paso 6 — Marcar el cierre

Escribe la fecha de hoy en `~/.kb/diario/ultimo-cierre` y, en `~/.kb/diario/<AAAA-MM-DD>.md`, tres líneas: qué se subió, qué se descartó y qué quedó pendiente (por ejemplo, una decisión sin "por qué").

**Siguiente paso:** mañana, este mismo prompt.
