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

Con el MCP de Atlassian:

1. Publica el contenido del diseño en la descripción de la épica.
2. Crea las historias y sus sub-tareas en el orden de `orden_sugerido`, usando de la config: `proyecto.clave`, `tipos_issue`, `campos_personalizados.tipo_actividad` (id y valor según `tipo_actividad`) y el asignado del `rol` (si es `null`, usa `default`).
3. **Después de cada issue creada**, escribe su clave en el `jira_id` correspondiente del archivo. Si se interrumpe, al volver a correr **salta lo que ya tiene `jira_id`**: nunca dupliques issues.

Si el MCP de Atlassian falla, no improvises otra vía: detente, deja el archivo validado y di qué quedó creado y qué falta.

## Paso 7 — Cierre

Lista las claves creadas y actualiza el estado de la tarea (`.kb/tareas/<EPICA>/`) con el paso completado.
