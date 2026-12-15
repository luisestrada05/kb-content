# Narrativas — flujos técnicos de punta a punta

Una regla o una lección es una pieza suelta. La narrativa es el mapa: **dónde nace un flujo, por qué objetos pasa en orden, qué reglas valida cada paso y dónde termina**. Con ella, el agente que toca un SP entiende que es el paso 3 de algo que acaba en otro lado.

Formato: [`_plantillas/narrativa.yaml`](_plantillas/narrativa.yaml). Un archivo por flujo, en `narrativas/<area>/<flujo>.yaml`. Se escriben con el prompt [`documentar-flujo`](../.github/prompts/documentar-flujo.prompt.md), que arma el borrador desde el código y usa la entrevista con un experto solo para los huecos.

## Plantilla genérica y contenido real

Este repo es la **base genérica**. Las narrativas reales viven en el kb-content **de la organización** y entran por PR.

## Cómo se mantienen vigentes

Lo que más rápido envejece en una KB es el texto largo. Por eso la narrativa es estructurada:

| Mecanismo | Qué hace |
|---|---|
| Cada paso nombra su `objeto` | `kb_by_term <objeto>` devuelve las narrativas que pasan por ahí. El `revisor-pr` y `cerrar-tarea` avisan: "este PR toca un paso de N-…, revísala" |
| `verificado` | Fecha del último recorrido contra el código. Pasados 180 días, `npm run validate` avisa |
| `fuente` por paso | `codigo` está confirmado; `entrevista` o `documento` quedan marcados "sin confirmar en el código" hasta que el `verificador` los lea |
| Objetos fuera del catálogo | Validación avisa: nadie sabría dónde ir a leer ese paso |
| Reglas y lecciones por ID | La narrativa no copia su texto: cuenta el flujo y las cita. Si la regla cambia, la narrativa no queda contradiciéndola |
