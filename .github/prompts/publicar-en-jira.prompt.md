---
description: Publica en Jira un diseño cerrado — siempre con la misma estructura, validada antes de crear nada
mode: agent
---
# Publicar un diseño en Jira

Conviertes un diseño **cerrado** en historias y sub-tareas de Jira bajo la épica. No decides la estructura: la dicta la configuración del equipo. Tu trabajo es llenarla con lo que dice el diseño, validarla y publicarla solo con aprobación.

## Privacidad (no negociable)

- La configuración real vive en `~/.kb/jira.config.json`, **fuera de cualquier repo**. Nunca copies sus valores (clave de proyecto, IDs de campos, accountIds) a archivos versionados, README ni plantillas.
- El archivo de publicación vive en la carpeta local de la tarea, `.kb/tareas/<EPICA>/`, que está en `.gitignore` del repo de código.

## Paso 1 — Configuración

1. Busca `~/.kb/jira.config.json`. Si no existe, copia [`jira/jira.config.example.json`](../../jira/jira.config.example.json) a esa ruta y pídele al usuario que la llene con los valores que le dio el responsable del equipo. **Tú no inventes valores**. Detente hasta que esté lista.
2. Corre `node <ruta-kb-content>/scripts/jira-validar.mjs config`. Si falla, muestra los errores y detente.

## Paso 2 — Diseño

Pide la épica y la ruta del diseño (por defecto `.kb/tareas/<EPICA>/diseno.md`). Si el diseño no dice explícitamente que está **cerrado**, detente: no se publica un borrador.

## Paso 3 — Armar el archivo de publicación

Crea `.kb/tareas/<EPICA>/jira-publicacion.json` con **exactamente** la forma de [`jira/publicacion.example.json`](../../jira/publicacion.example.json). No agregues ni quites campos.

- `nombre`: nombre corto de la iniciativa (máx. 60 caracteres), tomado del diseño. Va en el título de cada historia.

- **Todas** las `historias_fijas` de la config van en el archivo, en el mismo orden, con la misma `clave` y `titulo`.
  - Las que en la config tienen `subtareas` como lista: cópialas tal cual. Si `estimado` es `"qa_porcentaje"`, calcúlalo: porcentaje de la config × suma de estimados de la historia `desarrollo`, redondeado a 2 decimales.
  - `"desde_diseno"`: una sub-tarea por cada actividad del diseño.
  - `"desde_casos_de_prueba"`: una sub-tarea por cada caso de prueba del diseño.
- Historias funcionales adicionales (si el diseño las pide): después de `desarrollo`, con una `clave` nueva.
- `titulo` **funcional**, no técnico: "Registrar el motivo de cancelación", no "Crear SP X" ni "Agregar columna Y".
- `descripcion`: `objetivo`, `alcance` (qué cubre **y qué no**; nunca repetir el objetivo), al menos **2** `criterios_aceptacion` verificables, `contexto_tecnico` con objetos e IDs de la KB, y `trazabilidad`. Todo sale del diseño; si algo falta, pregúntalo, no lo rellenes.
- `estimado`: un solo número en la unidad de la config. Si el diseño trae un rango, pide al usuario que elija el valor. Si supera `max_por_subtarea`, propón cómo partirla y espera respuesta.
- Todos los `jira_id` en `null`.

## Paso 4 — Validar

Corre `node <ruta-kb-content>/scripts/jira-validar.mjs publicacion .kb/tareas/<EPICA>/jira-publicacion.json`. Corrige hasta que pase. Los avisos de "título parece técnico" se corrigen también, salvo que el usuario diga lo contrario.

## Paso 5 — Aprobación 🧑

Muestra una tabla con historia → sub-tareas → estimado → rol, y los totales (desarrollo, QA, general). **Detente** hasta que el usuario apruebe explícitamente.

## Paso 6 — Publicar

Con el MCP de Atlassian, usando **exactamente** los formatos de abajo (no cambies encabezados, orden ni etiquetas: personas y agentes leen Jira buscando esos encabezados):

La épica se lee así: **la descripción cuenta la historia** (qué hace hoy el sistema y qué se busca resolver) y **los comentarios llevan el diseño y su evolución**, en orden cronológico, con autor y fecha que pone Jira.

1. Escribe la descripción de la épica con la **Plantilla de narrativa**. Si la épica ya tiene narrativa (p. ej. vino de `registrar-incidente`), no la reescribas: solo actualiza el `Estado` de su sección `Origen` a `priorizada` y completa lo que diga "por definir", con aprobación. En el `DISEÑO v1` agrega bajo el encabezado: `Parte de: DISEÑO PROPUESTO del <AAAA-MM-DD>` (o `HALLAZGO`), y qué cambió respecto a la propuesta.
2. Crea las historias y sus sub-tareas en el orden de `orden_sugerido`, con los **Títulos** y la **Plantilla de sub-tarea**. De la config: `proyecto.clave`, `tipos_issue`, `campos_personalizados.tipo_actividad` (id y valor según `tipo_actividad`) y el asignado del `rol` (si es `null`, usa `default`).
3. **Después de cada issue creada**, escribe su clave en el `jira_id` correspondiente del archivo. Si se interrumpe, al volver a correr **salta lo que ya tiene `jira_id`**: nunca dupliques issues.
4. Con todas las claves ya creadas, publica el diseño como **comentario** de la épica con la **Plantilla de comentario de diseño** (`DISEÑO v1`).

### Títulos

| Issue | Formato | Ejemplo |
|---|---|---|
| Historia | `<titulo> — <nombre>` | `Desarrollo — Registrar motivo de cancelación` |
| Sub-tarea con `capa` | `[<CAPA>] <titulo>` (CAPA en mayúsculas: BD, MS, WEB) | `[BD] Consultar los motivos de cancelación vigentes` |
| Sub-tarea sin `capa` | `<titulo>` | `Ejecución de pruebas en QA` |

### Plantilla de narrativa (descripción de la épica)

Lenguaje de negocio, en prosa, **sin nombres técnicos** (SPs, tablas, clases): la debe entender alguien que no conoce el código. Sale del requerimiento y del resumen del diseño; si falta algo, pregúntalo. Esta descripción no se vuelve a editar salvo que cambie el problema mismo.

```
## Cómo funciona hoy
<2-4 párrafos: qué hace el sistema actualmente en esta parte del negocio, quién lo usa y en qué momento>

## Qué problema hay
<qué no funciona, qué falta o qué duele hoy, y a quién afecta>

## Qué se busca
<el resultado esperado cuando esto esté terminado, en términos del negocio>

## Fuera de alcance
<lo que explícitamente no se resuelve aquí>

> El diseño técnico y sus cambios están en los comentarios, en orden cronológico. Vigente = el último `DISEÑO vN` + las `DECISIÓN` posteriores a él.
```

### Plantilla de comentario de diseño

El primer encabezado es fijo: así personas y agentes lo encuentran entre los comentarios.

```
DISEÑO v1
Generado con: prompts <versión> · KB <versión>

## Diseño
<diagrama de componentes, modelo de datos y contratos, tal como vienen en el diseño>

## Actividades
| # | Sub-tarea | Capa | Qué resuelve |
<una fila por sub-tarea de desarrollo, con su clave de Jira>

## Riesgos
| Riesgo | Mitigación |

## Pendientes de decisión
- P1: <pendiente> — responsable: <quién lo confirma>
- P2: ...
```

Los pendientes llevan ID (`P1`, `P2`…) para que las decisiones posteriores los citen. Si el comentario rebasa el límite de Jira (~32 000 caracteres), divídelo en `DISEÑO v1 (1/2)`, `DISEÑO v1 (2/2)`.

### Plantilla de sub-tarea

Solo para las que tienen `descripcion`. Las sub-tareas predefinidas de la config van sin descripción.

```
**Objetivo:** <descripcion.objetivo>

**Alcance:** <descripcion.alcance>

**Criterios de aceptación:**
- [ ] <cada criterio>

**Contexto técnico:**
- Objetos: <contexto_tecnico.objetos, separados por coma>
- Restricciones: <contexto_tecnico.restricciones, o "ninguna">
- Reglas KB: <contexto_tecnico.kb_ids, o "ninguna">

**Trazabilidad:** <descripcion.trazabilidad>
**Diseño y decisiones:** comentarios de la épica <epica>
```

Si el MCP de Atlassian falla, no improvises otra vía: detente, deja el archivo validado y di qué quedó creado y qué falta.

## Paso 7 — Cierre

Lista las claves creadas y actualiza el estado de la tarea (`.kb/tareas/<EPICA>/`) con el paso completado.

**Siguiente paso:** prompt `especificar-subtarea` con la primera sub-tarea de `orden_sugerido`.
