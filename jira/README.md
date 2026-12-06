# Publicación en Jira

Un diseño cerrado se publica en Jira **siempre con la misma estructura**. La estructura la define el equipo una vez; cada desarrollador solo pone sus datos.

| Archivo | Qué es | Dónde vive el real |
|---|---|---|
| [`jira.config.example.json`](jira.config.example.json) | Formato de la configuración: proyecto, tipos de issue, campos personalizados, historias fijas, reglas de estimación y asignados | `~/.kb/jira.config.json` (fuera de todo repo) |
| [`publicacion.example.json`](publicacion.example.json) | Formato de lo que se va a crear para una épica | `.kb/tareas/<EPICA>/jira-publicacion.json` en el repo de código (ignorado por git) |

## Valores reales

En esta base genérica solo hay ejemplos ficticios (`PROJ`, `customfield_00000`…). La configuración del equipo (proyecto, campos, historias fijas) puede vivir en el kb-content de la organización; cada desarrollador la copia a `~/.kb/jira.config.json` y llena solo la sección `asignados` con su accountId, que es personal y no se versiona.

## Cómo se usa

1. **Una vez por persona:** guardar la config del equipo en `~/.kb/jira.config.json` y validarla:
   ```bash
   node scripts/jira-validar.mjs config
   ```
2. **Por épica:** con el diseño cerrado, en Copilot ejecutar el prompt [`publicar-en-jira`](../.github/prompts/publicar-en-jira.prompt.md). Arma el archivo de publicación, lo valida, te muestra lo que va a crear y solo con tu aprobación lo publica.
3. **Épica que sale de un incidente y espera priorización:** prompt [`registrar-incidente`](../.github/prompts/registrar-incidente.prompt.md). Crea solo la épica (narrativa + comentarios `HALLAZGO` / `DISEÑO PROPUESTO`) con la etiqueta `etiquetas.pendiente_priorizacion` de la config; arquitectura la quita al priorizar y entonces sigue el paso 2.

4. **Cada día:** prompt [`cierre-del-dia`](../.github/prompts/cierre-del-dia.prompt.md). Las decisiones con `KB: pendiente` sin nota en la KB las lista `npm run kb:pendientes` y, en el repo de la organización, el workflow `Pendientes de la KB` (secrets `JIRA_URL`, `JIRA_TOKEN`, `JIRA_EMAIL` si es Cloud; variable `JIRA_PROJECT`).

## Qué valida `scripts/jira-validar.mjs`

- Que la config y la publicación no tengan campos de más ni de menos.
- Que estén **todas** las historias fijas de la config.
- Estimado de cada sub-tarea: número > 0 y ≤ `max_por_subtarea`.
- QA = `qa_porcentaje` de la suma de desarrollo.
- Descripción completa: objetivo, alcance detallado (distinto del objetivo), ≥ 2 criterios de aceptación y trazabilidad.
- Avisa si un título parece técnico (nombres de SP o tabla, SQL, archivos).

## Cómo queda en Jira

- **Épica — descripción:** narrativa de negocio, sin nombres técnicos: cómo funciona hoy, qué problema hay, qué se busca y qué queda fuera. No se vuelve a editar.
- **Épica — comentarios:** el diseño (`DISEÑO v1`) y su evolución en orden cronológico (`DECISIÓN`, `DESVÍO`, `DISEÑO v2`…), con autor y fecha. Solo se agregan, nunca se editan. Vigente = el último `DISEÑO vN` + las decisiones posteriores. Se registran con el prompt [`registrar-decision`](../.github/prompts/registrar-decision.prompt.md).
- **Historias:** `<titulo> — <nombre de la iniciativa>`, p. ej. `Desarrollo — Registrar motivo de cancelación`.
- **Sub-tareas:** `[BD|MS|WEB] <título funcional>`, con Objetivo, Alcance, Criterios de aceptación, Contexto técnico, Trazabilidad y la referencia a los comentarios de la épica. No copian el diseño.

Los formatos exactos están en el prompt [`publicar-en-jira`](../.github/prompts/publicar-en-jira.prompt.md).

Cada `jira_id` se llena al crear la issue: si la publicación se interrumpe, al repetirla se salta lo ya creado y no se duplica nada.
