/* =====================================================================
   WAVE TUTORIALS — SHARED FIGURES  (wv-tut-figs.js)
   Load after unc-tut-core.js and en-tut-figs.js (it reuses the SVG
   primitives of window.ETFig), and before sw-tut.js, shm-tut.js, dop-tut.js.
   Provides: standing-wave patterns on strings and in tubes (animated, with a
   pause button), time graphs, wave snapshots, a spring-mass and a pendulum,
   Doppler scenes and an intensity (inverse-square) diagram.
   Everything is exposed as window.WVFig.
   ===================================================================== */
(function(){
'use strict';
if (window.WVFig) return;
var U = window.UTCore, E = window.ETFig; if (!U || !E) return;
var F = {}, PI = Math.PI;
function n1(v){ return (Math.round(v * 10) / 10).toString(); }
function poly(pts, style, cls){
  return '<polyline' + (cls ? ' class="' + cls + '"' : '') + ' points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="fill:none;' + style + '"/>';
}
F.scene = function(figFn, initFn){ return { fig:figFn, figInit:initFn }; };

/* =====================================================================
   STANDING-WAVE PATTERNS
   o = { kind:'string'|'tube', left:'fixed'|'free'|'closed'|'open', right:..., n,
         lab:'L = 2.40 m', marks:false, aria }
   Displacement pattern: node at a fixed/closed end, antinode at a free/open end.
   ===================================================================== */
function isNode(e){ return e === 'fixed' || e === 'closed'; }
F.modeShape = function(o){
  var same = isNode(o.left) === isNode(o.right), q = same ? o.n * PI : o.n * PI / 2;
  return function(u){ return isNode(o.left) ? Math.sin(q * u) : Math.cos(q * u); };   /* u = x/L in 0..1 */
};
var MX0 = 40, MX1 = 300, MY = 62, MAMP = 26;
function modePts(sh, ph){
  var pts = [], N = 90;
  for (var i = 0; i <= N; i++){ var u = i / N; pts.push([MX0 + u * (MX1 - MX0), MY - MAMP * sh(u) * ph]); }
  return pts;
}
F.modeSVG = function(o){
  var sh = F.modeShape(o), out = '', tube = o.kind === 'tube';
  if (tube){
    out += '<rect x="' + MX0 + '" y="' + (MY - 36) + '" width="' + (MX1 - MX0) + '" height="72" style="fill:var(--ut-info);fill-opacity:.07"/>';
    out += E.ln(MX0, MY - 36, MX1, MY - 36, '', ' style="stroke:var(--ut-text);stroke-width:3"');
    out += E.ln(MX0, MY + 36, MX1, MY + 36, '', ' style="stroke:var(--ut-text);stroke-width:3"');
    if (o.left === 'closed') out += E.ln(MX0, MY - 37.5, MX0, MY + 37.5, '', ' style="stroke:var(--ut-text);stroke-width:5"');
    if (o.right === 'closed') out += E.ln(MX1, MY - 37.5, MX1, MY + 37.5, '', ' style="stroke:var(--ut-text);stroke-width:5"');
  } else {
    [[o.left, MX0, -1], [o.right, MX1, 1]].forEach(function(e){
      if (e[0] === 'fixed') out += '<rect class="utsvwood" x="' + (e[2] < 0 ? e[1] - 14 : e[1]) + '" y="' + (MY - 40) + '" width="14" height="80"/>';
      else { out += '<rect class="utsvmetal" x="' + (e[1] - 2) + '" y="' + (MY - 42) + '" width="4" height="84"/>'; }
    });
  }
  out += poly(modePts(sh, 1), 'stroke:var(--ut-info);stroke-width:1.3;stroke-dasharray:4 3');
  out += poly(modePts(sh, -1), 'stroke:var(--ut-info);stroke-width:1.3;stroke-dasharray:4 3');
  out += poly(modePts(sh, 1), 'stroke:var(--ut-accent);stroke-width:2.4', 'wvlive');
  if (!tube) [[o.left, MX0], [o.right, MX1]].forEach(function(e){
    if (e[0] === 'free') out += '<circle class="wvring" data-u="' + (e[1] === MX0 ? 0 : 1) + '" cx="' + e[1] + '" cy="' + n1(MY - MAMP * sh(e[1] === MX0 ? 0 : 1)) + '" r="5" style="fill:none;stroke:var(--ut-text);stroke-width:2"/>';
  });
  if (o.marks){
    var k, same = isNode(o.left) === isNode(o.right), nq = same ? 2 * o.n : o.n;   /* number of quarter wavelengths */
    for (k = 0; k <= nq; k++){
      var u = k / nq, val = Math.abs(sh(u)), x = MX0 + u * (MX1 - MX0);
      out += E.tx(x, MY + (tube ? 50 : 52), val < 0.5 ? 'N' : 'A', { anchor:'middle', bold:true, fill:val < 0.5 ? '--ut-bad' : '--ut-good' });
    }
  }
  if (o.lab) out += E.dim(MX0, 118, MX1, 118, o.lab, (MX0 + MX1) / 2, 134, { it:false });
  var desc = o.aria || ((tube ? 'A tube' : 'A string') + ', ' + o.left + ' at the left end and ' + o.right + ' at the right end, vibrating in a standing-wave pattern. The dashed lines show the envelope of the motion.');
  return E.svg(340, 140, desc, out)
    + (o.marks ? '<p class="utfigcap">N = node (no motion), A = antinode (largest motion).</p>' : '')
    + '<p class="utfigcap">' + (tube ? 'The curves show how far the <b>air molecules</b> move back and forth along the tube (displacement), not the shape of the air.' : 'The dashed curves are the envelope: the largest displacement of each point of the string.') + '</p>'
    + '<div class="utbtnrow"><button type="button" class="utbtn wvplay" aria-pressed="false">Pause animation</button></div>';
};
F.mode = function(o){
  return F.scene(function(){ return F.modeSVG(o); }, function(el, api){
    var sh = F.modeShape(o), live = el.querySelector('.wvlive'), rings = el.querySelectorAll('.wvring'), btn = el.querySelector('.wvplay');
    if (!live || !btn) return;
    if (api.st.paused === undefined) api.st.paused = !!api.calm;
    var t = api.st.t || 0;
    function draw(){
      var c = Math.cos(t);
      live.setAttribute('points', modePts(sh, c).map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' '));
      for (var i = 0; i < rings.length; i++){ var u = +rings[i].getAttribute('data-u'); rings[i].setAttribute('cy', n1(MY - MAMP * sh(u) * c)); }
    }
    function lab(){ btn.textContent = api.st.paused ? 'Play animation' : 'Pause animation'; btn.setAttribute('aria-pressed', api.st.paused ? 'true' : 'false'); }
    btn.addEventListener('click', function(){ api.st.paused = !api.st.paused; lab(); api.say(api.st.paused ? 'Animation paused.' : 'Animation playing.'); });
    lab(); draw();
    api.every(50, function(){ if (api.st.paused) return; t += 0.16; api.st.t = t; draw(); });
  });
};

/* =====================================================================
   GRAPH OF A FUNCTION OF TIME (or of x)
   o = { fn, x1 (right end of the axis), ymax, xlab, ylab, aLab, tLab:[x0,x1,'T'], aria, curves:[{fn,col,lab}] }
   ===================================================================== */
F.plot = function(o){
  var W = 340, H = o.h || 150, gx = 36, gw = W - gx - 18, gy = H / 2 + 2, gh = H / 2 - 22, out = '';
  function X(x){ return gx + x / o.x1 * gw; } function Y(y){ return gy - y / o.ymax * gh; }
  out += E.ar(gx - 4, gy, gx + gw + 10, gy, '--ut-muted', 1); out += E.tx(gx + gw + 12, gy + 4, o.xlab || 't', { it:true });
  out += E.ar(gx, gy + gh + 10, gx, 6, '--ut-muted', 1); out += E.tx(gx + 5, 13, o.ylab || 'x', { it:true });
  (o.curves || [{ fn:o.fn, col:'--ut-accent' }]).forEach(function(c){
    var pts = [], N = 160;
    for (var i = 0; i <= N; i++){ var x = o.x1 * i / N; pts.push([X(x), Y(c.fn(x))]); }
    out += poly(pts, 'stroke:var(' + (c.col || '--ut-accent') + ');stroke-width:2' + (c.dash ? ';stroke-dasharray:5 3' : ''));
    if (c.lab) out += E.tx(c.lx, c.ly, c.lab, { it:true, fill:c.col });
  });
  if (o.aLab){
    out += E.ln(gx - 3, Y(o.ymax * 0.999), gx + gw, Y(o.ymax * 0.999), 'utsvm'); out += E.ln(gx - 3, Y(-o.ymax * 0.999), gx + gw, Y(-o.ymax * 0.999), 'utsvm');
    out += E.tx(gx - 6, Y(o.ymax) + 4, o.aLab, { it:true, anchor:'end' }); out += E.tx(gx - 6, Y(-o.ymax) + 4, '\u2212' + o.aLab, { it:true, anchor:'end' });
  }
  if (o.tLab){ out += E.dim(X(o.tLab[0]), gy + gh + 8, X(o.tLab[1]), gy + gh + 8, o.tLab[2], (X(o.tLab[0]) + X(o.tLab[1])) / 2, gy + gh + 21, { it:true }); }
  if (o.extra) out += o.extra(X, Y);
  return E.svg(W, H + 10, o.aria || 'Graph.', out);
};

/* wave snapshot y(x) at one instant, with optional direction arrow */
F.snap = function(o){
  var lam = o.lam, A = o.A, x1 = o.x1 || 2.25 * lam;
  return F.plot({ x1:x1, ymax:A * 1.25, xlab:'x', ylab:'y', h:150, aria:o.aria,
    curves:[{ fn:o.fn || function(x){ return A * Math.sin(2 * PI * x / lam); }, col:'--ut-accent' }],
    extra:function(X, Y){
      var s = '', xp = o.peak === undefined ? lam / 4 : o.peak;
      s += E.dim(X(xp), Y(A), X(xp + lam), Y(A), '', 0, 0); s += E.tx((X(xp) + X(xp + lam)) / 2, Y(A) - 5, o.lamLab || '\u03BB', { it:true, anchor:'middle' });
      s += E.dim(X(xp + lam) + 12, Y(0), X(xp + lam) + 12, Y(A), '', 0, 0); s += E.tx(X(xp + lam) + 16, (Y(0) + Y(A)) / 2 + 4, o.aLab || 'A', { it:true });
      if (o.dir){ var xa = X(x1 * 0.80), ya = Y(-A) + 14; s += E.ar(xa, ya, xa + o.dir * 36, ya, '--ut-info', 2); s += E.tx(xa + o.dir * 18, ya + 14, o.dirLab || 'v', { it:true, anchor:'middle' }); }
      if (o.ticks) o.ticks.forEach(function(t){ s += E.ln(X(t[0]), Y(0) - 3, X(t[0]), Y(0) + 3, '', ' style="stroke:var(--ut-muted)"'); s += E.tx(X(t[0]), Y(0) + 14, t[1], { small:true, anchor:'middle' }); });
      return s;
    } });
};

/* =====================================================================
   SPRING-MASS (animated) and PENDULUM
   ===================================================================== */
F.springMass = function(o){
  o = o || {};
  var fig = function(){
    var out = '', fy = 96, cx = 196, Apx = 70;
    out += E.ground(8, fy, 324, 8);
    out += '<rect class="utsvmetal" x="8" y="40" width="10" height="' + (fy - 40) + '"/>';
    out += '<g class="wvsm">' + E.spring(18, 74, cx - 20, 74, 10, 8) + '</g>';
    out += '<g class="wvblk">' + E.box(cx - 20, 54, 40, 42, 'm') + '</g>';
    out += E.ln(cx, 30, cx, 128, 'utsvm'); out += E.ln(cx - Apx, 112, cx - Apx, 128, 'utsvm'); out += E.ln(cx + Apx, 112, cx + Apx, 128, 'utsvm');
    out += E.tx(cx, 140, '0', { anchor:'middle', it:true }); out += E.tx(cx - Apx, 140, '\u2212A', { anchor:'middle', it:true }); out += E.tx(cx + Apx, 140, '+A', { anchor:'middle', it:true });
    out += E.ar(cx - Apx - 20, 124, cx + Apx + 30, 124, '--ut-muted', 1); out += E.tx(cx + Apx + 34, 128, 'x', { it:true });
    return E.svg(340, 148, o.aria || 'A block on a frictionless surface attached to a spring oscillates between x = minus A and x = plus A about the equilibrium position x = 0.', out)
      + '<div class="utbtnrow"><button type="button" class="utbtn wvplay" aria-pressed="false">Pause animation</button></div>';
  };
  var init = function(el, api){
    var g = el.querySelector('.wvblk'), sp = el.querySelector('.wvsm'), btn = el.querySelector('.wvplay'); if (!g || !btn) return;
    if (api.st.paused === undefined) api.st.paused = !!api.calm;
    var t = api.st.t || 0, ph = o.phi || 0;
    function draw(){
      var dx = 70 * Math.cos(t + ph);
      g.setAttribute('transform', 'translate(' + n1(dx) + ' 0)');
      sp.innerHTML = E.spring(18, 74, 196 - 20 + dx, 74, 10, 8);
    }
    function lab(){ btn.textContent = api.st.paused ? 'Play animation' : 'Pause animation'; btn.setAttribute('aria-pressed', api.st.paused ? 'true' : 'false'); }
    btn.addEventListener('click', function(){ api.st.paused = !api.st.paused; lab(); });
    lab(); draw();
    api.every(50, function(){ if (api.st.paused) return; t += 0.09; api.st.t = t; draw(); });
  };
  return F.scene(fig, init);
};

F.pendulum = function(o){
  o = o || {};
  var out = '', px = 120, py = 18, L = 120, tm = 24 * PI / 180;
  out += '<rect class="utsvwood" x="60" y="8" width="120" height="10"/>';
  function bob(t){ return [px + L * Math.sin(t), py + L * Math.cos(t)]; }
  var b0 = bob(-tm), b1 = bob(tm), b2 = bob(0);
  out += E.ln(px, py, b2[0], b2[1], 'utsvm');
  out += E.ln(px, py, b1[0], b1[1]); out += E.ball(b1[0], b1[1], 10);
  out += E.ln(px, py, b0[0], b0[1], 'utsvm'); out += E.ball(b0[0], b0[1], 10, { ghost:true });
  out += '<path d="M' + n1(b0[0]) + ' ' + n1(b0[1]) + ' A' + L + ' ' + L + ' 0 0 0 ' + n1(b1[0]) + ' ' + n1(b1[1]) + '" style="fill:none;stroke:var(--ut-muted);stroke-dasharray:3 4"/>';
  out += '<path d="M' + px + ' ' + (py + 50) + ' A50 50 0 0 0 ' + n1(px + 50 * Math.sin(tm)) + ' ' + n1(py + 50 * Math.cos(tm)) + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.4"/>';
  out += E.tx(px + 14, py + 66, E.v('\u03B8', 'max'), { it:true });
  out += E.tx(px - 34, py + 60, 'L', { it:true });
  out += E.tx(206, 40, '\u03B8(t): angle from vertical', { small:true });
  out += E.tx(206, 56, '\u03C9 = \u221A(g/L): how fast it repeats', { small:true });
  out += E.tx(206, 72, 'd\u03B8/dt: how fast it swings', { small:true });
  return E.svg(340, 160, o.aria || 'A simple pendulum of length L swings between angle plus theta max and minus theta max on either side of the vertical.', out);
};

/* torsional oscillator: a balance wheel twisting back and forth */
F.wheel = function(){
  var out = '', cx = 110, cy = 80, R = 56;
  out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" style="fill:none;stroke:var(--ut-text);stroke-width:5"/>';
  for (var k = 0; k < 3; k++){ var a = k * 2 * PI / 3; out += E.ln(cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a), '', ' style="stroke:var(--ut-text);stroke-width:2"'); }
  out += '<path d="M' + cx + ' ' + cy + ' m-6 0 a6 6 0 1 0 12 0 a10 10 0 1 0 -20 0 a14 14 0 1 0 28 0" style="fill:none;stroke:var(--ut-accent);stroke-width:1.4"/>';
  out += E.rot(cx, cy, R + 14, -2.2, -0.9, '--ut-info'); out += E.rot(cx, cy, R + 14, 0.9, 2.2, '--ut-info');
  out += E.tx(200, 50, 'balance wheel + hairspring', { small:true });
  out += E.tx(200, 68, 'twists back and forth:', { small:true });
  out += E.tx(200, 84, '\u03B8(t) = \u03B8' + '<tspan font-size="8" dy="3">max</tspan><tspan dy="-3"> cos(\u03C9t)</tspan>', { small:true });
  return E.svg(340, 160, 'A watch balance wheel attached to a spiral hairspring twists back and forth about its axle: angular simple harmonic motion.', out);
};

/* =====================================================================
   DOPPLER SCENE
   o = { src:{ x, lab, dir:-1|0|1, vlab, icon }, obs:{ x, lab, dir, vlab }, vs (v_s/v_w for the
         wavefront spacing), wLab:true, aria }
   ===================================================================== */
function person(x, y){
  return '<circle cx="' + x + '" cy="' + (y - 34) + '" r="6" class="utsvobj"/>' + E.ln(x, y - 28, x, y - 12) + E.ln(x, y - 12, x - 6, y) + E.ln(x, y - 12, x + 6, y) + E.ln(x - 8, y - 22, x + 8, y - 22);
}
function srcIcon(x, y, kind){
  if (kind === 'plane') return '<path d="M' + (x - 22) + ' ' + y + ' h40 l6 -4 v8 l-6 -4 M' + (x - 2) + ' ' + y + ' l-8 -12 h6 l12 12 M' + (x - 2) + ' ' + y + ' l-8 12 h6 l12 -12" class="utsvobj" style="stroke-linejoin:round"/>';
  if (kind === 'bird') return '<path d="M' + (x - 14) + ' ' + (y - 4) + ' q7 -8 14 0 q7 -8 14 0" style="fill:none;stroke:var(--ut-text);stroke-width:2"/><circle cx="' + x + '" cy="' + (y - 2) + '" r="3" style="fill:var(--ut-text)"/>';
  if (kind === 'speaker') return '<rect x="' + (x - 10) + '" y="' + (y - 10) + '" width="12" height="20" class="utsvmetal"/><path d="M' + (x + 2) + ' ' + (y - 10) + ' l10 -8 v36 l-10 -8 z" class="utsvobj"/>';
  return '<rect x="' + (x - 20) + '" y="' + (y - 12) + '" width="40" height="18" rx="4" class="utsvobj"/><circle cx="' + (x - 11) + '" cy="' + (y + 7) + '" r="5" class="utsvmetal"/><circle cx="' + (x + 11) + '" cy="' + (y + 7) + '" r="5" class="utsvmetal"/>';
}
F.doppler = function(o){
  var out = '', gy = 150, sy = o.srcY || 104, S = o.src, O = o.obs, vs = o.vs || 0;
  out += E.ground(8, gy, 324, 6);
  out += '<g>';
  for (var k = 5; k >= 1; k--){ var r = 22 * k, c = S.x - (S.dir || 0) * vs * r; out += '<circle cx="' + n1(c) + '" cy="' + sy + '" r="' + r + '" style="fill:none;stroke:var(--ut-info);stroke-opacity:' + (0.25 + 0.1 * (5 - k)) + ';stroke-width:1.2"/>'; }
  out += '</g>';
  out += srcIcon(S.x, sy, S.icon);
  out += E.tx(S.x, sy - 22, S.lab || 'source', { anchor:'middle', small:true });
  if (S.dir) { out += E.ar(S.x - S.dir * 2, sy + 22, S.x + S.dir * 44, sy + 22, '--ut-bad', 2); out += E.tx(S.x + S.dir * 50, sy + 26, S.vlab || E.v('v', 's'), { it:true, anchor:S.dir > 0 ? 'start' : 'end' }); }
  out += person(O.x, gy);
  out += E.tx(O.x, gy - 46, O.lab || 'observer', { anchor:'middle', small:true });
  if (O.dir) { out += E.ar(O.x, gy - 58, O.x + O.dir * 40, gy - 58, '--ut-good', 2); out += E.tx(O.x + O.dir * 46, gy - 54, O.vlab || E.v('v', 'o'), { it:true, anchor:O.dir > 0 ? 'start' : 'end' }); }
  if (o.wLab !== false){
    var d = O.x > S.x ? 1 : -1, x0 = Math.min(S.x, O.x) + 40, x1 = Math.max(S.x, O.x) - 40;
    if (x1 - x0 > 30) { out += E.ar(d > 0 ? x0 : x1, 22, d > 0 ? x1 : x0, 22, '--ut-accent', 2); out += E.tx((x0 + x1) / 2, 16, 'v\u0302w: from source toward observer', { anchor:'middle', small:true }); }
  }
  if (o.note) out += E.note(10, 172, o.note);
  return '<div style="overflow:hidden">' + E.svg(340, 178, o.aria || 'A moving sound source and an observer.', out) + '</div>';
};

/* =====================================================================
   INTENSITY: a point source and two spheres
   ===================================================================== */
F.spheres = function(o){
  o = o || {};
  var out = '', cx = 80, cy = 90, r1 = 40, r2 = 80;
  out += '<circle cx="' + cx + '" cy="' + cy + '" r="5" style="fill:var(--ut-accent)"/>';
  out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1 + '" style="fill:none;stroke:var(--ut-info);stroke-width:1.4"/>';
  out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r2 + '" style="fill:none;stroke:var(--ut-info);stroke-width:1.4;stroke-dasharray:5 3"/>';
  for (var k = 0; k < 8; k++){ var a = k * PI / 4; out += E.ar(cx + 8 * Math.cos(a), cy + 8 * Math.sin(a), cx + 30 * Math.cos(a), cy + 30 * Math.sin(a), '--ut-accent', 1.2); }
  out += E.dim(cx, cy, cx + r1 * 0.707, cy + r1 * 0.707, '', 0, 0); out += E.tx(cx + 8, cy + 34, o.r1 || E.v('r', '1'), { it:true });
  out += E.dim(cx, cy, cx + r2, cy, '', 0, 0); out += E.tx(cx + 42, cy - 5, o.r2 || E.v('r', '2'), { it:true, anchor:'middle' });
  out += '<rect x="' + (cx + r1 - 4) + '" y="' + (cy - 26) + '" width="8" height="8" style="fill:var(--ut-good)"/>';
  out += '<rect x="' + (cx + r2 * 0.94 - 8) + '" y="' + (cy - 36) + '" width="16" height="16" style="fill:var(--ut-good);fill-opacity:.5"/>';
  out += E.tx(178, 40, 'same power P spreads over', { small:true });
  out += E.tx(178, 54, 'a sphere of area 4\u03C0r\u00B2', { small:true });
  out += E.tx(178, 76, 'twice as far: 4\u00D7 the area,', { small:true });
  out += E.tx(178, 90, '\u00BC of the intensity', { small:true });
  out += E.tx(178, 120, o.src || 'point source', { small:true });
  return E.svg(340, 180, 'A point source radiates power P equally in all directions. The same power crosses a small sphere of radius r1 and a larger sphere of radius r2. At twice the distance the area is four times larger and the intensity is one quarter.', out);
};

window.WVFig = F;
})();
