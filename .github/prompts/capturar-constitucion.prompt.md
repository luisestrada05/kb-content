---
description: Captura la constitución del proyecto (dominios y principios) a constitucion/*.yaml en el kb-content de la organización
mode: agent
---
# Capturar la constitución

Tu trabajo es convertir lo que el usuario te dé (documentos de arquitectura, prompts de flujo existentes, checklists, o lo que dicte) al formato de `constitucion/`. **No inventes dominios ni principios**: solo transcribe y estructura.

## Dónde se escribe (no negociable)

- El contenido real va **solo** en `constitucion/dominios.yaml` y `constitucion/principios.yaml` del kb-content **de la organización**, y entra por PR. Nunca lo escribas en las plantillas (`_plantillas/`) ni en los README.
- Antes de empezar, corre `git remote -v`. Si el remoto no es el de la organización (p. ej. es la base genérica pública), **detente** y pregunta: el contenido real no va ahí.

## Paso 1 — Fuentes

Pregunta al usuario dónde está la información: rutas de archivos en esta máquina o texto pegado en el chat. Lee las fuentes completas antes de proponer nada.

## Paso 2 — Dominios

Con la forma de [`constitucion/_plantillas/dominios.yaml`](../../constitucion/_plantillas/dominios.yaml), propón la lista de dominios: repos, de qué es responsable cada uno (incluidos los prefijos de objetos de BD) y de qué no. Muéstrala **antes** de escribir y pregunta:

- ¿Falta o sobra algún dominio?
- Si un prefijo cae en dos dominios (p. ej. uno más general que contiene a otro), ¿cuál gana? Anótalo explícitamente; no lo resuelvas por tu cuenta.

Los ids de `repos` deben existir en `catalogo/repos.yaml`; si falta alguno, dilo.

## Paso 3 — Principios

Con la forma de [`constitucion/_plantillas/principios.yaml`](../../constitucion/_plantillas/principios.yaml), propón la lista. Para cada uno pregunta lo que la fuente no diga:

- `severidad`: `bloqueante` o `advertencia`. No asumas `bloqueante`.
- `verificacion`: `automatica` si un script puede revisarlo sin IA, `llm` si requiere entender el código, `humana` si solo lo puede decidir una persona.

Si dos fuentes se contradicen (mismo ID con distinto significado, misma regla escrita de dos formas), **no elijas**: lista las contradicciones y pide al usuario que decida.

## Paso 4 — Cierre

Escribe los dos archivos y resume: cuántos dominios, cuántos principios, cuántos en `draft` y qué contradicciones quedaron pendientes.
