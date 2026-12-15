---
description: Documenta (o actualiza) la narrativa de un flujo técnico de punta a punta — borrador desde el código y la KB, y entrevista con un experto solo para lo que el código no dice
mode: agent
---
# Documentar un flujo (narrativa)

Una narrativa cuenta un flujo de punta a punta: **nace en este objeto, valida estas reglas, sigue con este otro… y termina aquí**. Se escribe en `narrativas/<area>/<flujo>.yaml` con la forma de [la plantilla](../../narrativas/_plantillas/narrativa.yaml).

El tiempo de un experto es caro: **el agente hace primero todo lo que se puede sacar del código y la KB**, y la entrevista solo cubre lo que el código no dice (el porqué, la historia, las trampas).

**Dónde se escribe (no negociable):** en el kb-content **de la organización**, por PR. Antes de empezar corre `git remote -v`: si el remoto no es el de la organización, detente y pregunta.

## Paso 1 — Qué flujo

Pide el flujo ("alta de un crédito revolvente") y el punto de entrada si se conoce (pantalla, servicio, batch o SP). Busca si ya existe: `kb_by_term narrativa` y `kb_find "<flujo>"` con `type: narrative`.

- Si existe: es una **actualización**. Lee la narrativa (`kb_context narrative:<id>`) y ve al Paso 2 para recorrerla contra el código de hoy.
- Si no: es nueva. Usa el siguiente ID libre `N-<ÁREA>-NNN`.

## Paso 2 — Borrador desde el código (sin preguntar al experto)

1. Desde el punto de entrada, sigue la cadena: qué objeto llama a cuál. La ruta de cada objeto sale de `kb_get <objeto>` y de `~/.kb/repos-locales.yaml`; si falta, pregunta al dev (no recorras el disco).
2. Por cada objeto: `kb_by_term <objeto>` para sus reglas, lecciones y precedentes, y las narrativas que ya pasan por ahí (posibles `relacionadas` o `limites`).
3. Arma los pasos en orden, cada uno con `fuente: codigo` y la cita `[código archivo:línea]`. Delega la lectura de cada objeto en el agente `verificador` si el flujo es largo.
4. Lista los **huecos**: lo que el código no explica. Esos son las preguntas de la entrevista:
   - ¿Por qué este paso va aquí? ¿Por qué esta validación?
   - Ramas raras: ¿cuándo entra por este `if`? ¿Todavía pasa?
   - ¿Quién más usa esta tabla o este SP fuera del flujo?
   - ¿Qué se rompe si cambia esto? ¿Qué ya se rompió antes?
   - ¿Dónde termina realmente el flujo y dónde empieza el de otro equipo?

Muestra el borrador y las preguntas al dev antes de la entrevista.

## Paso 3 — Entrevista 🧑 (opcional, 20–30 minutos)

Con el experto presente (o con sus respuestas pegadas), haz las preguntas **una por una**, en el orden del flujo. Reglas:

- Anota lo que dice con su fuente: `fuente: entrevista` en el paso y `fuentes: ["entrevista: <quién>, <fecha>"]`.
- Si contradice al código, **no elijas**: anota ambas versiones en `nota` y márcalo para que el `verificador` lo revise. En el legado, el código es la regla de facto.
- Si no sabe el porqué: `"heredado, sin documentar"`. Nunca un porqué inventado.
- Si sale algo que no es del flujo pero vale (una regla, una lección, un objeto sin catálogo), anótalo aparte para el Paso 5.

## Paso 4 — Escribir 🧑

Escribe el YAML. Muestra la narrativa como se leerá (nace en → pasos → termina en) y **espera aprobación**.

- `que_hace` describe lo que hace el objeto **en este flujo**, no todo lo que hace.
- Reglas y lecciones por ID; no copies su texto.
- `verificado`: la fecha de hoy solo si los pasos se recorrieron en el código. Si todo salió de la entrevista, `status: draft`.
- En una actualización: cambia solo lo que cambió y actualiza `verificado`. Si el flujo ya no existe, `status: obsolete`.

Corre `npm run validate` y corrige hasta que pase. Los avisos de "fuente entrevista — confírmalo en el código" y "no está en el catálogo" son pendientes, no errores.

## Paso 5 — Lo que salió de paso

Propón por separado (cada uno con su prompt o plantilla, también por PR): reglas nuevas o un `no_significa`, lecciones con evidencia, entradas de catálogo para los objetos que no tenían ruta, y decisiones `DEC` si el experto explicó un porqué que aplica más allá del flujo.

**Siguiente paso:** si quedaron pasos `fuente: entrevista`, pide al agente `verificador` que los confirme en el código y, cuando lo haga, cambia su `fuente` a `codigo`.
