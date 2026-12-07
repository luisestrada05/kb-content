# Flujo de trabajo

Del requerimiento al cierre. Cada paso es un **prompt** (`.github/prompts/`) o un **agente** (`agentes/`); cada uno termina diciendo cuál sigue, y si te pierdes, el prompt [`que-sigue`](.github/prompts/que-sigue.prompt.md) lo lee de Jira.

```
incidente ──► registrar-incidente ──► (espera priorización de arquitectura) ──┐
              (narrativa, HALLAZGO,                                         │
               DISEÑO PROPUESTO)                                            │
                                                                            ▼
requerimiento ◄──────────────────────────────────────────────────────────────┘
   │
   ├── ¿cambio chico? ──► via-rapida ─────────────────────────────┐
   │                      (diseño + especificación en 1 comentario) │
   ▼                                                              │
planificador ──► publicar-en-jira ──► especificar-subtarea ───────┤
 (plan contra    (narrativa, DISEÑO v1,  (antecedentes en la KB,   │
  la KB)          historias y subtareas)  ESPECIFICACIÓN v1)        │
                                                                  ▼
                       registrar-decision ◄──────────────── implementador
                       (DECISIÓN / DESVÍO,                (sigue la especificación,
                        en cualquier momento)              cita la fuente de todo)
                                                                  │
                                                                  ▼ PR
                                                            revisor-pr
                                                  (lista desde la KB, evidencia,
                                                   veredicto atado al commit)
                                                       │              │
                                        CAMBIOS REQUERIDOS          APROBAR + merge
                                         └─► implementador            │
                                                                      ▼
                                                               cerrar-tarea
                                                    (precedente, DEC, lecciones y
                                                     catálogo por PR a la KB)
```

| Paso | Qué deja escrito | Dónde |
|---|---|---|
| `registrar-incidente` | Narrativa con `Origen`, `HALLAZGO`, `DISEÑO PROPUESTO` y la etiqueta de pendiente de priorización | Épica en Jira |
| `planificador` | Plan con impacto, diseño, actividades y estimación | Chat / `.kb/tareas/<EPICA>/` |
| `publicar-en-jira` | Narrativa, `DISEÑO v1`, historias y sub-tareas | Épica en Jira |
| `via-rapida` | `ESPECIFICACIÓN v1 (vía rápida)` | Issue en Jira |
| `especificar-subtarea` | `ESPECIFICACIÓN vN` | Sub-tarea en Jira |
| `registrar-decision` | `DECISIÓN` / `DESVÍO` / `DISEÑO vN+1` | Épica en Jira |
| `implementador` | Código y PR | Repo de código |
| `revisor-pr` | `VEREDICTO` (por commit) | PR o sub-tarea, si el dev lo pide |
| `cerrar-tarea` | `CIERRE` y PR al kb-content | Épica en Jira / kb-content |

**El estado vive en Jira.** Los encabezados fijos (`HALLAZGO`, `DISEÑO PROPUESTO`, `DISEÑO`, `ESPECIFICACIÓN`, `DECISIÓN`, `VEREDICTO`, `CIERRE`) son los que lee `que-sigue`, junto con la etiqueta de pendiente de priorización: mientras la tenga, la épica espera a arquitectura. `.kb/tareas/<CLAVE>/estado.md` es una copia local de cada dev (no se versiona); si no coincide con Jira, manda Jira.

## Conocimiento de fondo

Prompt [`documentar-flujo`](.github/prompts/documentar-flujo.prompt.md): narrativas de flujos técnicos de punta a punta (`narrativas/`). El agente arma el borrador desde el código y la entrevista con un experto cubre solo lo que el código no dice. Se mantienen vigentes porque cada paso nombra su objeto: el `revisor-pr` avisa cuando un PR toca un paso y `cerrar-tarea` propone actualizarla.

## Todos los días

Prompt [`cierre-del-dia`](.github/prompts/cierre-del-dia.prompt.md), unos cinco minutos: junta lo que pasó desde el último cierre, pregunta qué aprendiste, qué salió mal y qué decidiste sin escribirlo, y propone qué sube a la KB. Cubre desde el último cierre, así que saltarse un día no pierde nada.

El recordatorio no depende de la disciplina de cada quien: el workflow [`Pendientes de la KB`](.github/workflows/kb-pendientes.yml) corre cada día hábil, cruza los comentarios `DECISIÓN` / `DESVÍO` con `KB: pendiente` contra `vault/decisiones/` y mantiene **una** issue abierta en este repo con lo que falta, quién lo decidió y hace cuántos días. Se cierra sola cuando queda vacía. Localmente: `npm run kb:pendientes` (con `JIRA_URL`, `JIRA_TOKEN`, `JIRA_PROJECT` y, en Jira Cloud, `JIRA_EMAIL`).

## Cada semana: ¿sirvió?

El workflow [`Uso de la KB`](.github/workflows/kb-uso.yml) abre cada lunes una issue con el reporte de la semana (localmente: `npm run kb:uso -- --dias 7`):

- **Se consultó:** cuántos precedentes y lecciones se citaron en los comentarios de Jira (veces que alguien partió de algo ya resuelto), lo más citado, lo marcado `[NUEVO]` y los "sin precedente en la KB" (huecos que vale la pena cubrir).
- **Se aportó:** qué entró a la KB y quién lo aportó. Si alguien aparece con dos nombres, agrega un `.mailmap` al repo.
- **Trazabilidad:** cuántos comentarios dicen con qué versión de prompts y de KB se generaron (`Generado con: prompts kb-content@… · KB …`). Así, si algo salió mal, se sabe con qué reglas y qué prompts se hizo.

**Lo que nunca se salta**, ni en la vía rápida: buscar en la KB si ya se resolvió, leer el estado real del objeto y la aprobación del dev antes de publicar o tocar código.
