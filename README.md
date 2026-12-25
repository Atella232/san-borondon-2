# San Borondón 2 (prototipo)

Una granja que nada: tu isla es una tortuga gigante, y lo que plantas decide hacia dónde navega cada noche.

**Jugar:** https://atella232.github.io/san-borondon-2/

En el iPhone: abrir en Safari, Compartir, «Añadir a pantalla de inicio», y abrirlo una vez con conexión hasta que ponga «Listo para jugar sin conexión».

- `src/`: el juego (sin librerías). `src/reglas.js` son las reglas, `src/contenido.js` los textos.
- `node build.mjs <versión>` genera `index.html` y `sw.js`. Cada cambio publicado necesita una versión nueva.
- `node tools/sim.mjs 200 mezcla` juega 200 partidas solo; `node tools/geo.mjs <carpeta>` comprueba que se llega a todas partes.
- `python3 tools/arte.py` empaqueta las ilustraciones en `img/`.
