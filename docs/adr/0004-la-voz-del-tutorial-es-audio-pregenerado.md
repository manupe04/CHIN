---
status: superseded
---

# La voz del Tutorial es audio pregenerado y guardado en el repositorio

El Conserje narra el Tutorial con una voz hecha en ElevenLabs. Decidimos generar el audio una sola vez, con un comando que corre quien desarrolla, y guardar los archivos en el repositorio; el juego solo los reproduce. No se llama a ElevenLabs mientras se juega.

El juego es un sitio estático sin servidor: una llamada desde el navegador dejaría la clave a la vista de cualquiera. Además el plan gratuito da un cupo mensual de créditos que el uso real agotaría enseguida, mientras que el guion completo en dos idiomas entra holgado en un mes.

## Consequences

- Cambiar una frase del Tutorial implica regenerar su audio y subirlo; el texto en pantalla y la voz se mantienen iguales a mano.
- Antes de publicar con fines comerciales hay que revisar la licencia del plan de ElevenLabs usado para generar las voces.
- Cada idioma nuevo suma sus propios archivos de audio al repositorio.
