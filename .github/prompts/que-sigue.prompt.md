---
description: Dice en qué paso del flujo va una épica o issue y cuál es el siguiente, leyendo Jira, el estado local y los PR — no ejecuta nada
mode: agent
---
# ¿Qué sigue?

No hace falta memorizar el flujo: el estado ya está escrito en Jira (los encabezados fijos de los comentarios y la etiqueta de priorización) y en `.kb/tareas/<CLAVE>/estado.md`. Este prompt lo lee y dice el siguiente paso. **Solo lee**: no publica, no edita y no ejecuta el paso.

## Paso 1 — Leer

Pide la clave (épica o issue) si no te la dieron. Con el MCP de Atlassian lee:

- De la épica: sus etiquetas (la de `etiquetas.pendiente_priorizacion` en `~/.kb/jira.config.json`); si la descripción tiene la narrativa; los comentarios `HALLAZGO`, `DISEÑO PROPUESTO`, `DISEÑO vN`, `DECISIÓN`, `DESVÍO` y `CIERRE`; los pendientes `P1`, `P2`… del último diseño y cuáles resolvió una `DECISIÓN`.
- De cada sub-tarea de desarrollo: si tiene `ESPECIFICACIÓN vN`, su estado en Jira y si tiene PR (enlace en Jira o rama con la clave: `git branch -a --list "*<CLAVE>*"`).

Lee también `.kb/tareas/<CLAVE>/estado.md` si existe. Si Jira y el archivo local no coinciden, **manda Jira** y dilo.

## Paso 2 — Decidir

Recorre la tabla de arriba hacia abajo; la **primera** fila que se cumpla es el siguiente paso de la épica. Para las sub-tareas, evalúa cada una por separado (pueden ir en pasos distintos).

| Si… | Siguiente paso |
|---|---|
| Tiene la etiqueta de pendiente de priorización | Nada por ahora: espera a arquitectura. Si hubo otro incidente, prompt `registrar-incidente` para agregar un `HALLAZGO` |
| Viene de un incidente (`HALLAZGO`), sin etiqueta y sin plan | Agente `planificador` partiendo del `HALLAZGO` y el `DISEÑO PROPUESTO` |
| No hay plan ni diseño y el cambio es chico | Prompt `via-rapida` (él decide si califica) |
| No hay plan | Agente `planificador` |
| Hay plan pero la épica no tiene `DISEÑO v1` | Prompt `publicar-en-jira` |
| Hay pendientes `P…` sin `DECISIÓN` que bloquean una sub-tarea | Prompt `registrar-decision` (para esa sub-tarea; las demás pueden seguir) |
| Sub-tarea sin `ESPECIFICACIÓN vN` | Prompt `especificar-subtarea` |
| Sub-tarea especificada sin PR | Agente `implementador` |
| PR abierto sin veredicto para su último commit | Agente `revisor-pr` |
| Veredicto `CAMBIOS REQUERIDOS` | Agente `implementador` con los bloqueantes |
| Veredicto `REQUIERE HUMANO` | Revisor humano (lista sus puntos) |
| Todas las sub-tareas mergeadas y la épica sin `CIERRE` | Prompt `cerrar-tarea` |
| Épica con `CIERRE` | Nada: está cerrada |

Si durante la implementación algo se desvió del diseño y no hay `DESVÍO` registrado, antes de cualquier otro paso: prompt `registrar-decision`.

## Paso 3 — Responder

```
<CLAVE> — <nombre>
Paso actual: <fila de la tabla>
Siguiente: <prompt o agente> → <qué darle (claves, PR)>

Sub-tareas:
- <CLAVE> [BD|MS|WEB] <título> — <paso> → <siguiente>

Bloqueos: <pendientes abiertos, veredictos humanos; "ninguno">
```

Actualiza `.kb/tareas/<CLAVE>/estado.md` con el paso actual solo si el dev lo pide.
