# Agentes de Copilot

| Agente | Qué hace |
|---|---|
| [`planificador`](planificador.agent.md) | Convierte un requerimiento en plan: impacto contra la KB, conflictos y huecos, diseño, tareas ligadas a la KB, estimación por analogía. Jira se publica con el prompt `publicar-en-jira` |
| [`implementador`](implementador.agent.md) | Implementa una sub-tarea a partir de su `ESPECIFICACIÓN` (prompt `especificar-subtarea`, donde se buscan precedentes en la KB): confirma reglas en el código, aplica estándares por capa y etiqueta la fuente de todo |
| [`revisor-pr`](revisor-pr.agent.md) | Revisa un PR: arma la lista desde la especificación, la constitución, los estándares y las lecciones; exige evidencia por punto y da un veredicto con formato fijo atado al commit. No aprueba en GitHub |
| [`verificador`](verificador.agent.md) | Solo lectura: dice si el código de un objeto hace lo que dicen la regla o el precedente |

Cómo encajan con los prompts: [FLUJO.md](../FLUJO.md).

**Modelos.** `verificador` y `revisor-pr` siguen listas cerradas y exigen evidencia, así que funcionan con modelos más baratos; `planificador` razona sobre diseño y conviene un modelo más capaz. Si tu cliente lo soporta, fija el modelo con `model:` en el encabezado del agente instalado.

Viven aquí como fuente única: el agente y las convenciones de la KB (IDs, capas, catálogo, precedentes) cambian en el mismo PR. Se **usan en los repos de código**, que es donde trabaja el dev.

## Instalación (una vez por persona)

```bash
git clone git@github.com:luisestrada05/kb-content.git
cd kb-content
npm run agentes:instalar
```

Crea en `~/.copilot/agents/` un enlace a cada agente de esta carpeta, así que quedan disponibles en todos tus repos y **un `git pull` en kb-content los actualiza**. Es idempotente y no pisa archivos que no sean suyos. Para otro directorio: `npm run agentes:instalar -- --dir <ruta>`.

No los copies a `.github/agents/` de cada repo de código: serían N copias que se desactualizan.

Todos necesitan el servidor MCP `kb` registrado. El `planificador` además usa el MCP de Atlassian para buscar trabajo cerrado (estimación). Las issues las crea el prompt `publicar-en-jira`, con la config del equipo en `~/.kb/jira.config.json` (ver [`jira/`](../jira/README.md)). El flujo esencial también va en [`mcp-instructions.md`](../mcp-instructions.md), que el servidor manda a cualquier agente: si el cliente no carga estos archivos, el comportamiento base se mantiene.
