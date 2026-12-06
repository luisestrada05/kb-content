---
description: Captura la constitución del proyecto (dominios y principios) a constitucion/*.yaml, solo en tu máquina
mode: agent
---
# Capturar la constitución

Tu trabajo es convertir lo que el usuario te dé (documentos de arquitectura, prompts de flujo existentes, checklists, o lo que dicte) al formato de `constitucion/`. **No inventes dominios ni principios**: solo transcribe y estructura.

## Regla de privacidad (no negociable)

El repo es público. El contenido que captures **solo se escribe en `constitucion/dominios.yaml` y `constitucion/principios.yaml`**, que están en `.gitignore`.

- Nunca escribas nombres de la empresa, sistemas internos, repos reales, claves de proyecto, IDs de campos de Jira, usuarios ni rutas en las plantillas (`_plantillas/`), los README u otros archivos versionados.
- Nunca hagas `git add -f`, commit ni push de esos archivos.
- Al terminar, corre `git status` y confirma que esos archivos **no** aparecen como pendientes. Si aparecen, detente y avísale al usuario.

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

Escribe los dos archivos, corre `git status` (ver regla de privacidad) y resume: cuántos dominios, cuántos principios, cuántos en `draft` y qué contradicciones quedaron pendientes.
