# CHIN Grand Hotel

Juego de cartas de velocidad, uno contra uno y sin turnos, con baraja española. Esta primera
versión se juega contra tres rivales controlados por la máquina y corre entera en el navegador,
sin servidor.

## Cómo correrlo

```bash
npm install
npm run dev
```

Otros comandos:

- `npm test`: corre los escenarios de reglas y las pruebas de los rivales.
- `npm run check`: verifica los tipos.
- `npm run build`: genera el sitio estático en `dist/`.

## Controles

| Acción | Teclado | Mouse o touch |
| --- | --- | --- |
| Elegir carta | `1` a `4` | Tocar la carta |
| Tirar al montón izquierdo o derecho | `←` / `→` (o `A` / `D`) | Tocar el montón, o arrastrar la carta |
| Cantar Chin | `Espacio` | Botón CHIN |
| Power ups | `Q`, `W`, `E` | Tocar el power up |
| Apilar dos cartas iguales de la mano | `1`-`4` y después el número de la otra | Arrastrar una sobre la otra, o tocar una y después la otra |
| Reponer (reposición manual) | `R` | Tocar tu mazo |
| Pausa | `Esc` | Botón de pausa |

## Cómo está armado

- `src/engine`: el motor de reglas. Es puro y determinista: recibe comandos con marca de tiempo y
  los resuelve en orden estricto, de modo que el primero válido gana. No conoce la pantalla.
- `scenarios`: reglas escritas como casos en JSON, independientes del lenguaje. Son la referencia
  para portar el motor (ver `docs/adr`).
- `src/bot`: los rivales. Miran la mesa y emiten comandos, igual que el jugador.
- `src/game`: une el motor con el reloj, el rival, el sonido y el historial.
- `src/ui`: las pantallas, en Svelte.
- `GLOSSARY.md`: el vocabulario del juego. `docs/adr`: las decisiones de arquitectura.

## Ramas

- `main`: lo que está publicado. Cada cambio que llega acá se publica en GitHub Pages.
- `develop`: donde se junta el trabajo. Los cambios entran por pull request y, cuando están
  probados, se pasan de `develop` a `main`.

## Créditos

Las siluetas de los palos y de los power ups son de [game-icons.net](https://game-icons.net), de Lorc,
Delapouite y colaboradores, con licencia [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
Están copiadas en `src/ui/icons.ts`, con el nombre original de cada una.

La voz del Conserje en el Tutorial está generada con [elevenlabs.io](https://elevenlabs.io), en su plan gratuito:
uso no comercial y con atribución. Los archivos están en `public/voz/`.
