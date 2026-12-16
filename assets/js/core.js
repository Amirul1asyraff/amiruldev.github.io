/* =========================================================================
   The particle core: plain WebGL, no library.
   One point cloud that morphs between seven shapes. site.js drives it by
   writing window.Core.target (morph, ox, oy, scale, alpha, rx) as you scroll.

   Shapes (morph index):
     0 sphere        hero
     1 document      SRS  (rows of text-like lines)
     2 graph         SDD  (four nodes and the links between them)
     3 lattice       RTM  (a 3D grid)
     4 knot          API  (a torus knot, the running system)
     5 field         projects / journey (spread out so text stays readable)
     6 sphere again  contact
   ========================================================================= */
(function () {
  'use strict';

  var canvas = document.getElementById('core');
  if (!canvas) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gl = null;
  try {
    var opts = { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' };
    gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
  } catch (e) { gl = null; }
  if (!gl) { canvas.remove(); return; }

  var wide = window.innerWidth >= 900;
  var N = wide ? 14000 : 6000;
  var TAU = Math.PI * 2;

  /* ---------- seeded random, so the shape is the same on every visit ---------- */
  var seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function gauss() { return (rand() + rand() + rand() - 1.5) / 1.5; }

  /* ---------- shapes ---------- */
  function sphere(out) {
    var g = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var shell = i < N * 0.82;
      var y = 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(1 - y * y);
      var t = g * i;
      var k = shell ? 1 + gauss() * 0.015 : Math.cbrt(rand()) * 0.92;
      out[i * 3] = Math.cos(t) * r * k;
      out[i * 3 + 1] = y * k;
      out[i * 3 + 2] = Math.sin(t) * r * k;
    }
  }

  function documentShape(out) {
    // A page of text: ~22 lines of varying length, a heading block on top.
    var lines = 22, top = 1.05, gap = 2.1 / lines;
    var lens = [];
    for (var l = 0; l < lines; l++) lens.push(l === 0 ? 0.9 : l % 6 === 5 ? 0.35 + rand() * 0.3 : 0.7 + rand() * 0.3);
    var total = lens.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; i < N; i++) {
      var pick = rand() * total, line = 0;
      while (pick > lens[line]) { pick -= lens[line]; line++; }
      if (line >= lines) line = lines - 1;
      var w = 1.5 * lens[line];
      var x = -0.75 + rand() * w;
      var y = top - line * gap + gauss() * (line === 0 ? 0.03 : 0.012);
      out[i * 3] = x;
      out[i * 3 + 1] = y;
      out[i * 3 + 2] = Math.sin(x * 2.2) * 0.12 + gauss() * 0.01;
    }
  }

  function graph(out) {
    var nodes = [[0, 0.95, 0], [-0.9, -0.45, 0.35], [0.9, -0.45, 0.35], [0, -0.35, -0.9]];
    var edges = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]];
    for (var i = 0; i < N; i++) {
      if (rand() < 0.62) {
        var n = nodes[Math.floor(rand() * 4)];
        var th = rand() * TAU, ph = Math.acos(2 * rand() - 1), r = 0.24 * Math.cbrt(rand());
        out[i * 3] = n[0] + Math.sin(ph) * Math.cos(th) * r;
        out[i * 3 + 1] = n[1] + Math.cos(ph) * r;
        out[i * 3 + 2] = n[2] + Math.sin(ph) * Math.sin(th) * r;
      } else {
        var e = edges[Math.floor(rand() * 6)], a = nodes[e[0]], b = nodes[e[1]], t = rand();
        out[i * 3] = a[0] + (b[0] - a[0]) * t + gauss() * 0.012;
        out[i * 3 + 1] = a[1] + (b[1] - a[1]) * t + gauss() * 0.012;
        out[i * 3 + 2] = a[2] + (b[2] - a[2]) * t + gauss() * 0.012;
      }
    }
  }

  function lattice(out) {
    var c = 5, s = 1.5, step = s / (c - 1), h = s / 2;
    for (var i = 0; i < N; i++) {
      var axis = Math.floor(rand() * 3);
      var u = Math.floor(rand() * c) * step - h;
      var v = Math.floor(rand() * c) * step - h;
      var t = rand() * s - h;
      var p = axis === 0 ? [t, u, v] : axis === 1 ? [u, t, v] : [u, v, t];
      out[i * 3] = p[0] + gauss() * 0.008;
      out[i * 3 + 1] = p[1] + gauss() * 0.008;
      out[i * 3 + 2] = p[2] + gauss() * 0.008;
    }
  }

  function knot(out) {
    var P = 2, Q = 3;
    for (var i = 0; i < N; i++) {
      var t = rand() * TAU;
      var r = 0.62 + 0.28 * Math.cos(Q * t);
      var cx = r * Math.cos(P * t), cy = r * Math.sin(P * t), cz = 0.28 * Math.sin(Q * t);
      var a = rand() * TAU, tube = 0.09 * Math.sqrt(rand());
      out[i * 3] = cx + Math.cos(a) * tube;
      out[i * 3 + 1] = cy + Math.sin(a) * tube;
      out[i * 3 + 2] = cz + Math.sin(a + t) * tube;
    }
  }

  function field(out) {
    for (var i = 0; i < N; i++) {
      out[i * 3] = (rand() * 2 - 1) * 4.2;
      out[i * 3 + 1] = (rand() * 2 - 1) * 2.6;
      out[i * 3 + 2] = -rand() * 3.5 + 0.6;
    }
  }

  var shapes = [sphere, documentShape, graph, lattice, knot, field].map(function (fn) {
    var a = new Float32Array(N * 3); fn(a); return a;
  });
  var rnd = new Float32Array(N * 3);
  for (var i = 0; i < rnd.length; i++) rnd[i] = rand();

  /* ---------- shaders ---------- */
  var VS = [
    'precision highp float;',
    'attribute vec3 aP0; attribute vec3 aP1; attribute vec3 aP2; attribute vec3 aP3; attribute vec3 aP4; attribute vec3 aP5;',
    'attribute vec3 aRnd;',
    'uniform float uMorph, uTime, uAspect, uScale, uSize, uAlpha, uRx;',
    'uniform vec2 uOffset, uMouse;',
    'uniform vec3 uHot, uCool;',
    'varying vec3 vColor; varying float vAlpha;',
    'vec3 pick(float i) {',
    '  if (i < 0.5) return aP0; if (i < 1.5) return aP1; if (i < 2.5) return aP2;',
    '  if (i < 3.5) return aP3; if (i < 4.5) return aP4; if (i < 5.5) return aP5; return aP0;',
    '}',
    'mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }',
    'mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }',
    'void main() {',
    '  float i0 = floor(uMorph);',
    '  float f = uMorph - i0;',
    // each particle leaves at its own moment: a wave, not a jump
    '  float fs = smoothstep(0., 1., clamp((f - aRnd.x * 0.4) / 0.6, 0., 1.));',
    '  vec3 p = mix(pick(i0), pick(i0 + 1.), fs);',
    // in-flight particles swirl outward a little
    '  float fly = sin(fs * 3.14159);',
    '  p += (aRnd - 0.5) * fly * 0.9;',
    // breathing
    '  p += (aRnd - 0.5) * 0.03 * sin(uTime * 0.9 + aRnd.y * 6.2831);',
    '  bool isField = (i0 > 4.5 && i0 < 5.5 && fs < 0.5) || (i0 > 3.5 && i0 < 4.5 && fs > 0.5);',
    '  float spin = isField ? 0.25 : 1.0;',
    '  p = rotX(uRx + uMouse.y * 0.25) * rotY(uTime * 0.09 * spin + uMouse.x * 0.35) * p;',
    '  p *= uScale;',
    '  p.z -= 3.2;',
    '  float w = -p.z;',
    '  float fy = 2.4142;', // 1 / tan(22.5deg): 45deg field of view
    '  gl_Position = vec4(p.x * fy / uAspect, p.y * fy, 0., w);',
    '  gl_Position.xy += uOffset * w;',
    '  gl_PointSize = w < 0.2 ? 0. : uSize * (0.5 + aRnd.z * 1.1) / w;',
    '  float hot = step(0.72, aRnd.z);',
    '  vColor = mix(uCool, uHot, hot * 0.9 + fly * 0.4);',
    '  vAlpha = uAlpha * clamp(1.6 - w * 0.28, 0.15, 1.) * (0.35 + aRnd.y * 0.65);',
    '}'
  ].join('\n');

  var FS = [
    'precision mediump float;',
    'varying vec3 vColor; varying float vAlpha;',
    'void main() {',
    '  vec2 c = gl_PointCoord - 0.5;',
    '  float d = length(c);',
    '  float a = smoothstep(0.5, 0.0, d);',
    '  a *= a;',
    '  gl_FragColor = vec4(vColor * a * vAlpha, a * vAlpha);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.warn('core: shader failed, page continues without it', e);
    canvas.remove();
    return;
  }
  gl.useProgram(prog);

  function attr(name, data) {
    var loc = gl.getAttribLocation(prog, name);
    if (loc < 0) return;
    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
  }
  shapes.forEach(function (s, i) { attr('aP' + i, s); });
  attr('aRnd', rnd);

  var U = {};
  ['uMorph', 'uTime', 'uAspect', 'uScale', 'uSize', 'uAlpha', 'uRx', 'uOffset', 'uMouse', 'uHot', 'uCool']
    .forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  gl.uniform3f(U.uHot, 0.30, 0.55, 1.0);    // electric blue, matches --accent
  gl.uniform3f(U.uCool, 0.92, 0.93, 0.95);  // cool white, matches --text
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);             // additive glow
  gl.clearColor(0, 0, 0, 0);

  /* ---------- state ---------- */
  var Core = {
    target: { morph: 0, ox: wide ? 0.5 : 0, oy: wide ? 0 : -0.62, scale: wide ? 0.86 : 0.62, alpha: wide ? 1 : 0.85, rx: 0.25 },
    now: null,
    mouse: { x: 0, y: 0, tx: 0, ty: 0 },
    wide: wide,
    reduced: reduced,
    render: null
  };
  // Sub-pages set their own still pose: <canvas id="core" data-morph="5" data-alpha="0.4">
  ['morph', 'ox', 'oy', 'scale', 'alpha', 'rx'].forEach(function (k) {
    if (canvas.dataset[k] !== undefined) Core.target[k] = parseFloat(canvas.dataset[k]);
  });
  Core.now = Object.assign({}, Core.target);
  window.Core = Core;

  var dpr = 1, size = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(U.uAspect, w / h);
    // point size follows screen height so the cloud reads the same everywhere
    size = (wide ? 7.5 : 6.5) * dpr * Math.max(0.7, h / 900);
    gl.uniform1f(U.uSize, size);
    if (reduced) draw(0);
  }

  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      Core.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      Core.mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  function draw(t) {
    var n = Core.now;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uMorph, n.morph);
    gl.uniform1f(U.uScale, n.scale);
    gl.uniform1f(U.uAlpha, n.alpha);
    gl.uniform1f(U.uRx, n.rx);
    gl.uniform2f(U.uOffset, n.ox, n.oy);
    gl.uniform2f(U.uMouse, Core.mouse.x, Core.mouse.y);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  Core.render = function () { Object.assign(Core.now, Core.target); draw(0); };

  var start = performance.now(), last = start;
  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    var k = 1 - Math.pow(0.0015, dt);       // frame-rate independent easing
    var a = Core.now, b = Core.target;
    for (var key in b) a[key] += (b[key] - a[key]) * k;
    Core.mouse.x += (Core.mouse.tx - Core.mouse.x) * k * 0.6;
    Core.mouse.y += (Core.mouse.ty - Core.mouse.y) * k * 0.6;
    draw((now - start) / 1000);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  if (reduced) draw(0); else requestAnimationFrame(frame);
  requestAnimationFrame(function () { canvas.classList.add('is-ready'); });
})();
