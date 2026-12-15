---
description: Antes de implementar una sub-tarea, busca en la KB si ya se resolvió y escribe su especificación técnica como comentario de la sub-tarea en Jira
mode: agent
---
# Especificar una sub-tarea

Se usa **al tomar una sub-tarea, antes de escribir código**. Es el único lugar donde se busca en la KB si algo ya se resolvió: el `implementador` usa lo que quede aquí y no repite la búsqueda.

Regla de oro: **no inventes lo que ya está resuelto o documentado**. Todo lo que propongas lleva su fuente; lo que no tenga respaldo se marca `[NUEVO — requiere validación]`.

## Paso 1 — Leer el contexto

1. La sub-tarea en Jira: objetivo, alcance, criterios de aceptación, contexto técnico y sus comentarios.
2. La épica: el último comentario `DISEÑO vN` y las `DECISIÓN`/`DESVÍO` posteriores. Eso es el diseño vigente.
3. Si la sub-tarea ya tiene un comentario `ESPECIFICACIÓN`, no empieces de cero: propón una versión nueva solo si algo cambió.

## Paso 2 — ¿Alguien ya lo resolvió? (KB)

Antes de diseñar nada:

1. `kb_context` con cada ID de la KB que traiga la sub-tarea (reglas, decisiones, precedentes).
2. `kb_find` con lo que pide la sub-tarea, en palabras del negocio.
3. `kb_by_term` con cada objeto que toca (SP, tabla, servicio), en minúsculas.

Clasifica lo encontrado y **muéstralo al usuario antes de seguir**:

| Encontrado | Qué haces |
|---|---|
| Precedente con traza `confirmada` | Propón seguirlo. Si no se sigue, el motivo va en la especificación |
| Narrativa (`narrative:N-…`) que pasa por el objeto | Léela entera: dice en qué paso del flujo está el objeto, qué viene antes y después. Cítala en "Dependientes y regresión"; si el cambio altera un paso, anótalo en Pendientes: hay que actualizarla al cerrar |
| Precedente con traza `posible` | Pídele al `verificador` que lo confirme en el código antes de apoyarte en él |
| Regla, excepción o decisión | Va a la especificación con su ID y sus "No significa" |
| Lección (algo que ya se rompió) | Va a casos borde o pruebas, con su ID |
| Nada | Dilo: `sin precedente en la KB`. Lo que propongas será `[NUEVO]` |

Pregunta al usuario cuál precedente aplica. No elijas tú cuando hay más de uno.

## Paso 3 — Estado real del objeto

Lee el objeto como está hoy (el MCP de base de datos si lo tienes, o el archivo en su repo, vía el catálogo de la KB y `~/.kb/repos-locales.yaml`). **No especifiques sobre lo que supones que existe.** Si no existe, dilo explícitamente.

Si la KB y el código no coinciden, el código es la regla de facto: muestra ambas citas y pregunta.

## Paso 4 — ¿Es obligatoria?

| Obligatoria | Opcional (basta la sub-tarea) |
|---|---|
| SP nuevo o modificado con lógica (validaciones, cálculos, varias tablas) | Alta o cambio de registros de catálogo |
| Objeto con muchos dependientes | Cambio de un solo objeto sin lógica nueva |
| Cambio de estructura en tablas existentes | Cambios de texto, configuración o estilo |
| Cambio de contrato de un servicio consumido por otros | |

Si es opcional, publica solo la sección **Antecedentes en la KB** (Paso 5) y termina: el implementador la necesita igual.

## Paso 5 — Escribir la especificación 🧑

Arma el comentario con esta plantilla exacta. **No incluye el código ni el script**: eso va en el PR.

```
ESPECIFICACIÓN v1
Generado con: prompts <versión> · KB <versión>

## Antecedentes en la KB
- Precedente: <P-… seguido / no seguido porque… / sin precedente en la KB>
- Reglas: <R-…, E-…, DEC-… con lo que exigen>
- Lecciones: <L-… y qué evitan>

## Estado actual
<cómo está hoy el objeto, consultado; o "no existe, se crea">

## Flujo
1. <paso determinístico: condición exacta → acción exacta; sin "según corresponda">
2. ...

## Validaciones
| Condición | Error / respuesta |

## Casos borde
- <caso>: <cómo se maneja exactamente>

## Dependientes y regresión
<quién usa este objeto y qué hay que volver a probar>

## Rollback
<cómo se deshace el cambio>

## Pruebas
| Escenario | Precondición | Resultado esperado |

## Pendientes
- <lo que no se pudo cerrar y quién lo resuelve; vacío si nada>
```

Cada afirmación lleva su fuente: `[precedente P-…]`, `[regla R-…]`, `[estándar STD-…]`, `[lección L-…]`, `[código archivo:línea]` o `[NUEVO — requiere validación]`.

Muéstrala al usuario y **espera aprobación** antes de publicarla.

**¿Es demasiado grande?** Si la especificación pasa de una página, toca más objetos de los previstos o mezcla capas, no la publiques así: propón partirla (prompt `registrar-decision` con el cambio de actividades). Una sub-tarea grande es la que hace que el agente pierda el contexto a la mitad.

## Paso 6 — Publicar

Con el MCP de Atlassian, agrégala como **comentario** de la sub-tarea. Nunca edites una especificación publicada: si cambia, publica `ESPECIFICACIÓN v2` con la primera línea `Reemplaza a v1: <qué cambió y por qué>`. Si el cambio contradice el diseño de la épica, regístralo también con el prompt `registrar-decision`.

Guarda en el estado local de la tarea (`.kb/tareas/<EPICA>/`) que la sub-tarea quedó especificada.

**Siguiente paso:** agente `implementador` con la sub-tarea `<CLAVE>`.
