/* La bodega en 3D. Un solo lote amarillo, 60 cajas, en un mundo azul: del muelle a cuatro clientes.
   WebGL2 a mano, sin librerías. Dibuja sólo cuando algo cambia; quieta no gasta. */
(function () {
  'use strict';
  var PI = Math.PI;
  function hex(h) { var n = parseInt(h, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function mezcla(a, b, t) { return a + (b - a) * t; }
  function corta(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function suave(x) { x = corta(x); return x * x * x * (x * (x * 6 - 15) + 10); }

  var PALETAS = {
    azul: { piso: '3c3cae', losa: '5252c4', muro: '7676e0', muro2: '8f8ff0', via: '3333a0', raya: '7c7ce4', hierro: '2b2b90', madera: '4c4cbc',
      cajas: ['8a8aec', '7272dc', 'a2a2f6', '6060cc'], casa: ['7c7ce4', '9a9af4', '6a6ad4', '8686ea'], techo: 'b6b6fb', vidrio: '2e2e96', blanco: 'f1f1ff', hoja: '5e5ed2', tronco: '8080e2', agua: '4a4ac0', gente: 'dcdcff', lote: 'ffc81e', sombra: [.47, .48, .80] },
    amarillo: { piso: 'ffc81e', losa: 'ffd34d', muro: 'ffdc72', muro2: 'ffe493', via: 'f5b800', raya: 'ffe69a', hierro: 'd99a00', madera: 'edb000',
      cajas: ['ffdf80', 'ffd657', 'ffe8a6', 'f8c93a'], casa: ['ffdb6e', 'ffe596', 'fbd050', 'ffe083'], techo: 'fff0c2', vidrio: 'd99a00', blanco: 'fffaf0', hoja: 'f0b61c', tronco: 'ffe28c', agua: 'fbd45c', gente: 'fff6dd', lote: '3c3cae', sombra: [.84, .68, .42] }
  };

  /* Cada caja: centro, medio tamaño, radio, color, brillo propio, giro e inclinación. */
  var ANCHO = 13;
  function Lista() { this.d = []; }
  Lista.prototype.caja = function (x, y, z, a, b, c, r, col, giro, inc, luz) {
    this.d.push(x, y, z, a / 2, b / 2, c / 2, Math.min(r, a / 2, b / 2, c / 2), col[0], col[1], col[2], luz || 0, giro || 0, inc || 0);
  };
  /* Igual, pero en el sistema propio de un edificio o camión. */
  function local(L, ox, oz, g) {
    var c = Math.cos(g), s = Math.sin(g);
    return function (x, y, z, a, b, d, r, col, giro, inc, luz) { L.caja(ox + x * c + z * s, y, oz - x * s + z * c, a, b, d, r, col, g + (giro || 0), inc, luz); };
  }
  function azar(semilla) { return function () { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }; }

  /* Clientes del lote GC-26-1014, los mismos de la pantalla: 14, 12, 16 y 10. Quedan 8 en bodega. */
  var CLIENTES = [
    { n: 14, x: 16.5, z: -5.2, g: 0, fx: 14.6, fz: -2.3 },
    { n: 12, x: 16.8, z: 5.2, g: 0, fx: 13.6, fz: 6.6 },
    { n: 16, x: 8.2, z: -14.5, g: 0, fx: 7.4, fz: -10.6 },
    { n: 10, x: 8.4, z: 13.2, g: 0, fx: 5.6, fz: 13.6 }
  ];
  var CUBO = { x: 4.6, z: 1.2 };

  function mundo(P) {
    var L = new Lista(), r = azar(4417), i, j, k;
    L.caja(0, -.5, 0, 160, 1, 160, 0, P.piso);
    /* Bodega */
    L.caja(-5.6, .03, -1.2, 17.4, .12, 15.4, .05, P.losa);
    L.caja(-14.2, 2.1, -1.2, .35, 4.2, 15.4, .08, P.muro); L.caja(-5.6, 2.1, -8.8, 17.4, 4.2, .35, .08, P.muro2);
    for (i = 0; i < 5; i++) { L.caja(-14.0, 3.1, -7 + i * 2.9, .08, .9, 1.9, .03, P.vidrio); L.caja(-12.2 + i * 3.4, 3.15, -8.6, 2.1, .85, .08, .03, P.vidrio); }
    for (i = 0; i < 6; i++) { L.caja(-14.15, 4.25, -7.9 + i * 2.68, .5, .18, .18, .05, P.techo); }
    for (i = 0; i < 4; i++) { L.caja(-12 + i * 3.1, .1, 5.1, .1, .03, 2.8, 0, P.raya); }
    L.caja(-2.7, .1, 3.5, 11.4, .03, .1, 0, P.raya);
    /* Estanterías: la primera es la del lote */
    for (k = 0; k < 4; k++) {
      var z = 1.4 - k * 2.75, n = k ? 11 : 10, x0 = -11.2;
      for (i = 0; i < 6; i++) { for (j = -1; j < 2; j += 2) { L.caja(x0 + i * 2, 1.65, z + j * .62, .13, 3.3, .13, .03, P.hierro); } }
      for (j = 0; j < 3; j++) { L.caja(x0 + 5, .32 + j * 1.05, z, 10.2, .1, 1.34, .02, P.hierro); }
      if (!k) { continue; }
      for (j = 0; j < 3; j++) { for (i = 0; i < n; i++) { if (r() < .16) { continue; }
        var alto = .46 + r() * .34, c = P.cajas[r() * 4 | 0];
        L.caja(x0 + .42 + i * .92, .38 + j * 1.05 + alto / 2, z + (r() - .5) * .08, .76, alto, 1.02, .05, c); } }
    }
    /* Oficina y muelle */
    L.caja(1.5, 1.15, -6.9, 2.6, 2.3, 3.2, .08, P.muro2); L.caja(1.5, 2.36, -6.9, 2.9, .16, 3.5, .05, P.techo); L.caja(2.83, 1.3, -6.4, .06, .9, 1.4, .02, P.vidrio); L.caja(1.1, 1.3, -5.27, 1.3, .9, .06, .02, P.vidrio);
    for (i = 0; i < 3; i++) { tarima(L, P, -13 + (i === 1 ? .1 : 0), -6.4 + i * 1.9, i); }
    /* Calles y clientes */
    CLIENTES.forEach(function (q, m) {
      var dx = q.fx - CUBO.x, dz = q.fz - CUBO.z, l = Math.hypot(dx, dz) + 1.6, g = Math.atan2(dx, dz), v = local(L, CUBO.x, CUBO.z, g);
      v(0, -.007, l / 2, 2.2, .03, l, 0, P.via);
      for (i = 1; i < l / 1.5 - 2; i++) { v(0, .006, i * 1.5, .09, .02, .7, 0, P.raya); }
      var e = local(L, q.x, q.z, q.g); CASAS[m](e, P);
    });
    L.caja(CUBO.x, -.005, CUBO.z, 3.6, .03, 3.6, 0, P.via, PI / 4);
    /* Palmeras */
    [[1.2, 9.4], [20.6, 1], [12.6, -10.6], [3.4, -12.4], [-3.4, 10.6], [20.4, -7.6], [13, 12.4], [-9.5, 8.8], [4, -17.4]].forEach(function (p, m) {
      var h = 2.1 + r() * 1.1, g = r() * 6;
      for (i = 0; i < 4; i++) { L.caja(p[0] + i * i * .022, h * (i + .5) / 4, p[1], .2 - i * .022, h / 4 + .05, .2 - i * .022, .08, P.tronco); }
      for (i = 0; i < 7; i++) { var a = g + i * PI * 2 / 7; L.caja(p[0] + .2 + Math.sin(a) * .62, h - .02, p[1] + Math.cos(a) * .62, .34, .07, 1.42, .03, P.hoja, a, .42); }
    });
    /* Gente: cuerpo, cabeza y, en la mano, el celular */
    [[-3.6, 4.4, .5], [-7.5, 3, 2.9], [.6, -3.8, 1.2], [2.6, 4.6, 2.2]].forEach(function (p) {
      L.caja(p[0], .55, p[1], .4, .95, .34, .17, P.gente, p[2]); L.caja(p[0], 1.22, p[1], .34, .34, .34, .17, P.blanco, p[2]);
      L.caja(p[0] + Math.sin(p[2]) * .3, .85, p[1] + Math.cos(p[2]) * .3, .2, .3, .05, .02, P.vidrio, p[2], -.5);
    });
    return L;
  }
  function tarima(L, P, x, z, s) { var i, j; for (i = 0; i < 2; i++) { for (j = 0; j < 2 + s % 2; j++) { L.caja(x, .4 + j * .55, z - .36 + i * .72, 1.1, .5, .66, .05, P.cajas[(i + j + s) % 4]); } } L.caja(x, .1, z, 1.3, .12, 1.6, .02, P.madera); }
  var CASAS = [
    function (e, P) { /* bistró: toldo a rayas y mesas */
      e(0, 1.2, -1.2, 4.2, 2.4, 3, .08, P.casa[0]); e(0, 2.46, -1.2, 4.5, .18, 3.3, .05, P.techo); e(-1, .85, .32, 1.1, 1.5, .06, .02, P.vidrio); e(.95, 1.05, .32, 1.7, 1.05, .06, .02, P.vidrio);
      for (var i = 0; i < 6; i++) { e(-1.75 + i * .7, 1.78, .72, .7, .08, 1, .03, i % 2 ? P.blanco : P.casa[2], 0, .38); }
      e(1.2, 3, -1.6, .9, .7, .9, .06, P.casa[2]);
    },
    function (e, P) { /* catering: nave baja con chimenea */
      e(0, 1, -1.2, 4.8, 2, 2.8, .08, P.casa[1]); e(0, 2.08, -1.2, 5.1, .18, 3.1, .05, P.techo); e(1.5, 2.7, -1.8, .5, 1.4, .5, .08, P.casa[2]); e(-1.2, .8, .22, 1.7, 1.5, .06, .02, P.vidrio); e(1.2, 1.15, .22, 1.5, .7, .06, .02, P.vidrio); e(-1.2, 1.7, .5, 2, .08, .8, .02, P.blanco, 0, .2);
    },
    function (e, P) { /* hotel */
      e(0, 2.9, -1.4, 4.2, 5.8, 3, .08, P.casa[3]); e(0, 5.88, -1.4, 4.5, .2, 3.3, .05, P.techo); e(-2.9, 1.3, -1.4, 2, 2.6, 2.6, .08, P.casa[2]); e(-2.9, 2.66, -1.4, 2.2, .16, 2.8, .05, P.techo);
      for (var j = 0; j < 4; j++) { for (var i = 0; i < 4; i++) { e(-1.5 + i, 1.95 + j * 1.05, .12, .58, .62, .06, .02, P.vidrio); e(2.12, 1.95 + j * 1.05, -2.5 + i * .74, .06, .62, .42, .02, P.vidrio); } }
      e(0, .7, .15, 1.6, 1.3, .08, .02, P.vidrio); e(0, 1.42, .5, 2.4, .12, 1.1, .04, P.blanco);
    },
    function (e, P) { /* mercado */
      e(0, 1.1, -1.2, 5, 2.2, 2.8, .08, P.casa[2]); e(0, 2.26, -1.2, 5.3, .18, 3.1, .05, P.techo); e(0, 2.75, -.1, 3, .8, .16, .05, P.blanco); e(-1.4, .95, .22, 1.8, 1.3, .06, .02, P.vidrio); e(1.4, .95, .22, 1.8, 1.3, .06, .02, P.vidrio);
      for (var i = 0; i < 7; i++) { e(-2.1 + i * .7, 1.72, .6, .7, .08, .9, .03, i % 2 ? P.casa[1] : P.blanco, 0, .38); }
    }
  ];

  /* Dónde está cada una de las 60 cajas en cada momento. */
  var LADO = .46, N = 60;
  var duenio = []; CLIENTES.forEach(function (q, m) { for (var i = 0; i < q.n; i++) { duenio.push([m, i]); } }); while (duenio.length < N) { duenio.push([-1, duenio.length - 52]); }
  function pila(m, a, b) { return [m % a, m / (a * b) | 0, (m / a | 0) % b]; }
  var P_MUELLE = 0, P_ESTANTE = 1, P_SALIDA = 2, P_CAMION = 3, P_CLIENTE = 4;
  function camion(m, f) { /* 0 en el muelle, 1 en la puerta del cliente */
    var q = CLIENTES[m], dx = q.fx - CUBO.x, dz = q.fz - CUBO.z, l = Math.hypot(dx, dz), s = mezcla(.3 + m * .55, l, f);
    var lejos = (1 - f) * 1; return { x: CUBO.x + dx / l * s + lejos * [0, .9, -.2, -1.3][m], z: CUBO.z + dz / l * s + lejos * [0, 1.2, -1.6, 1.5][m], g: Math.atan2(dx, dz) };
  }
  function sitio(i, lugar, f) {
    var d = duenio[i], m = d[0], k = d[1], p, q, c, s;
    if (lugar === P_MUELLE) { q = i % 30; p = pila(q, 5, 3); return [-1.6 + (i / 30 | 0) * 2.9 + (p[0] - 2) * .48, .42 + p[1] * .48, 4.9 + (p[2] - 1) * .48, 0]; }
    if (m < 0 || lugar === P_ESTANTE) { /* tres niveles de diez, dos de fondo */
      var o = m < 0 ? k : 8 + i, niv = (o / 20 | 0), r = o % 20; return [-10.78 + (r >> 1) * .92, .62 + niv * 1.05, 1.4 + (r % 2 ? -.28 : .28), 0];
    }
    if (lugar === P_SALIDA) { p = pila(k, 2, 2); return [-.6 + m * 1.5 + (p[0] - .5) * .48, .34 + p[1] * .48, 1.1 + (p[2] - .5) * .48 + (m % 2) * .25, 0]; }
    if (lugar === P_CAMION) { q = camion(m, f); p = pila(k, 2, 4); c = Math.cos(q.g); s = Math.sin(q.g); var lx = (p[0] - .5) * .48, lz = -.95 + p[2] * .48; return [q.x + lx * c + lz * s, .94 + p[1] * .48, q.z - lx * s + lz * c, q.g]; }
    q = CLIENTES[m]; p = pila(k, 4, 2); c = Math.cos(q.g); s = Math.sin(q.g); var ax = (p[0] - 1.5) * .5, az = 1.45 + p[2] * .5; return [q.x + ax * c + az * s, .25 + p[1] * .48, q.z - ax * s + az * c, q.g];
  }
  /* La línea del tiempo: 0 muelle · 1 estante · 2 separado · 3 cargado · 4 en la calle · 5 llegó · 6 entregado */
  function enTiempo(i, t) {
    var a = Math.min(5, t | 0), u = t - a, f, A, B, alto = 0;
    if (t >= 6) { return sitio(i, P_CLIENTE); }
    if (a === 3 || a === 4) { return sitio(i, P_CAMION, suave((t - 3) / 2)); }
    var orden = i / N, v = suave(u * 4 - orden * 3);
    if (a === 0) { A = sitio(i, P_MUELLE); B = sitio(i, P_ESTANTE); alto = 2.2; }
    if (a === 1) { A = sitio(i, P_ESTANTE); B = sitio(i, P_SALIDA); alto = 1.2; }
    if (a === 2) { A = sitio(i, P_SALIDA); B = sitio(i, P_CAMION, 0); alto = 1.2; }
    if (a === 5) { A = sitio(i, P_CAMION, 1); B = sitio(i, P_CLIENTE); alto = .8; }
    return cruza(A, B, v, alto + (i % 5) * .6);
  }
  function cruza(A, B, v, alto) {
    var d = Math.abs(A[0] - B[0]) + Math.abs(A[2] - B[2]);
    if (d < .01) { alto = 0; }
    return [mezcla(A[0], B[0], v), mezcla(A[1], B[1], v) + Math.sin(PI * v) * alto, mezcla(A[2], B[2], v), mezcla(A[3], B[3], v)];
  }

  /* Cámara por escena: objetivo, distancia, giro, altura; y cuánto se corre el cuadro (en altos de pantalla). */
  var CAMARAS = {
    ancho: [
      { o: [4.5, .6, -.6], d: 99, g: .62, a: .62, c: [.35, -.02] },
      { o: [-.6, .7, 3.6], d: 27, g: .55, a: .58, c: [0, 0] },
      { o: [-6.4, 1.4, .6], d: 30, g: .42, a: .5, c: [0, 0] },
      { o: [.4, .8, 1.2], d: 25, g: .5, a: .56, c: [0, 0] },
      { o: [8.6, .6, -1.4], d: 50, g: .66, a: .74, c: [0, 0] },
      { o: [1.2, .5, 3.4], d: 17, g: .7, a: .5, c: [0, 0] },
      { o: [4.5, .5, -.6], d: 120, g: .66, a: .72, c: [-.08, -.03] }
    ],
    alto: [
      { o: [4.6, .6, .6], d: 196, g: .74, a: .7, c: [0, -.235] },
      { o: [-.4, .7, 3.6], d: 46, g: .55, a: .6, c: [0, .1] },
      { o: [-6.6, 1.4, .6], d: 56, g: .42, a: .55, c: [0, .1] },
      { o: [.4, .8, 1.2], d: 44, g: .5, a: .58, c: [0, .1] },
      { o: [7.5, .6, .8], d: 88, g: .78, a: .74, c: [0, .1] },
      { o: [1.4, .5, 3.2], d: 33, g: .7, a: .52, c: [0, .12] },
      { o: [4.6, .5, .4], d: 186, g: .74, a: .8, c: [0, .16] }
    ]
  };
  var TIEMPOS = [6, 0, 1, 2, 4, 6, 6];

  /* Matrices, por columnas */
  function por(a, b) { var o = new Float32Array(16), c, f; for (c = 0; c < 4; c++) { for (f = 0; f < 4; f++) { o[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3]; } } return o; }
  function norma(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mira(ojo, al) {
    var z = norma([ojo[0] - al[0], ojo[1] - al[1], ojo[2] - al[2]]), x = norma(cruz([0, 1, 0], z)), y = cruz(z, x);
    function p(v) { return -(v[0] * ojo[0] + v[1] * ojo[1] + v[2] * ojo[2]); }
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, p(x), p(y), p(z), 1];
  }

  var SOL = norma([-.42, .9, .62]);
  var VERT = '#version 300 es\nprecision highp float;layout(location=0)in vec3 s;layout(location=1)in vec3 n;layout(location=2)in vec3 ip;layout(location=3)in vec4 ih;layout(location=4)in vec4 ic;layout(location=5)in vec2 ig;uniform mat4 M;out vec3 N,W,C;out float E;' +
    'void main(){vec3 p=s*(ih.xyz-ih.w)+n*ih.w,q=n;float c=cos(ig.y),d=sin(ig.y);p.yz=vec2(p.y*c-p.z*d,p.y*d+p.z*c);q.yz=vec2(q.y*c-q.z*d,q.y*d+q.z*c);c=cos(ig.x);d=sin(ig.x);p.xz=vec2(p.x*c+p.z*d,-p.x*d+p.z*c);q.xz=vec2(q.x*c+q.z*d,-q.x*d+q.z*c);W=p+ip;N=q;C=ic.rgb;E=ic.a;gl_Position=M*vec4(W,1.);}';
  var FRAG = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 N,W,C;in float E;uniform mat4 S;uniform vec3 sol,amb,ojo,piso;uniform float noche,velo,borde;uniform vec2 tam;uniform sampler2DShadow mapa;out vec4 o;' +
    'float luz(vec3 w){vec4 q=S*vec4(w,1.);vec3 p=q.xyz*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.||p.z>1.)return 1.;float a=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),t=0.;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*borde,g=a+float(i)*2.39996;t+=texture(mapa,vec3(p.xy+r*vec2(cos(g),sin(g)),p.z-.0011));}return t/12.;}' +
    'void main(){vec3 n=normalize(N);float l=max(dot(n,sol),0.)/sol.y;l*=luz(W+n*.05);float cielo=.80+.20*n.y,pie=1.-.22*(1.-abs(n.y))*exp(-W.y*2.2);vec3 c=C*(amb*cielo+(1.-amb)*l)*pie;vec3 t=mix(vec3(.78,.78,.95),vec3(.90,.66,.16),step(.5,C.r-C.b));c=mix(c,C*mix(t,vec3(1.04),clamp(l*.8+.25*n.y,0.,1.)),E);vec3 h=normalize(sol+normalize(ojo-W));c+=C*pow(max(dot(n,h),0.),48.)*.22*step(.01,l)*(1.-step(.999,n.y));' +
    'c=mix(c*mix(vec3(1.),vec3(.36,.36,.5),noche),mix(c,C,.45*noche+.12),E);vec3 f=piso*mix(vec3(1.),vec3(.36,.36,.5),noche);float lej=smoothstep(30.,46.,length(W.xz-vec2(2.,0.)));float x=gl_FragCoord.x/tam.x;c=mix(c,f,max(lej,min(velo,1.)*(1.-smoothstep(.29+.09*(velo-1.),.46+.09*(velo-1.),x))));o=vec4(c,1.);}';
  var VSOM = VERT.replace('gl_Position=M*vec4(W,1.);', 'gl_Position=ih.y<.03?vec4(2.,2.,2.,1.):M*vec4(W,1.);'), FSOM = '#version 300 es\nprecision lowp float;in vec3 N,W,C;in float E;void main(){}';

  function malla(k) { /* caja redondeada: cada esquina lleva su arco, el tamaño lo pone la instancia */
    var t = [], v = [], ix = [], e, i, j; for (i = 0; i <= k; i++) { t.push([-1, -PI / 4 + i * PI / 4 / k]); } for (i = 0; i <= k; i++) { t.push([1, i * PI / 4 / k]); }
    for (e = 0; e < 6; e++) {
      var a = e >> 1, sg = e & 1 ? 1 : -1, b = (a + 1) % 3, c = (a + 2) % 3, base = v.length / 6, m = t.length;
      for (i = 0; i < m; i++) { for (j = 0; j < m; j++) { var s = [0, 0, 0], n = [0, 0, 0]; s[a] = sg; s[b] = t[i][0]; s[c] = t[j][0]; n[a] = sg; n[b] = Math.tan(t[i][1]); n[c] = Math.tan(t[j][1]); n = norma(n); v.push(s[0], s[1], s[2], n[0], n[1], n[2]); } }
      for (i = 0; i < m - 1; i++) { for (j = 0; j < m - 1; j++) { var q = base + i * m + j; if (sg > 0) { ix.push(q, q + m, q + m + 1, q, q + m + 1, q + 1); } else { ix.push(q, q + m + 1, q + m, q, q + 1, q + m + 1); } } }
    }
    return [new Float32Array(v), new Uint16Array(ix)];
  }

  window.crearMundo = function (lienzo, op, alListo) {
    op = op || {};
    var gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'default', preserveDrawingBuffer: !!op.foto, failIfMajorPerformanceCaveat: !op.foto });
    if (!gl) { if (alListo) { alListo(null); } return null; }
    var crudo = PALETAS[op.paleta || 'azul'], P = {}, k;
    for (k in crudo) { P[k] = typeof crudo[k] === 'string' ? hex(crudo[k]) : k === 'sombra' ? crudo[k] : crudo[k].map(hex); }
    function programa(v, f) {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p); return p;
    }
    var pr = programa(VERT, FRAG), ps = programa(VSOM, FSOM), par = gl.getExtension('KHR_parallel_shader_compile');
    function espera() { if (par && !(gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR) && gl.getProgramParameter(ps, par.COMPLETION_STATUS_KHR))) { setTimeout(espera, 30); } else { alListo(armar()); } }
    if (alListo) { setTimeout(espera, 30); return; }
    return armar();
    function armar() {
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (op.foto) { console.error(gl.getProgramInfoLog(pr), gl.getShaderInfoLog(gl.getAttachedShaders(pr)[1])); } return null; }
    var u = {}; ['M', 'S', 'sol', 'amb', 'ojo', 'piso', 'noche', 'velo', 'borde', 'tam', 'mapa'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    var uS = gl.getUniformLocation(ps, 'M');

    /* Lo que se mueve va primero: 60 cajas, 3 devueltas, 4 camiones de 7 piezas, 4 documentos y los puntos de las rutas. */
    var RUTA = 18, MOV = N + 3 + 4 * 8 + 4 * 2 + 4 * RUTA, fijo = (op.fijo ? op.fijo(new Lista(), P, azar(77), CASAS, local, tarima) : mundo(P)).d, datos = new Float32Array(MOV * ANCHO + fijo.length); datos.set(fijo, MOV * ANCHO);
    var total = datos.length / ANCHO, g = malla(op.detalle || 1), vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g[0], gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g[1], gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.DYNAMIC_DRAW);
    [[2, 3, 0], [3, 4, 12], [4, 4, 28], [5, 2, 44]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, ANCHO * 4, a[2]); gl.vertexAttribDivisor(a[0], 1); });

    var TS = op.sombra || 2048, tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, TS, TS, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    var R = 24, lv = mira([2 + SOL[0] * 60, SOL[1] * 60, SOL[2] * 60], [2, 0, 0]), S = por([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 50, 0, 0, 0, -60 / 50, 1], lv);

    var w = 0, h = 0, ultima = null;
    function medir(W, H, razon) { w = Math.round(W * razon); h = Math.round(H * razon); if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } }

    function poner(n, p, t, col, luz) { var o = n * ANCHO; datos[o] = p[0]; datos[o + 1] = p[1]; datos[o + 2] = p[2]; datos[o + 3] = t[0] / 2; datos[o + 4] = t[1] / 2; datos[o + 5] = t[2] / 2; datos[o + 6] = Math.min(t[3], t[0] / 2, t[1] / 2, t[2] / 2); datos[o + 7] = col[0]; datos[o + 8] = col[1]; datos[o + 9] = col[2]; datos[o + 10] = luz; datos[o + 11] = p[3] || 0; datos[o + 12] = p[4] || 0; }
    var NADA = [.0001, .0001, .0001, 0];

    /* p: escena 0..6 con decimales. ap: 0..1, la apertura de la portada. */
    function mover(p, ap) {
      var a = Math.min(5, p | 0), v = p - a, i, j, n = 0, t, pos, d = [LADO, LADO, LADO, .045];
      t = p < 1 ? 6 : mezcla(TIEMPOS[a], TIEMPOS[a + 1], v);
      for (i = 0; i < N; i++) {
        if (p < 1) {
          var orden = duenio[i][0] < 0 ? 0 : (duenio[i][1] / 16 + duenio[i][0] * .12);
          var ll = cruza(sitio(i, P_ESTANTE), sitio(i, P_CLIENTE), suave(ap * 1.9 - orden * .72), 6.4);
          pos = v > 0 ? cruza(ll, sitio(i, P_MUELLE), suave(v * 1.5 - i / N * .5), 6) : ll;
        } else { pos = enTiempo(i, t); }
        poner(n++, pos, d, P.lote, 1);
      }
      /* Devolución: tres cajas blancas vuelven a su estante en la escena 5 */
      var dv = corta(p - 4), sale = 1 - corta((p - 5.2) * 3);
      for (i = 0; i < 3; i++) { var z = suave(dv * 1.5 - i * .2); pos = cruza([9.5, .5 + i * .02, 3.4 - i * .9, 0], [1.2 + i * .6, .36, 4.6, 0], z, 2.6); poner(n++, pos, dv > .05 && sale > 0 ? [.52 * sale, .52 * sale, .52 * sale, .05] : NADA, P.blanco, .6); }
      /* Camiones */
      var ft = p < 1 ? 1 : suave((t - 3) / 2);
      for (j = 0; j < 4; j++) {
        var q = camion(j, ft), c = Math.cos(q.g), s = Math.sin(q.g);
        [[0, .6, -.2, 1.16, .16, 2.3, .03, P.blanco], [0, .86, 1.36, 1.1, 1.02, .78, .12, P.casa[1]], [0, 1.02, 1.74, .92, .42, .06, .02, P.vidrio], [.5, .26, 1.3, .18, .5, .5, .09, P.hierro], [-.5, .26, 1.3, .18, .5, .5, .09, P.hierro], [.5, .26, -.8, .18, .5, .5, .09, P.hierro], [-.5, .26, -.8, .18, .5, .5, .09, P.hierro], [0, .42, .4, .8, .2, 2.4, .04, P.hierro]].forEach(function (b) {
          poner(n++, [q.x + b[0] * c + b[2] * s, b[1], q.z - b[0] * s + b[2] * c, q.g], [b[3], b[4], b[5], b[6]], b[7], 0);
        });
        /* El documento que sube de cada camión en la escena de QuickBooks */
        var doc = suave((p - 3.45 - j * .06) * 2.6) * (1 - suave((p - 4.15) * 3)), y = 2.1 + doc * 1.7;
        poner(n++, [q.x, y, q.z, CAM.g, -.5], doc > .02 ? [1.15 * doc, 1.5 * doc, .06, .05] : NADA, P.blanco, 1);
        poner(n++, [q.x + Math.sin(CAM.g) * .05, y + .28 * doc, q.z + Math.cos(CAM.g) * .05, CAM.g, -.5], doc > .02 ? [.74 * doc, .2 * doc, .07, .02] : NADA, P.lote, 1);
      }
      /* Las rutas del retiro: puntos que llevan de la bodega a cada cliente */
      var ruta = p < 1 ? ap * (1 - v * 3) : suave((p - 5.35) * 2.2);
      for (j = 0; j < 4; j++) {
        var m = CLIENTES[j], A = [-6, 3.2, 1.4], B = [m.x + Math.sin(m.g) * 1.7, 1.3, m.z + Math.cos(m.g) * 1.7], alto = 2.6 + Math.hypot(A[0] - B[0], A[2] - B[2]) * .2;
        for (i = 0; i < RUTA; i++) { var f = (i + .5) / RUTA, ver = corta((ruta * 1.25 - f) * 6); poner(n++, [mezcla(A[0], B[0], f), mezcla(A[1], B[1], f) + Math.sin(PI * f) * alto, mezcla(A[2], B[2], f)], ver > .02 ? [.2 * ver, .2 * ver, .2 * ver, .1] : NADA, P.lote, 1); }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.__b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos, 0, MOV * ANCHO);
    }
    gl.__b = gl.getParameter(gl.ARRAY_BUFFER_BINDING);

    var CAM = { g: .7 }, VP = null;
    function dibujar(p, ap, raton, lado) {
      var ancho = op.ancho != null ? op.ancho : w / h > 1;
      var K = op.camaras || CAMARAS[ancho ? 'ancho' : 'alto'], a = Math.min(K.length - 2, p | 0), v = p - a, A = K[a], B = K[a + 1] || A, e = suave(v), m = function (x, y) { return mezcla(x, y, e); };
      var o = [m(A.o[0], B.o[0]), m(A.o[1], B.o[1]), m(A.o[2], B.o[2])], cerca = m(A.d, B.d) * (p < 1 ? 1 - (1 - ap) * .06 * (1 - v) : 1), g = m(A.g, B.g) + raton[0] * .05 - (p < 1 ? (1 - ap) * .12 * (1 - v) : 0), al = m(A.a, B.a) + raton[1] * .03;
      /* En pantallas angostas la cámara se aleja para que entre lo mismo */
      var razon = w / h, f = razon > 1 ? Math.max(1, 1.5 / razon) : Math.max(1, .46 / razon); cerca *= f;
      CAM.g = g;
      var ojo = [o[0] + Math.sin(g) * Math.cos(al) * cerca, o[1] + Math.sin(al) * cerca, o[2] + Math.cos(g) * Math.cos(al) * cerca];
      var z = 1 / Math.tan(.15), n1 = Math.max(1, cerca - 45), n2 = cerca + 90;
      var cx = m(A.c[0], B.c[0]) + (p >= 1 || v ? (lado || 0) * m(a ? 1 : 0, 1) : 0), cy = m(A.c[1], B.c[1]) + (op.alza || 0) * (corta(p) - corta(p - 5) * .5);
      var Pm = [z / razon, 0, 0, 0, 0, z, 0, 0, -2 * cx / razon, -2 * cy, (n2 + n1) / (n1 - n2), -1, 0, 0, 2 * n2 * n1 / (n1 - n2), 0];
      VP = por(Pm, mira(ojo, o)); if (!op.fijo) { mover(p, ap); }
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, TS, TS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(ps); gl.uniformMatrix4fv(uS, false, S); pinta();
      var no = op.noche != null ? op.noche : p >= 5 ? suave((p - 5.1) * 1.3) : 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(P.piso[0], P.piso[1], P.piso[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pr);
      gl.uniformMatrix4fv(u.M, false, VP); gl.uniformMatrix4fv(u.S, false, S); gl.uniform3fv(u.sol, SOL); gl.uniform3fv(u.amb, P.sombra); gl.uniform3fv(u.ojo, ojo); gl.uniform3fv(u.piso, P.piso); gl.uniform1f(u.noche, no); gl.uniform1f(u.velo, op.velo != null ? op.velo : ancho ? 2 - corta(p) : 0); gl.uniform1f(u.borde, 5.5 / 2048); gl.uniform2f(u.tam, w, h); gl.uniform1i(u.mapa, 0);
      pinta();
    }
    var g0 = g[1].length;
    function pinta() { gl.drawElementsInstanced(gl.TRIANGLES, g0, gl.UNSIGNED_SHORT, 0, total); }
    /* Dónde cae en pantalla la entrega de cada cliente (para los rótulos) */
    function rotulo(j) { var m = CLIENTES[j], x = m.x, y = [3.4, 3.2, 6.6, 3.6][j], z = m.z, q = VP, d = q[3] * x + q[7] * y + q[11] * z + q[15]; return [(q[0] * x + q[4] * y + q[8] * z + q[12]) / d * .5 + .5, .5 - (q[1] * x + q[5] * y + q[9] * z + q[13]) / d * .5]; }
    return { op: op, medir: medir, dibujar: dibujar, rotulo: rotulo, gl: gl, cajas: total, triangulos: total * g0 / 3 };
    }
  };
})();
