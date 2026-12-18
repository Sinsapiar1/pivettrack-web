/* Menú, sección activa, recorrido del lote y videos. Sin esto la página se lee entera igual. */
(function () {
  var raiz = document.documentElement;
  var mueve = 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /* Recorrido: en escritorio la pantalla queda quieta y cambia con el paso que se lee. */
  var recorrido = document.querySelector('.recorrido');
  if (mueve) {
    var paradas = lista('.parada', recorrido);
    recorrido.classList.add('recorrido--fijo');
    alLeer(paradas.map(function (p) { return p.querySelector('.parada__texto'); }), 0.62, function (activo) {
      paradas.forEach(function (p, i) { p.classList.toggle('activa', i === Math.max(activo, 0)); });
    });
  }

  /* Videos: primero la imagen; el reproductor de YouTube carga sólo al pulsar. */
  var videos = document.querySelector('[data-videos]');
  var escenario = videos.querySelector('.video');
  var cartel = escenario.querySelector('.video__poster');
  var filas = lista('.videos__lista button', videos);
  var activa = filas[0];
  function idVideo() { return activa.getAttribute('data-' + raiz.lang); }
  function mostrar() {
    var marco = escenario.querySelector('iframe');
    if (marco) { marco.remove(); }
    cartel.style.display = '';
    cartel.querySelector('img').src = 'https://img.youtube.com/vi/' + idVideo() + '/maxresdefault.jpg';
    cartel.setAttribute('aria-label', cartel.querySelector('.video__play').textContent + ': ' + activa.querySelector('b').textContent);
    filas.forEach(function (f) { f.setAttribute('aria-current', String(f === activa)); });
  }
  filas.forEach(function (f) { f.addEventListener('click', function () { if (f !== activa) { activa = f; mostrar(); } }); });
  cartel.addEventListener('click', function () {
    var marco = document.createElement('iframe');
    marco.src = 'https://www.youtube-nocookie.com/embed/' + idVideo() + '?rel=0&autoplay=1&hl=' + raiz.lang;
    marco.title = 'PivetTrack';
    marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    cartel.style.display = 'none';
    escenario.appendChild(marco);
  });
  mostrar();
})();
