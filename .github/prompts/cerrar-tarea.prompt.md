---
description: Después del merge, devuelve a la KB lo que se aprendió — precedente, decisiones, lecciones y ubicaciones — por PR al kb-content de la organización
mode: agent
---
# Cerrar la tarea (cerrar el ciclo de la KB)

Una tarea no termina en el merge: termina cuando el siguiente que toque esos objetos encuentra en la KB cómo se resolvió. Este prompt arma esas propuestas. **No inventa**: todo sale del PR mergeado, de los comentarios de Jira y de lo que el dev confirme.

**Dónde se escribe (no negociable):** en el kb-content **de la organización**, por PR. Antes de escribir corre `git remote -v` en kb-content: si el remoto no es el de la organización (p. ej. la base genérica pública), detente y pregunta.

## Paso 1 — Reunir

Pide (si no te lo dieron) la issue o épica y los PR mergeados. Luego:

1. **Código:** por cada PR, archivos y objetos tocados y el commit de merge (`git log`, `git show --stat`). Solo cuenta lo **mergeado**.
2. **Jira:** el último `DISEÑO vN` y las `DECISIÓN`/`DESVÍO` de la épica; el último `ESPECIFICACIÓN vN` de cada sub-tarea; los veredictos del `revisor-pr` si se publicaron.
3. **KB:** `kb_by_term` con cada objeto tocado, para no duplicar lo que ya existe y para ver qué precedente, regla o lección se usó.

Si algo no se mergeó o la issue sigue abierta, dilo y pregunta si seguir.

## Paso 2 — Proponer 🧑

Muestra la lista de propuestas y **espera aprobación de cada una**. Usa las plantillas de cada carpeta (`_plantillas/`) y sigue la numeración existente.

| Qué | Cuándo | Dónde |
|---|---|---|
| **Precedente** | Siempre que el cambio resolvió algo que puede repetirse | `precedentes/<area>/*.yaml`, traza `confirmada` con los objetos y el commit de merge |
| **Decisión** (`DEC-…`, `proposed`) | Por cada `DECISIÓN`/`DESVÍO` con `KB: pendiente` (o que el dev diga que aplica más allá de esta épica), con `origen: jira:<ISSUE>#comment-<id>`, y por cada `[NUEVO — requiere validación]` que quedó en el código | `vault/decisiones/` |
| **Lección** | Si hubo un incidente, una divergencia regla↔código o un `NO CUMPLE` que se repite | `lessons/<area>/*.yaml`, con la evidencia (issue, PR) y su guarda |
| **Lección de un incidente** | Si la épica vino de `registrar-incidente`: quita `epica` de su lección, pon `causa: confirmada` con la causa real, `no_hagas` / `haz_en_cambio` definitivos y la guarda que dejó el cambio | `lessons/<area>/*.yaml` |
| **Narrativa** | Si el cambio alteró un paso de una narrativa (`kb_by_term <objeto>` con `type: narrative`, o la advertencia del `revisor-pr`): actualiza ese paso, su `fuente: codigo` y `verificado` con la fecha del merge | `narrativas/<area>/*.yaml` (prompt `documentar-flujo`) |
| **Catálogo** | Objetos nuevos o rutas que el dev tuvo que dar a mano | `catalogo/` |
| **Regla** | Una regla de negocio nueva, o un "No significa" que se descubrió | `rules/<dominio>/*.yaml` |
| **Estándar / constitución** | Solo si el `revisor-pr` lo dejó en "Sugerencias para la KB" y el equipo dueño lo confirma | `standards/` o `constitucion/` (prompts `capturar-estandares` / `capturar-constitucion`) |

Reglas:
- Un precedente con traza `confirmada` necesita los objetos **y** el commit de merge. Si falta, queda `posible`.
- Un porqué que nadie sabe se escribe `"heredado, sin documentar"`; nunca uno inventado.
- Si una propuesta contradice algo de la KB, no lo resuelvas: lístalo como contradicción.
- Si no hay nada que proponer (p. ej. un cambio que ya tenía precedente y salió igual), dilo y no fuerces contenido.

## Paso 3 — Escribir y validar

En una rama del kb-content de la organización escribe lo aprobado y corre `npm run validate` hasta que pase. Abre el PR solo si el dev lo pide; en el cuerpo, enlaza la épica y los PR de código.

## Paso 4 — Cerrar

1. Comenta en la épica (MCP de Atlassian): `CIERRE`, en la línea siguiente `Generado con: prompts <versión> · KB <versión>`, la lista de IDs propuestos a la KB y el enlace al PR de kb-content.
2. Marca la tarea como cerrada en `.kb/tareas/<EPICA>/estado.md`.

**Siguiente paso:** ninguno para esta tarea. Cuando el PR de kb-content se mergee, lo aprendido queda disponible para la siguiente.
