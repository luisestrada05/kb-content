# Flujo de trabajo

Del requerimiento al cierre. Cada paso es un **prompt** (`.github/prompts/`) o un **agente** (`agentes/`); cada uno termina diciendo cuál sigue, y si te pierdes, el prompt [`que-sigue`](.github/prompts/que-sigue.prompt.md) lo lee de Jira.

```
requerimiento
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
| `planificador` | Plan con impacto, diseño, actividades y estimación | Chat / `.kb/tareas/<EPICA>/` |
| `publicar-en-jira` | Narrativa, `DISEÑO v1`, historias y sub-tareas | Épica en Jira |
| `via-rapida` | `ESPECIFICACIÓN v1 (vía rápida)` | Issue en Jira |
| `especificar-subtarea` | `ESPECIFICACIÓN vN` | Sub-tarea en Jira |
| `registrar-decision` | `DECISIÓN` / `DESVÍO` / `DISEÑO vN+1` | Épica en Jira |
| `implementador` | Código y PR | Repo de código |
| `revisor-pr` | `VEREDICTO` (por commit) | PR o sub-tarea, si el dev lo pide |
| `cerrar-tarea` | `CIERRE` y PR al kb-content | Épica en Jira / kb-content |

**El estado vive en Jira.** Los encabezados fijos (`DISEÑO`, `ESPECIFICACIÓN`, `DECISIÓN`, `VEREDICTO`, `CIERRE`) son los que lee `que-sigue`. `.kb/tareas/<CLAVE>/estado.md` es una copia local de cada dev (no se versiona); si no coincide con Jira, manda Jira.

**Lo que nunca se salta**, ni en la vía rápida: buscar en la KB si ya se resolvió, leer el estado real del objeto y la aprobación del dev antes de publicar o tocar código.
