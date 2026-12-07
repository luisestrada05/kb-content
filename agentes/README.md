# Agentes de Copilot

| Agente | Qué hace |
|---|---|
| [`planificador`](planificador.agent.md) | Convierte un requerimiento en plan: impacto contra la KB, conflictos y huecos, diseño, tareas ligadas a la KB, estimación por analogía. Jira se publica con el prompt `publicar-en-jira` |
| [`implementador`](implementador.agent.md) | Implementa una sub-tarea a partir de su `ESPECIFICACIÓN` (prompt `especificar-subtarea`, donde se buscan precedentes en la KB): confirma reglas en el código, aplica estándares por capa y etiqueta la fuente de todo |
| [`revisor-pr`](revisor-pr.agent.md) | Revisa un PR: arma la lista desde la especificación, la constitución, los estándares y las lecciones; exige evidencia por punto y da un veredicto con formato fijo atado al commit. No aprueba en GitHub |
| [`verificador`](verificador.agent.md) | Solo lectura: dice si el código de un objeto hace lo que dicen la regla o el precedente |

Cómo encajan con los prompts: [FLUJO.md](../FLUJO.md).

**Modelos.** Cada agente y cada prompt tiene un nivel en [`modelos.json`](modelos.json): `razonamiento` (diseñar, especificar, documentar flujos), `estandar` (implementar, revisar, cerrar) o `economico` (leer y comparar, publicar un JSON ya validado, decir qué sigue). En el kb-content de la organización se pone, por nivel, el nombre exacto del modelo como aparece en el selector de Copilot; el instalador lo escribe en el `model:` de cada archivo. `null` = no se fija. Cada dev puede cambiar los niveles en `~/.kb/modelos.json` (p. ej. si su licencia no tiene un modelo).

Viven aquí como fuente única: el agente y las convenciones de la KB (IDs, capas, catálogo, precedentes) cambian en el mismo PR. Se **usan en los repos de código**, que es donde trabaja el dev.

## Instalación (una vez por persona, y después de cada `git pull`)

```bash
git clone git@github.com:luisestrada05/kb-content.git
cd kb-content
npm run agentes:instalar
```

Instala, a nivel usuario, **los agentes** (en `~/.copilot/agents/`) **y los prompts** (en la carpeta de prompts de usuario de VS Code), así que quedan disponibles en todos tus repos de código, no solo dentro de kb-content. A cada uno le pone el modelo de su nivel. Es idempotente y solo sobreescribe lo que él mismo generó. Otras rutas: `--agents-dir <ruta>` y `--prompts-dir <ruta>`; para ver qué haría: `--dry-run`.

**Después de cada `git pull` en kb-content, vuelve a correrlo**: son copias (por el modelo inyectado), no enlaces.

No los copies a mano a `.github/agents/` o `.github/prompts/` de cada repo de código: serían N copias que se desactualizan.

Todos necesitan el servidor MCP `kb` registrado. El `planificador` además usa el MCP de Atlassian para buscar trabajo cerrado (estimación). Las issues las crea el prompt `publicar-en-jira`, con la config del equipo en `~/.kb/jira.config.json` (ver [`jira/`](../jira/README.md)). El flujo esencial también va en [`mcp-instructions.md`](../mcp-instructions.md), que el servidor manda a cualquier agente: si el cliente no carga estos archivos, el comportamiento base se mantiene.
