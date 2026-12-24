# pivettrack-web

Landing de PivetTrack en https://www.pivettrack.com/ (español) y https://www.pivettrack.com/en/ (inglés).

- La publica GitHub Pages desde la rama `main`; el dominio está en el archivo `CNAME`.
- Hasta el 1-dic-2026 vivía en el repo `Blog` como `pivettrack.html` y `en/pivettrack.html`. Esas URLs redirigen aquí.
- El resto del sitio (inicio, contacto con el formulario, micro apps, legal y los PDF del folleto) sigue en https://www.raulpivet.com/.
- Un cambio de texto se hace en las dos páginas (`index.html` y `en/index.html`).
- `simulacro-de-retiro/` y `en/mock-recall/` son el simulacro interactivo, con su planilla de Excel en `descargas/`. Usan `site.css`, `simulacro.css` y `simulacro.js`. Las salidas SAL‑000018 a SAL‑000021 son las de la captura del lote GC-26-1014: si cambia la captura, cambian ahí.

## Cómo está hecha

- `assets/site.css` y `assets/site.js` son sólo de esta landing; no hay compilación.
- Las fuentes se sirven desde `assets/fuentes/` (Big Shoulders Display e IBM Plex Sans, licencia SIL OFL 1.1); no se pide nada a Google Fonts.
- `img/app/` son capturas reales de la app con datos de ejemplo, en WebP. `m_` es la versión de celular; el número del nombre es el ancho en píxeles.
- Las capturas salen de los datos de `docs/comercial/folleto/scripts/capturas/datos_demo.py` (repo de la app), que cuentan la misma historia que el texto: lote GC-26-1014, 120 facturadas y 114 recibidas, todo en su pasillo y la devolución de 200 a $12 y 100 a $10.
- **Al cambiar una imagen, correr `python .github/versiones.py` antes de publicar.** Pone `?v=` con una huella de su contenido en cada dirección; sin eso, quien ya visitó la página sigue viendo la anterior hasta 4 horas. Al cambiar un folleto, subir a mano el `?v=` de su enlace en las dos páginas.
- `img/videos/` son las portadas de los videos, con el id de YouTube como nombre. Si cambia un video, hay que traer su portada. El reproductor pide los subtítulos del idioma de la página: aparecen cuando el video los tiene cargados en YouTube.
- Los enlaces al formulario llevan `&lang=es` o `&lang=en`: `raulpivet.com` es otro dominio y no ve el idioma elegido aquí.
- El botón de idioma conserva la parte de la página: los `id` tienen que ser iguales en los dos idiomas (`paso-1` a `paso-6` son los pasos del recorrido).
- Hasta 1099 px el recorrido cabe en una pantalla (`.etapa`): la bodega arriba y las seis hojas en una tira que se pasa con el dedo o con su número; la hoja elegida manda la escena. En computadora, la escena la elige el desplazamiento.
- `--foco`, en `site.css`, es la parte de cada captura que asoma en su hoja: si cambia la captura, se revisa.
- «Agendar» aparece en la barra del teléfono sólo cuando no hay otro botón igual a la vista.
- `assets/mundo.js` es la bodega en 3D: WebGL2 escrito a mano, sin librerías. Un solo lote de 60 cajas pasa del muelle a cuatro clientes, con las mismas cantidades que la captura del lote GC-26-1014.
- El desplazamiento sólo elige la escena; el cambio dura 1.5 s y siempre termina, así ninguna caja queda en el aire.
- El 3D se pide después de que la página terminó de cargar. Con movimiento reducido, ahorro de datos o sin WebGL2 no se pide y queda la imagen. Si el equipo no llega a un ritmo fluido, baja la resolución y, si no alcanza, se apaga.
- `img/mundo/` son imágenes fijas hechas con el mismo motor: la portada (`portada0`, y `portada1` para movimiento reducido), las 120 personas, la bodega en su predio y los camiones. Si cambia la primera escena en `mundo.js`, hay que volver a hacerlas.
- Presupuesto en el celular: menos de 150 KB al cargar, comprimido y sin contar la medición de visitas.
