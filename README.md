# CHIN CHIN

Juego de cartas de velocidad, uno contra uno y sin turnos, con baraja española. Se
juega contra rivales controlados por la máquina, en partidas sueltas o en La Vuelta, un torneo en
cada una de las siete regiones de Argentina. Corre entera en el navegador, sin servidor, y el
progreso se guarda en el dispositivo.

## Cómo correrlo

```bash
npm install
npm run dev
```

Otros comandos:

- `npm test`: corre todas las pruebas (escenarios de reglas, rivales y código de la interfaz).
- `npm run check`: verifica los tipos.
- `npm run build`: genera el sitio estático en `dist/`.
- `npm run mapa`: exporta el mapa de La Vuelta desde su archivo de Pixelorama.
- `npm run logros`: exporta las chapitas de los Logros desde sus archivos de Pixelorama.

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
- `src/torneo`: las reglas de un torneo (fechas, tabla, final) y las regiones. También es puro.
- `src/game`: une el motor con el reloj, el rival, el sonido, el historial y el progreso de La Vuelta.
- `src/ui`: las pantallas, en Svelte.
- `GLOSSARY.md`: el vocabulario del juego. `docs/adr`: las decisiones de arquitectura.

## Ramas

- `main`: lo que está publicado. Cada cambio que llega acá se publica en GitHub Pages.
- `develop`: donde se junta el trabajo. Los cambios entran por pull request y, cuando están
  probados, se pasan de `develop` a `main`.

## Créditos

Las versiones anteriores usaban siluetas de [game-icons.net](https://game-icons.net), de Lorc,
Delapouite y colaboradores, con licencia [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
Los dibujos actuales son pixel art: los power ups en `src/assets/pixel/powerups` y los palos en
`src/ui/pixel/suits`. Las tipografías y sus licencias están en `src/assets/pixel/fonts/LICENCES.md`.

Los sonidos son grabaciones de [Kenney](https://kenney.nl) y [BigSoundBank](https://bigsoundbank.com), todas con
licencia CC0. El origen de cada una está en `src/assets/sound/LICENCES.md`.
