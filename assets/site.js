/* Menú, sección activa, la bodega en 3D, pantallas y videos. Sin esto la página se lee entera igual. */
(function () {
  var raiz = document.documentElement;
  function lista(sel, base) { return Array.prototype.slice.call((base || document).querySelectorAll(sel)); }

  /* Menú plegable */
  var abrir = document.querySelector('.abrir-menu');
  var menu = document.querySelector('.menu');
  function cerrar() { menu.classList.remove('abierto'); abrir.setAttribute('aria-expanded', 'false'); }
  abrir.addEventListener('click', function () {
    abrir.setAttribute('aria-expanded', String(menu.classList.toggle('abierto')));
  });
  lista('a', menu).forEach(function (a) { a.addEventListener('click', cerrar); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); abrir.focus(); }
  });

  /* Lo que cruza la línea de lectura: la sección en la barra y el paso del recorrido. */
  function alLeer(elementos, linea, avisar) {
    if (!('IntersectionObserver' in window)) { return; }
    var ver = function () {
      var activo = -1;
      elementos.forEach(function (el, i) { if (el.getBoundingClientRect().top < window.innerHeight * linea) { activo = i; } });
      avisar(activo);
    };
    var margen = '-' + linea * 100 + '% 0px -' + (1 - linea) * 100 + '% 0px';
    var espia = new IntersectionObserver(ver, { rootMargin: margen });
    elementos.forEach(function (el) { espia.observe(el); });
    ver();
  }

  var enlaces = lista('a[href^="#"]', menu);
  alLeer(enlaces.map(function (a) { return document.querySelector(a.getAttribute('href')); }), 0.4, function (activo) {
    enlaces.forEach(function (a, i) {
      if (i === activo) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
  });

  /* Al cambiar de idioma se vuelve a la misma parte: los dos idiomas usan los mismos id. */
  var partes = lista('main [id]');
  lista('a.idioma').forEach(function (a) {
    a.addEventListener('click', function () {
      var aqui = '';
      partes.forEach(function (el) { var c = el.getBoundingClientRect(); if (c.top < window.innerHeight * .5 && c.bottom > 0) { aqui = el.id; } });
      a.hash = aqui;
    });
  });

  /* Pantalla completa: el enlace abre la imagen; con JavaScript, en una ventana. */
  var lupa = document.querySelector('.lupa');
  if (lupa.showModal) {
    lista('.pantalla').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) { return; }
        e.preventDefault();
        var img = lupa.querySelector('img');
        img.width = a.getAttribute('data-w'); img.height = a.getAttribute('data-h'); img.src = a.href; img.alt = a.querySelector('img').alt;
        lupa.showModal(); lupa.scrollTop = 0;
      });
    });
    lupa.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') { lupa.close(); } });
  }

  /* La bodega en 3D: se pide cuando la página ya terminó de cargar, y nunca con ahorro de datos, movimiento reducido o sin placa de video. */
  var guion = document.currentScript, zona = document.querySelector('[data-mundo]');
  function encender() {
    var cuadro = zona.querySelector('.mundo__cuadro'), lienzo = document.createElement('canvas');
    lienzo.setAttribute('aria-hidden', 'true');
    var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    window.crearMundo(lienzo, { detalle: fino ? 2 : 1, sombra: fino ? 2048 : 1024 }, function (m) { if (m) { mover(m, cuadro, lienzo, fino); } });
  }
  function mover(m, cuadro, lienzo, fino) {
    cuadro.insertBefore(lienzo, cuadro.querySelector('.rotulos'));
    var rotulos = lista('.rotulos li', cuadro), hojas = lista('.parada__hoja', zona);
    var W, H, ancho, marcas, razon = Math.min(window.devicePixelRatio || 1, fino ? 1.75 : 1.5), lentos = 0;
    var PASO = 1500, paso = 1, p = 0, meta = 0, ap = 0, t0 = 0, antes = 0, raton = [0, 0], puntero = [0, 0], rueda = 0, visible = true, apagado = false;

    function medir() {
      W = cuadro.clientWidth; H = cuadro.clientHeight; ancho = window.innerWidth > 1099; m.op.ancho = ancho;
      m.medir(W, H, Math.min(razon, Math.sqrt(2.4e6 / (W * H))));
      var arriba = window.scrollY, alto = window.innerHeight, grande = window.innerWidth > 1099;
      /* Para cada paso, la altura de la página en que empieza su escena. */
      marcas = hojas.map(function (h) {
        var c = h.getBoundingClientRect(), y = c.top + arriba;
        return grande ? y + c.height / 2 - alto : y - alto * 1.04;
      });
      leer();
    }
    function leer() {
      /* El desplazamiento elige la escena; el cambio corre con el reloj y siempre termina, aunque la página se detenga. */
      var y = window.scrollY, q = 0;
      marcas.forEach(function (k) { if (y >= k) { q++; } });
      if (q !== meta) { meta = q; paso = Math.max(1, Math.abs(q - p)); pedir(); }
    }
    function pedir() { if (!rueda && visible) { rueda = requestAnimationFrame(cuadroA); } }
    function cuadroA(t) {
      rueda = 0;
      var dt = antes ? Math.min(50, t - antes) : 16, i, r;
      if (!t0) { t0 = t; }
      /* Si el equipo no llega, baja la resolución antes que la fluidez. */
      if (antes && t - antes > 26) { if (++lentos > 10) { lentos = 0; if (razon < .6) { apagar(); return; } razon *= .7; medir(); } } else if (lentos) { lentos -= .5; }
      ap = Math.min(1, Math.max(0, (t - t0 - 500) / 3400));
      r = meta - p; i = dt / PASO * paso; p = Math.abs(r) <= i ? meta : p + (r < 0 ? -i : i);
      for (i = 0; i < 2; i++) { raton[i] += (puntero[i] - raton[i]) * (1 - Math.exp(-dt / 220)); }
      m.dibujar(p, ap, raton, ancho ? .11 : 0);
      var ver = (p < .25 && ap > .72) || p > 5.75;
      rotulos.forEach(function (li, j) {
        r = m.rotulo(j);
        var x = Math.min(W - li.offsetWidth - 8, Math.max(8, r[0] * W - li.offsetWidth / 2));
        li.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (r[1] * H - li.offsetHeight).toFixed(1) + 'px)';
        li.classList.toggle('ve', ver);
      });
      if (p !== meta || ap < 1 || Math.abs(puntero[0] - raton[0]) + Math.abs(puntero[1] - raton[1]) > .004) { antes = t; pedir(); } else { antes = 0; }
    }
    /* Y si ni así, queda la imagen. */
    function apagar() { apagado = true; visible = false; zona.classList.remove('mundo--vivo'); lienzo.remove(); }
    lienzo.addEventListener('webglcontextlost', apagar);
    window.addEventListener('scroll', leer, { passive: true });
    window.addEventListener('resize', medir);
    if (fino) { zona.addEventListener('pointermove', function (e) { puntero = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; pedir(); }, { passive: true }); }
    new IntersectionObserver(function (e) { visible = !apagado && e[e.length - 1].isIntersecting; antes = 0; pedir(); }).observe(cuadro);
    if ('ResizeObserver' in window) { new ResizeObserver(medir).observe(zona); }
    medir(); p = meta; m.dibujar(p, 0, raton, ancho ? .11 : 0);
    zona.classList.add('mundo--vivo');
  }
  function pedirMundo() {
    var red = navigator.connection || {};
    if (!('IntersectionObserver' in window) || !window.WebGL2RenderingContext || red.saveData || /2g/.test(red.effectiveType || '') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    var s = document.createElement('script'); s.src = guion.getAttribute('data-mundo-js'); s.onload = encender; document.head.appendChild(s);
  }
  function alFinal() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(pedirMundo, { timeout: 1500 }); }
  if (document.readyState === 'complete') { alFinal(); } else { window.addEventListener('load', alFinal); }

  /* Videos: primero la imagen; el reproductor de YouTube carga sólo al pulsar. */
  var videos = document.querySelector('[data-videos]');
  var escenario = videos.querySelector('.video');
  var cartel = escenario.querySelector('.video__poster');
  var filas = lista('.videos__lista button', videos);
  var activa = filas[0];
  function idVideo() { return activa.getAttribute('data-' + raiz.lang); }
  function portada(f) { return '/img/videos/' + f.getAttribute('data-' + raiz.lang) + '.webp'; }
  function mostrar() {
    var marco = escenario.querySelector('iframe');
    if (marco) { marco.remove(); }
    cartel.style.display = '';
    cartel.querySelector('img').src = portada(activa);
    cartel.setAttribute('aria-label', cartel.querySelector('.video__play').textContent + ': ' + activa.querySelector('b').textContent);
    filas.forEach(function (f) { f.setAttribute('aria-current', String(f === activa)); });
  }
  filas.forEach(function (f) { f.addEventListener('click', function () { if (f !== activa) { activa = f; mostrar(); } }); });
  /* Las demás portadas llegan al acercarse a la sección: al elegir un video, la suya ya está. */
  if ('IntersectionObserver' in window && !(navigator.connection || {}).saveData) {
    var cerca = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) { return; }
      cerca.disconnect(); filas.forEach(function (f) { f.portada = new Image(); f.portada.src = portada(f); });
    }, { rootMargin: '600px 0px' });
    cerca.observe(videos);
  }
  cartel.addEventListener('click', function () {
    var marco = document.createElement('iframe');
    var youtube = 'https://www.youtube-nocookie.com';
    marco.src = youtube + '/embed/' + idVideo() + '?rel=0&autoplay=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '&hl=' + raiz.lang;
    // YouTube enciende solo los subtítulos, y el video ya lleva ese texto dibujado: se apagan una vez, y quedan en el botón CC.
    var decir = function (orden) { marco.contentWindow.postMessage(JSON.stringify(orden), youtube); };
    marco.addEventListener('load', function () { decir({ event: 'listening', id: 1, channel: 'widget' }); });
    window.addEventListener('message', function oir(aviso) {
      if (!marco.isConnected) { window.removeEventListener('message', oir); return; }
      if (aviso.source !== marco.contentWindow || typeof aviso.data !== 'string') return;
      var dato;
      try { dato = JSON.parse(aviso.data); } catch (e) { return; }
      if (dato.event === 'infoDelivery' && dato.info && dato.info.playerState === 1) {
        decir({ event: 'command', func: 'unloadModule', args: ['captions'] });
        window.removeEventListener('message', oir);
      }
    });
    marco.title = 'PivetTrack';
    marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    cartel.style.display = 'none';
    escenario.appendChild(marco);
  });
  mostrar();
})();
