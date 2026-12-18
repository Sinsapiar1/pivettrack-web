# pivettrack-web

Landing de PivetTrack en https://www.pivettrack.com/ (español) y https://www.pivettrack.com/en/ (inglés).

- La publica GitHub Pages desde la rama `main`; el dominio está en el archivo `CNAME`.
- Hasta el 1-dic-2026 vivía en el repo `Blog` como `pivettrack.html` y `en/pivettrack.html`. Esas URLs redirigen aquí.
- El resto del sitio (inicio, contacto con el formulario, micro apps, legal y los PDF del folleto) sigue en https://www.raulpivet.com/.
- Un cambio de texto se hace en las dos páginas (`index.html` y `en/index.html`).

## Cómo está hecha

- `assets/site.css` y `assets/site.js` son sólo de esta landing; no hay compilación.
- Las fuentes se sirven desde `assets/fuentes/` (Big Shoulders Display e IBM Plex Sans, licencia SIL OFL 1.1); no se pide nada a Google Fonts.
- `img/app/` son capturas reales de la app con datos de ejemplo, en WebP. `m_` es la versión de celular; el número del nombre es el ancho en píxeles.
- En escritorio el recorrido deja la pantalla quieta y la cambia con cada paso. Sin JavaScript, con movimiento reducido o en el celular, cada paso lleva su pantalla debajo o al lado.
