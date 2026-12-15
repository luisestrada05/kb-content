---
description: Camino corto para cambios chicos (una capa, pocos objetos) — sin diseño de épica, pero sin saltarse la búsqueda en la KB ni la aprobación del dev
mode: agent
---
# Vía rápida

Para cambios chicos no vale la pena un `DISEÑO v1` en la épica, historias fijas y una especificación por sub-tarea. Este prompt junta diseño y especificación en **un solo comentario** sobre la issue de Jira. Lo que **nunca se salta**: buscar en la KB si ya se resolvió, leer el estado real del objeto y la aprobación del dev.

## Paso 1 — ¿Califica?

Pide la issue de Jira (o la descripción del cambio) y revisa **todos** estos criterios:

| Criterio | Límite |
|---|---|
| Sub-tareas que saldrían | 2 o menos |
| Capas que toca (`bd`, `ms`, `web`) | 1 |
| Objetos que toca (SP, tabla, servicio, componente) | 3 o menos |
| Toca objetos de otro dominio (`kb_by_term constitucion`) | No |
| Cambia estructura de tablas, contratos de API o lo consume otro sistema | No |
| Hay pendientes de negocio sin resolver | No |

Si **uno solo** no se cumple, detente y di cuál: va por el flujo completo (`planificador` → `publicar-en-jira`). Si hay duda, no califica.

## Paso 2 — Antecedentes en la KB (no se omite)

Igual que en `especificar-subtarea`:

- `kb_find` con lo que pide el cambio (sin guiones).
- `kb_by_term` con cada objeto que toca, en minúsculas.
- `kb_context` de cada regla, precedente y lección que aparezca.
- `kb_by_term <capa>` con `type: standard`.

Clasifica cada hallazgo: precedente `confirmado` (se sigue), precedente `posible` (pide al `verificador` que lo confirme en el código antes de seguirlo), lección (aplica su "Haz en cambio"; si su guarda es `parcial` o `ninguna`, avísalo), regla (respeta sus "No significa"). Si no hay nada: "sin precedente en la KB".

## Paso 3 — Estado actual

Lee los objetos que se van a tocar (ruta: `kb_get <objeto>` y `~/.kb/repos-locales.yaml`; si falta, pregunta). Lista quién los usa (dependientes) para la prueba de regresión. Si en este paso aparece un cuarto objeto, otra capa u otro dominio, **deja de calificar**: vuelve al Paso 1.

## Paso 4 — Comentario 🧑

Arma el comentario y **espera aprobación del dev**:

```
ESPECIFICACIÓN v1 (vía rápida)
Criterios de vía rápida: <capa> · <N> objetos · sin otro dominio · sin cambio de contrato
Generado con: prompts <versión> · KB <versión>

## Qué se hace y por qué
<2–4 líneas>

## Antecedentes en la KB
- <ID> — <cómo aplica>   (o "sin precedente en la KB")

## Estado actual
- <objeto>: <qué hace hoy> [código archivo:línea]

## Cambio
- <objeto>: <qué cambia>

## Criterios de aceptación
- <al menos 2, verificables>

## Dependientes y regresión
- <quién usa el objeto y qué se prueba>

## Rollback
- <cómo se deshace>
```

Cada afirmación lleva su fuente: `[precedente P-…]`, `[regla R-…]`, `[estándar STD-…]`, `[lección L-…]`, `[código archivo:línea]` o `[NUEVO — requiere validación]`.

## Paso 5 — Publicar

Con el MCP de Atlassian, publícalo como **comentario** de la issue. Se llama `ESPECIFICACIÓN v1` a propósito: el `implementador` y el `revisor-pr` lo leen igual que una especificación del flujo completo. Si después crece, no se edita: se publica `ESPECIFICACIÓN v2` o se pasa al flujo completo.

Guarda en `.kb/tareas/<ISSUE>/estado.md` que la tarea va por vía rápida y quedó especificada.

**Siguiente paso:** agente `implementador` con la issue `<ISSUE>`.
