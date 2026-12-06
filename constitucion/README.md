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

## ⚠️ El contenido real no se publica en este repo

Este repo es público. Aquí solo viven **las plantillas y el formato**. Los archivos reales (`constitucion/*.yaml`) están en `.gitignore`: se llenan en la máquina del responsable con el prompt [`capturar-constitucion`](../.github/prompts/capturar-constitucion.prompt.md) y se distribuyen al equipo por el canal interno.

No escribas en las plantillas nombres de la empresa, de sistemas internos, de repos reales, claves de proyecto ni rutas de tu máquina.
