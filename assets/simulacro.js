/* Simulacro de retiro. A la medición de visitas sólo van el inicio, el fin con su tiempo y la descarga; no las respuestas ni el número que se escribe. */
(function () {
  var ES = document.documentElement.lang === 'es';
  function t(es, en) { return ES ? es : en; }

  var abrir = document.querySelector('.abrir-menu'), menu = document.querySelector('.menu');
  abrir.addEventListener('click', function () { abrir.setAttribute('aria-expanded', String(menu.classList.toggle('abierto'))); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) { menu.classList.remove('abierto'); abrir.setAttribute('aria-expanded', 'false'); abrir.focus(); }
  });

  var LOTE = 'GC-26-1014';
  var C = ['Brickell Bistro Group LLC', 'Coral Gables Catering Co.', 'Wynwood Coffee House LLC', 'Key Biscayne Hotel & Suites', 'Little Havana Market Inc.'];
  var P = {
    yog: t('Yogur griego', 'Greek yogurt'), caf: t('Café molido 5 lb', 'Ground coffee 5 lb'), azu: t('Azúcar 50 lb', 'Sugar 50 lb'),
    gnt: t('Guantes de nitrilo', 'Nitrile gloves'), vas: t('Vaso térmico 16 oz', 'Hot cup 16 oz')
  };
  /* [número, día de diciembre, cliente, [producto, lote, cantidad]…]. Las salidas 18 a 21 son las de la captura de la app. */
  var DOCS = [
    [17, 11, 1, ['azu', '', 6], ['vas', '', 3]],
    [22, 14, 0, ['caf', '', 4], ['yog', 'GC-26-1104', 6]],
    [18, 11, 0, ['yog', LOTE, 14], ['azu', '', 2]],
    [14, 10, 2, ['caf', '', 12], ['vas', '', 5]],
    [15, 10, 3, ['yog', 'GC-26-1004', 8], ['gnt', '', 4]],
    [23, 15, 2, ['vas', '', 6], ['yog', 'GC-26-1041', 4]],
    [20, 13, 3, ['gnt', '', 6], ['yog', LOTE, 16], ['caf', '', 3]],
    [16, 11, 4, ['yog', 'GC-26-1041', 9]],
    [24, 15, 1, ['gnt', '', 10], ['caf', '', 2]],
    [19, 12, 1, ['yog', LOTE, 12], ['vas', '', 2]],
    [25, 16, 3, ['yog', 'GC-26-1104', 11], ['azu', '', 3]],
    [21, 14, 4, ['azu', '', 8], ['yog', LOTE, 10]]
  ];
  function folio(d) { return 'SAL-0000' + d[0]; }
  function cajas(d) { return d.slice(3).reduce(function (s, l) { return s + (l[1] === LOTE ? l[2] : 0); }, 0); }
  function el(tag, texto, clase) { var n = document.createElement(tag); if (texto !== undefined) { n.textContent = texto; } if (clase) { n.className = clase; } return n; }
  function medir(nombre, datos) { if (window.gtag) { window.gtag('event', nombre, datos || {}); } }

  var zona = document.querySelector('[data-estado]'), papel = zona.querySelector('.papel'), reloj = zona.querySelector('.reloj');
  var si = zona.querySelector('[data-si]'), no = zona.querySelector('[data-no]');
  var i, marcas, inicio, tic;

  function mmss(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function segundos() { return Math.round((performance.now() - inicio) / 1000); }
  function marcar() { reloj.textContent = mmss(segundos()); }

  function mostrar() {
    var d = DOCS[i], tabla = el('table', undefined, 'tabla'), cab = el('tr'), cuerpo = el('tbody');
    papel.textContent = '';
    papel.appendChild(el('h2', folio(d)));
    papel.appendChild(el('p', C[d[2]] + ', ' + t(d[1] + ' dic 2026', 'Dec ' + d[1] + ', 2026')));
    [t('Producto', 'Product'), t('Lote', 'Lot'), t('Cajas', 'Cases')].forEach(function (x) { var th = el('th', x); th.scope = 'col'; cab.appendChild(th); });
    tabla.appendChild(el('thead')).appendChild(cab);
    d.slice(3).forEach(function (l) {
      var f = el('tr'); f.appendChild(el('td', P[l[0]])); f.appendChild(el('td', l[1] || t('sin lote', 'no lot'))); f.appendChild(el('td', l[2])); cuerpo.appendChild(f);
    });
    tabla.appendChild(cuerpo); papel.appendChild(tabla);
    papel.appendChild(el('p', t('Documento ' + (i + 1) + ' de ' + DOCS.length, 'Document ' + (i + 1) + ' of ' + DOCS.length), 'papel__pie'));
  }

  function empezar() {
    i = 0; marcas = []; inicio = performance.now();
    zona.setAttribute('data-estado', 'busca');
    clearInterval(tic); tic = setInterval(marcar, 250); marcar(); mostrar();
    si.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' });
    medir('simulacro_inicio');
  }
  function decidir(lleva) {
    marcas.push(lleva);
    if (++i < DOCS.length) { mostrar(); } else { terminar(); }
  }

  function terminar() {
    clearInterval(tic);
    var s = Math.max(1, segundos()), lista = el('ul', undefined, 'resultado'), bien = 0, total = 0;
    reloj.textContent = mmss(s);
    DOCS.forEach(function (d, j) {
      var n = cajas(d);
      if (n) { total++; if (marcas[j]) { bien++; } else { lista.appendChild(el('li', t('Se le pasó ', 'You missed ') + C[d[2]] + ': ' + n + t(' cajas en ', ' cases on ') + folio(d) + '.')); } }
      else if (marcas[j]) {
        var otro = d.slice(3).filter(function (l) { return l[1]; })[0];
        lista.appendChild(el('li', t('Marcó de más ', 'You flagged ') + folio(d) + ': ' + (otro ? t('su lote es ', 'its lot is ') + otro[1] + '.' : t('no lleva ese producto.', 'it does not carry that product.'))));
      }
    });
    papel.textContent = '';
    var h = el('h2', t('Encontró ' + bien + ' de ' + total + ' clientes', 'You found ' + bien + ' of ' + total + ' customers'));
    h.tabIndex = -1; papel.appendChild(h);
    papel.appendChild(el('p', lista.children.length
      ? t('En un retiro real, cada uno de estos es una llamada que falta o una que sobra:', 'In a real recall, each of these is a call you missed or one you did not need:')
      : t('Sin errores. Son ' + '52 de las 60 cajas; las otras 8 siguen en el almacén.', 'No mistakes. That is 52 of the 60 cases; the other 8 are still in the warehouse.')));
    if (lista.children.length) { papel.appendChild(lista); }

    var r = el('div', undefined, 'ritmo'), et = el('label', t('Documentos que emitió su bodega el mes pasado: ', 'Documents your warehouse issued last month: ')), n = el('input'), sale = el('output');
    n.type = 'number'; n.min = 1; n.max = 100000; n.value = 300; n.inputMode = 'numeric'; n.setAttribute('data-clarity-mask', 'true'); et.appendChild(n); r.appendChild(et); r.appendChild(sale);
    function cuenta() {
      var v = Math.min(100000, Math.max(1, parseInt(n.value, 10) || 1)), m = Math.max(1, Math.round(v * s / DOCS.length / 60)), hh = Math.floor(m / 60);
      var tiempo = hh ? hh + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min';
      sale.textContent = t('A este ritmo, ', 'At this pace, ') + tiempo + t(' sólo para revisarlos.', ' just to go through them.');
    }
    n.addEventListener('input', cuenta); cuenta(); papel.appendChild(r);

    var a = el('div', undefined, 'resultado__acciones'), ver = el('a', t('Ver la misma búsqueda en PivetTrack', 'See the same search in PivetTrack'), 'boton'), otra = el('button', t('Repetir', 'Try again'), 'texto-boton');
    ver.href = '#respuesta'; otra.type = 'button'; otra.addEventListener('click', empezar); a.appendChild(ver); a.appendChild(otra); papel.appendChild(a);
    zona.setAttribute('data-estado', 'fin');
    h.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' });
    medir('simulacro_fin', { segundos: s });
  }

  zona.addEventListener('click', function (e) { if (e.target.closest('[data-empezar]')) { empezar(); } });
  si.addEventListener('click', function () { decidir(true); });
  no.addEventListener('click', function () { decidir(false); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-planilla]'), function (x) { x.addEventListener('click', function () { medir('planilla_descarga', { idioma: ES ? 'es' : 'en' }); }); });
})();
