---
description: Carril express para dejar registrada en Jira una épica que sale de un incidente — narrativa, hallazgo y diseño propuesto — en espera de que arquitectura la priorice
mode: agent
---
# Registrar una épica desde un incidente (carril express)

Para cuando un incidente deja algo por resolver que **todavía no se va a atender**: arquitectura tiene que priorizarlo. El objetivo es **no perder el detalle** mientras se analiza todo: qué pasó, qué se encontró y, si ya hay idea, cómo se resolvería.

Aquí **no** se crean historias ni sub-tareas, **no** se estima y **no** se publica `DISEÑO v1`. Eso lo hace el flujo normal cuando la épica se priorice, partiendo de lo que dejes aquí.

## Paso 1 — Reunir

Pide (si no te lo dieron):
- El o los incidentes de Jira de origen. Léelos con el MCP de Atlassian: síntoma, fecha, impacto y lo que se hizo para salir del paso.
- Lo que encontraste: qué falla, dónde (objetos: SP, tabla, servicio) y la evidencia (logs, consultas, `archivo:línea`).
- ¿Ya tienes una propuesta de solución o solo el hallazgo?

## Paso 2 — ¿Ya está registrado? Pregúntale a la KB, no a Jira

Cada épica de este carril deja una **lección** en la KB con su `epica` (Paso 5). Por eso la pregunta "¿esto ya pasó?" la contesta la KB, sin recorrer Jira:

- `kb_by_term` con cada objeto involucrado, en minúsculas, con `type: lesson`.
- `kb_by_term` con la clave del incidente (si ya alguien lo registró).
- `kb_find` con el síntoma, con `type: lesson`.
- `kb_context` de cada lección, regla o precedente que aparezca.

| La KB devuelve | Qué haces |
|---|---|
| Lección con **`Épica abierta: <CLAVE>`** y la misma causa (o el mismo síntoma en el mismo objeto) | **Es repetido.** No crees épica: ve directo a `<CLAVE>` y agrega un `HALLAZGO` con este incidente (Paso 4). En el Paso 5, el incidente se suma a la `evidencia` de esa lección |
| Lección **sin** épica abierta (ya se había resuelto) | **Regresión**: la guarda no alcanzó. Épica nueva; dilo en el hallazgo y cita la lección |
| Lección con épica abierta pero en duda si es la misma causa | Muéstrala y **pregunta** al dev; no decidas tú |
| Regla cuyo código hace otra cosa | Anótalo como divergencia, con ambas citas |
| Nada | "sin antecedentes en la KB"; épica nueva |

Solo lees en Jira la épica que te dio la KB. La KB es una foto: si la lección dice épica abierta, confirma con el MCP de Atlassian que esa épica sigue abierta antes de comentar; si ya está cerrada, trátalo como regresión.

## Paso 3 — Proponer 🧑

Arma la descripción y los comentarios y **espera aprobación**. Cada afirmación lleva su fuente: `[incidente CLAVE]`, `[código archivo:línea]`, `[regla R-…]`, `[lección L-…]` o `[NUEVO — requiere validación]`. Si la causa no está confirmada, dilo: `causa sospechada`.

**Título de la épica:** `<qué hay que resolver, en lenguaje de negocio>`. Sin la palabra "incidente" ni nombres técnicos.

**Descripción** — la misma plantilla de narrativa de `publicar-en-jira`, con una sección `Origen` al inicio. Así, cuando se priorice, la descripción ya sirve y no se reescribe:

```
## Origen
Incidente(s): <CLAVE, CLAVE> · <fecha del primero>
Estado: pendiente de priorización por arquitectura

## Cómo funciona hoy
<qué hace el sistema en esta parte del negocio>

## Qué problema hay
<qué pasó en el incidente, a quién afectó y por qué puede volver a pasar>

## Qué se busca
<el resultado esperado, en términos del negocio>

## Fuera de alcance
<lo que no se resuelve aquí; "por definir" si aún no se sabe>

> El hallazgo y la propuesta están en los comentarios. Esta épica aún no está lista para atenderse: requiere priorización.
```

**Comentario `HALLAZGO`** (siempre):

```
HALLAZGO
Incidente: <CLAVE>
Causa: confirmada | sospechada

## Qué pasó
<síntoma e impacto, con fechas>

## Qué se encontró
- <hallazgo con evidencia>

## Antecedentes en la KB
- <ID> — <cómo se relaciona>   (o "sin antecedentes en la KB")

## Paliativo aplicado
<lo que se hizo para salir del paso; "ninguno" si nada>

## Riesgo mientras no se atienda
<qué puede volver a pasar y con qué frecuencia, si se sabe>
```

**Comentario `DISEÑO PROPUESTO`** (solo si ya hay propuesta):

```
DISEÑO PROPUESTO
No es el diseño aprobado: es un punto de partida para priorizar y planear.

## Propuesta
<qué se cambiaría y por qué>

## Objetos involucrados
- <objeto> — <qué cambiaría>

## Alternativas consideradas
- <otra opción y por qué no; "ninguna" si no hubo>

## Dudas para arquitectura
- <lo que deben decidir al priorizar>
```

## Paso 4 — Publicar

Con el MCP de Atlassian, solo lo aprobado:

1. Crea la épica con el título y la descripción (o, si ya existía, no toques la descripción).
2. Ponle la etiqueta `etiquetas.pendiente_priorizacion` de `~/.kb/jira.config.json` (si no está configurada, pregunta cuál usa tu equipo).
3. Agrega los comentarios `HALLAZGO` y, si hay, `DISEÑO PROPUESTO`.
4. Enlaza los incidentes de origen con la épica.

Solo se agregan comentarios: si después aparece algo nuevo, es otro `HALLAZGO` u otro `DISEÑO PROPUESTO`, nunca una edición.

## Paso 5 — Registrar en la KB (siempre)

Sin este paso, el siguiente que tenga el mismo incidente no sabrá que ya hay épica. Propón **por PR** en el kb-content de la organización:

- **Épica nueva:** una lección en `lessons/<area>/*.yaml` con `epica: <CLAVE>`, el incidente en `evidencia`, los objetos en `codigo` y la `guarda` (`ninguna`, o `parcial` si el paliativo cubre algo).
  - Causa **confirmada**: `causa: confirmada`, con `no_hagas` / `haz_en_cambio` reales.
  - Causa **sospechada**: `causa: sospechada`; en `no_hagas` / `haz_en_cambio` escribe lo que se sabe hoy o `"por confirmar"`. Nunca una causa inventada.
- **Repetido:** agrega el incidente a la `evidencia` de la lección existente y actualiza su `costo` (cuántas veces).

Corre `npm run validate` antes del PR.

**Siguiente paso:** ninguno hasta que arquitectura la priorice (quite la etiqueta). Después: agente `planificador` con la épica; parte del `HALLAZGO` y del `DISEÑO PROPUESTO`.
