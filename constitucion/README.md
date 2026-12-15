# Constitución del proyecto

La constitución dice **qué es correcto a nivel de arquitectura**: qué dominio es dueño de qué, qué repos le pertenecen a cada dominio y qué principios no se negocian. Las reglas de negocio (`rules/`) dicen *qué hace el sistema*; los estándares (`standards/`) dicen *cómo se escribe el código*; la constitución dice *dónde va cada cosa y por qué*.

La usan:

- El **planificador**, para proponer diseños que respeten las fronteras entre dominios.
- El **revisor de PR**, para armar el checklist de lo que hay que revisar (p. ej. "esta función toca tablas de otro dominio").

## Archivos

| Archivo | Qué contiene | Plantilla |
|---|---|---|
| `constitucion/dominios.yaml` | Dominios, repos de cada uno, de qué es responsable y de qué no | [`_plantillas/dominios.yaml`](_plantillas/dominios.yaml) |
| `constitucion/principios.yaml` | Principios de arquitectura con severidad y cómo se verifican | [`_plantillas/principios.yaml`](_plantillas/principios.yaml) |

## Plantilla genérica y contenido real

Este repo es la **base genérica**: plantillas y formato, con nombres de ejemplo. El contenido real (`constitucion/dominios.yaml`, `constitucion/principios.yaml`) vive en el kb-content **de la organización** y entra por PR, como las reglas. Se captura con el prompt [`capturar-constitucion`](../.github/prompts/capturar-constitucion.prompt.md).

En las plantillas no van nombres de la empresa, sistemas internos, repos reales, claves de proyecto ni rutas de tu máquina.
