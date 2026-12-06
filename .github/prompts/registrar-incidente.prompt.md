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
- Lo que encontraste: qué falla, dónde y la evidencia (logs, consultas, `archivo:línea`).
- ¿Ya tienes una propuesta de solución o solo el hallazgo?

**¿Ya existe?** Busca en Jira épicas abiertas que mencionen el mismo objeto o el mismo incidente. Si hay una, no crees otra: agrégale un `HALLAZGO` nuevo (Paso 4) con este incidente. Así se ve cuántas veces ha pasado.

## Paso 2 — KB

- `kb_by_term` con cada objeto involucrado (SP, tabla, servicio), en minúsculas.
- `kb_find` con el síntoma.
- `kb_context` de cada regla, lección o precedente que aparezca.

Cosas que importan aquí:
- **Ya había una lección** de ese error → es un error repetido: su guarda no alcanzó. Dilo en el hallazgo.
- **La regla dice una cosa y el código otra** → anótalo como divergencia, con ambas citas.
- No hay nada → "sin antecedentes en la KB".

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

## Paso 5 — ¿Va a la KB ya?

El error ya ocurrió, así que no hay que esperar a resolverlo para avisar al siguiente que toque ese objeto. Si la causa está **confirmada**, propón una lección (`lessons/<area>/*.yaml`) con el incidente como evidencia y guarda `ninguna` (o `parcial` si el paliativo cubre algo), **por PR** en el kb-content de la organización. Si es **sospechada**, no: anótalo como pendiente en el hallazgo.

**Siguiente paso:** ninguno hasta que arquitectura la priorice (quite la etiqueta). Después: agente `planificador` con la épica; parte del `HALLAZGO` y del `DISEÑO PROPUESTO`.
