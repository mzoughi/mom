/* =====================================================================
   ENERGY TUTORIALS — SHARED FIGURES  (en-tut-figs.js)
   Load after unc-tut-core.js and before en-tut-t1/2/3.js.
   Provides: SVG drawing primitives, the situation diagrams used by the
   three energy tutorials, and an energy bar chart that is revealed once
   an item has been solved.  Everything is exposed as window.ETFig.
   Colors come from the tutorial theme variables, so light mode, high
   contrast and color-blind safe modes all work.
   ===================================================================== */
(function(){
'use strict';
if (window.ETFig) return;
var U = window.UTCore; if (!U) return;
var F = {};

/* ---------- theme colors for the energy bars (scoped to .utroot) ---------- */
(function(){
  if (document.getElementById('etFigStyle')) return;
  var s = document.createElement('style'); s.id = 'etFigStyle';
  s.textContent =
    '.utroot{--et-k:#8cc8f0;--et-kr:#c9a2f5;--et-ug:#f2b84b;--et-us:#77d6a0;--et-th:#f39a90;--et-e:#dde7ef}' +
    '.utroot.utlm{--et-k:#1f5f99;--et-kr:#6a3fb0;--et-ug:#9a5b00;--et-us:#1f7a46;--et-th:#b3261e;--et-e:#13212c}' +
    '.utroot.uthc{--et-k:#7fdfff;--et-kr:#ff9cff;--et-ug:#ffff00;--et-us:#00ff7f;--et-th:#ff6b6b;--et-e:#ffffff}' +
    '.utroot.utcb{--et-k:#56b4e9;--et-kr:#cc79a7;--et-ug:#e69f00;--et-us:#009e73;--et-th:#d55e00}' +
    '.utroot.utcb.utlm{--et-k:#0072b2;--et-kr:#a6467f;--et-ug:#a86b00;--et-us:#00745a;--et-th:#b04a00}' +
    '.utroot .etbars{margin-top:2px}' +
    '.utroot .etbarnote{font-size:.8em;color:var(--ut-muted);font-style:italic}';
  document.head.appendChild(s);
})();

/* =====================================================================
   PRIMITIVES
   ===================================================================== */
function n1(v){ return (Math.round(v * 10) / 10).toString(); }
F.svg = function(w, h, aria, body){
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + U.esc(aria) + '">' + body + '</svg>';
};
F.ln = function(x1, y1, x2, y2, cls, extra){
  return '<line class="' + (cls || 'utsvl') + '" x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '"' + (extra || '') + '/>';
};
F.tx = function(x, y, s, o){
  o = o || {};
  return '<text class="' + (o.small ? 'utsvts' : 'utsvt') + '" x="' + n1(x) + '" y="' + n1(y) + '"'
    + (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + (o.it ? ' font-style="italic"' : '')
    + (o.size ? ' font-size="' + o.size + '"' : '') + (o.bold ? ' font-weight="700"' : '')
    + (o.fill ? ' style="fill:var(' + o.fill + ')"' : '') + '>' + s + '</text>';
};
/* variable with a subscript, e.g. F.v('v','0') */
F.v = function(sym, sub){ return sym + (sub ? '<tspan font-size="8" dy="3" font-style="normal">' + sub + '</tspan>' : ''); };
/* arrow from (x1,y1) to (x2,y2); col is a CSS variable name */
F.ar = function(x1, y1, x2, y2, col, w){
  col = col || '--ut-bad'; w = w || 2;
  var a = Math.atan2(y2 - y1, x2 - x1), hl = 7 + w, hw = 3 + w, c = Math.cos(a), s = Math.sin(a);
  var bx = x2 - hl * c, by = y2 - hl * s;
  return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(bx) + '" y2="' + n1(by) + '" style="stroke:var(' + col + ');stroke-width:' + w + '"/>'
    + '<polygon points="' + n1(x2) + ',' + n1(y2) + ' ' + n1(bx + hw * s) + ',' + n1(by - hw * c) + ' ' + n1(bx - hw * s) + ',' + n1(by + hw * c) + '" style="fill:var(' + col + ')"/>';
};
/* dimension line with two arrowheads and a label */
F.dim = function(x1, y1, x2, y2, lab, lx, ly, o){
  o = o || {};
  var a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a), hl = 6, hw = 3, out = '';
  out += '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" style="stroke:var(--ut-muted);stroke-width:1"/>';
  out += '<polygon points="' + n1(x2) + ',' + n1(y2) + ' ' + n1(x2 - hl * c + hw * s) + ',' + n1(y2 - hl * s - hw * c) + ' ' + n1(x2 - hl * c - hw * s) + ',' + n1(y2 - hl * s + hw * c) + '" style="fill:var(--ut-muted)"/>';
  out += '<polygon points="' + n1(x1) + ',' + n1(y1) + ' ' + n1(x1 + hl * c + hw * s) + ',' + n1(y1 + hl * s - hw * c) + ' ' + n1(x1 + hl * c - hw * s) + ',' + n1(y1 + hl * s + hw * c) + '" style="fill:var(--ut-muted)"/>';
  if (lab) out += F.tx(lx, ly, lab, { it:o.it !== false, anchor:o.anchor || 'middle' });
  return out;
};
/* zig-zag spring between two points */
F.spring = function(x1, y1, x2, y2, n, amp){
  n = n || 8; amp = amp || 7;
  var L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux;
  var lead = Math.min(8, L * 0.1), pts = [[x1, y1], [x1 + ux * lead, y1 + uy * lead]], seg = (L - 2 * lead) / (2 * n);
  for (var i = 1; i < 2 * n; i++){
    var d = lead + i * seg, sg = (i % 2 ? 1 : -1);
    pts.push([x1 + ux * d + px * amp * sg, y1 + uy * d + py * amp * sg]);
  }
  pts.push([x2 - ux * lead, y2 - uy * lead]); pts.push([x2, y2]);
  return '<polyline points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="fill:none;stroke:var(--ut-text);stroke-width:1.6"/>';
};
F.box = function(x, y, w, h, lab, o){
  o = o || {};
  return '<rect class="utsvobj" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="2"' + (o.ghost ? ' style="fill-opacity:.12;stroke-dasharray:4 3"' : '') + '/>'
    + (lab ? F.tx(x + w / 2, y + h / 2 + 4, lab, { anchor:'middle', it:true }) : '');
};
F.ground = function(x, y, w, h){ return '<rect class="utsvwood" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h || 8) + '"/>'; };
F.ball = function(cx, cy, r, o){
  o = o || {};
  if (o.ring) return '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r) + '" style="fill:none;stroke:var(--ut-info);stroke-width:' + n1(r * 0.35) + (o.ghost ? ';stroke-opacity:.4' : '') + '"/>';
  return '<circle class="utsvobj" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r) + '"' + (o.ghost ? ' style="fill-opacity:.12;stroke-dasharray:4 3"' : '') + '/>';
};
/* curved rotation arrow around (cx,cy) */
F.rot = function(cx, cy, r, a0, a1, col){
  col = col || '--ut-accent';
  var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  var big = Math.abs(a1 - a0) > Math.PI ? 1 : 0, sw = a1 > a0 ? 1 : 0;
  var tdir = a1 > a0 ? 1 : -1, tx = -Math.sin(a1) * tdir, ty = Math.cos(a1) * tdir;
  return '<path d="M' + n1(x0) + ' ' + n1(y0) + ' A' + r + ' ' + r + ' 0 ' + big + ' ' + sw + ' ' + n1(x1) + ' ' + n1(y1) + '" style="fill:none;stroke:var(' + col + ');stroke-width:1.8"/>'
    + '<polygon points="' + n1(x1 + tx * 8) + ',' + n1(y1 + ty * 8) + ' ' + n1(x1 - ty * 4) + ',' + n1(y1 + tx * 4) + ' ' + n1(x1 + ty * 4) + ',' + n1(y1 - tx * 4) + '" style="fill:var(' + col + ')"/>';
};
F.note = function(x, y, s){ return F.tx(x, y, s, { small:true }); };

/* =====================================================================
   ENERGY BAR CHART
   spec = { unit:'J', states:[ { name:'Initial', v:{ K:..., Kr:..., Ug:..., Us:..., Th:... } }, ... ], note:'' }
   ===================================================================== */
var KEYS = [
  ['K',  'K',            '--et-k',  'kinetic energy (translational)'],
  ['Kr', 'K<tspan font-size="8" dy="3">rot</tspan>', '--et-kr', 'rotational kinetic energy'],
  ['U',  'U',            '--et-ug', 'potential energy'],
  ['Ug', 'U<tspan font-size="8" dy="3">g</tspan>', '--et-ug', 'gravitational potential energy'],
  ['Us', 'U<tspan font-size="8" dy="3">s</tspan>', '--et-us', 'spring potential energy'],
  ['Th', '\u0394E<tspan font-size="8" dy="3">th</tspan>', '--et-th', 'thermal energy from friction or drag']
];
function fmtE(x, unit){
  var a = Math.abs(x), s;
  if (a === 0) s = '0';
  else if (a >= 1e5) s = x.toExponential(2).replace('e+', '\u00D710^');
  else if (a >= 100) s = String(Math.round(x));
  else s = String(Number(x.toPrecision(3)));
  return s.replace('-', '\u2212') + (unit ? ' ' + unit : '');
}
F.ebars = function(spec){
  var unit = spec.unit === undefined ? 'J' : spec.unit, S = spec.states, keys = [], i, k;
  KEYS.forEach(function(K){ for (i = 0; i < S.length; i++) if (S[i].v[K[0]] !== undefined) { keys.push(K); break; } });
  var mx = 0, mn = 0;
  S.forEach(function(st){
    var e = 0;
    keys.forEach(function(K){ var v = st.v[K[0]] || 0; mx = Math.max(mx, v); mn = Math.min(mn, v); if (K[0] !== 'Th') e += v; });
    st.E = e; mx = Math.max(mx, e); mn = Math.min(mn, e);
  });
  var W = 340, top = 26, plotH = 104, span = (mx - mn) || 1, sc = plotH / span, y0 = top + mx * sc;
  var nb = keys.length + 1, gw = (W - 20) / S.length, bw = Math.min(26, (gw - 16) / nb - 4), out = '', aria = [];
  out += F.ln(8, y0, W - 8, y0, '', ' style="stroke:var(--ut-muted);stroke-width:1"');
  S.forEach(function(st, si){
    var gx = 10 + si * gw, desc = [];
    out += F.tx(gx + gw / 2, 12, st.name, { anchor:'middle', bold:true });
    var bars = keys.concat([['E', 'E', '--et-e', 'total mechanical energy']]);
    bars.forEach(function(K, bi){
      var val = K[0] === 'E' ? st.E : (st.v[K[0]] || 0), x = gx + 8 + bi * (bw + 4) + (K[0] === 'E' ? 6 : 0);
      var h = Math.abs(val) * sc, y = val >= 0 ? y0 - h : y0;
      if (K[0] === 'E') out += '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(bw) + '" height="' + n1(Math.max(h, .5)) + '" style="fill:none;stroke:var(' + K[2] + ');stroke-width:1.6;stroke-dasharray:3 2"/>';
      else out += '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(bw) + '" height="' + n1(Math.max(h, .5)) + '" style="fill:var(' + K[2] + ')"/>';
      var ly = val >= 0 ? y - 3 : y0 - 3;
      if (Math.abs(val) > span * 0.004) out += F.tx(x + bw / 2, ly, fmtE(val, ''), { small:true, anchor:'middle', size:7.5 });
      out += F.tx(x + bw / 2, top + plotH + 16, K[1], { anchor:'middle', size:10 });
      desc.push(K[3] + ' ' + fmtE(val, unit));
    });
    if (si) out += F.ln(gx, 18, gx, top + plotH + 20, '', ' style="stroke:var(--ut-line);stroke-width:1"');
    aria.push(st.name + ': ' + desc.join(', '));
  });
  out += F.tx(W - 8, top + plotH + 30, 'values in ' + unit + ' \u00B7 dashed bar: E = K + U', { small:true, anchor:'end' });
  return '<p class="utfigcap"><b>Energy bar chart</b></p>'
    + F.svg(W, top + plotH + 34, 'Energy bar chart. ' + aria.join('. ') + '.', out)
    + (spec.note ? '<p class="etbarnote">' + spec.note + '</p>' : '');
};
/* fig + figInit pair: a diagram, plus a bar chart revealed when the item is done */
F.scene = function(svgHTML, bars, extraInit, extraHTML){
  return {
    fig:function(){
      return svgHTML + (extraHTML || '')
        + (bars ? '<div class="etbars">' + '<p class="etbarnote">An energy bar chart for this situation appears here once you solve the item.</p></div>' : '');
    },
    figInit:function(el, api){
      if (bars && api.done){ var b = el.querySelector('.etbars'); if (b) b.innerHTML = F.ebars(bars); }
      if (extraInit) extraInit(el, api);
    }
  };
};

/* =====================================================================
   SITUATION DIAGRAMS
   ===================================================================== */
var D2R = Math.PI / 180;

/* sled pulled by a rope at an angle */
F.sled = function(){
  var o = '';
  o += F.ground(10, 100, 320, 8);
  o += F.box(50, 74, 60, 26, 'm', { ghost:true });
  o += F.box(210, 74, 60, 26, 'm');
  var ax = 270, ay = 82, L = 62, a = 30 * D2R;
  o += F.ar(ax, ay, ax + L * Math.cos(a), ay - L * Math.sin(a), '--ut-bad', 2.2);
  o += F.tx(ax + L * Math.cos(a) + 4, ay - L * Math.sin(a) - 2, '<tspan font-weight="700">F</tspan>', { it:true });
  o += F.ln(ax, ay, ax + 50, ay, 'utsvm');
  o += '<path d="M' + (ax + 30) + ' ' + ay + ' A30 30 0 0 0 ' + n1(ax + 30 * Math.cos(a)) + ' ' + n1(ay - 30 * Math.sin(a)) + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2"/>';
  o += F.tx(ax + 34, ay - 6, '30\u00B0', { small:true });
  o += F.dim(50, 120, 210, 120, 'd = 8.00 m', 130, 134);
  return F.svg(340, 140, 'A sled on level ground is pulled to the right by a rope at 30 degrees above the horizontal. It moves 8.00 metres.', o);
};

/* generic incline.  o = { theta, obj:'block'|'ball'|'ring', at, end, forces:['g','N','f'], dlab, hlab, vdir:'down'|'up', spring:true, thetaLab, note } */
F.incline = function(o){
  var th = o.theta * D2R, yb = 182, x0 = 26, Lx = Math.min(286, 140 / Math.tan(th)), Hh = Lx * Math.tan(th), out = '';
  function P(f){ return [x0 + f * Lx, yb - Hh + f * Hh]; }
  out += '<polygon class="utsvwood" points="' + x0 + ',' + n1(yb - Hh) + ' ' + x0 + ',' + yb + ' ' + n1(x0 + Lx) + ',' + yb + '"/>';
  out += F.ground(8, yb, 324, 6);
  /* angle mark */
  var bx = x0 + Lx;
  out += '<path d="M' + n1(bx - 34) + ' ' + yb + ' A34 34 0 0 1 ' + n1(bx - 34 * Math.cos(th)) + ' ' + n1(yb - 34 * Math.sin(th)) + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2"/>';
  out += F.tx(bx - 44 - 6 * (1 - o.theta / 45), yb - 6, (o.thetaLab !== undefined ? o.thetaLab : (Math.round(o.theta * 10) / 10 + '\u00B0')), { small:true, anchor:'end' });
  function drawObj(f, ghost){
    var p = P(f), r = 13, s = '';
    if (o.obj === 'ball' || o.obj === 'ring'){
      var cx = p[0] + r * Math.sin(th), cy = p[1] - r * Math.cos(th);
      s += F.ball(cx, cy, r, { ring:o.obj === 'ring', ghost:ghost });
      return { s:s, c:[cx, cy] };
    }
    s += '<g transform="translate(' + n1(p[0]) + ' ' + n1(p[1]) + ') rotate(' + o.theta + ')">' + F.box(-15, -24, 30, 24, ghost ? '' : 'm', { ghost:ghost }) + '</g>';
    return { s:s, c:[p[0] + 12 * Math.sin(th), p[1] - 12 * Math.cos(th)] };
  }
  var a = o.at === undefined ? 0.15 : o.at;
  if (o.spring){
    /* stop at the bottom of the slope and a spring pushing the block up the slope */
    var e = P(0.97), s0 = P(0.78);
    out += '<g transform="translate(' + n1(e[0]) + ' ' + n1(e[1]) + ') rotate(' + o.theta + ')"><rect class="utsvmetal" x="0" y="-34" width="6" height="34"/></g>';
    var ps = [s0[0] + 12 * Math.sin(th), s0[1] - 12 * Math.cos(th)], pe = [e[0] + 12 * Math.sin(th), e[1] - 12 * Math.cos(th)];
    out += F.spring(ps[0], ps[1], pe[0], pe[1], 6, 6);
    a = 0.7;
  }
  if (o.end !== undefined) out += drawObj(o.end, true).s;
  var ob = drawObj(a, false); out += ob.s;
  var c = ob.c, L = 38;
  (o.forces || []).forEach(function(k){
    if (k === 'g'){ out += F.ar(c[0], c[1], c[0], c[1] + L + 6, '--ut-bad'); out += F.tx(c[0] + 4, c[1] + L + 4, F.v('F', 'g'), { it:true }); }
    if (k === 'N'){ var nx = c[0] + L * Math.sin(th), ny = c[1] - L * Math.cos(th); out += F.ar(c[0], c[1], nx, ny, '--ut-bad'); out += F.tx(nx + 4, ny, F.v('F', 'N'), { it:true }); }
    if (k === 'f'){ var dir = o.vdir === 'up' ? 1 : -1, fx = c[0] + dir * L * Math.cos(th), fy = c[1] + dir * L * Math.sin(th); out += F.ar(c[0], c[1], fx, fy, '--ut-bad'); out += F.tx(fx - 4, fy - 6, F.v('F', 'f'), { it:true, anchor:'end' }); }
  });
  if (o.vdir){
    var p2 = P(a + (o.vdir === 'up' ? -0.12 : 0.12)), off = 30, vx0 = c[0] + off * Math.sin(th), vy0 = c[1] - off * Math.cos(th);
    var d = o.vdir === 'up' ? -1 : 1;
    out += F.ar(vx0, vy0, vx0 + d * 40 * Math.cos(th), vy0 + d * 40 * Math.sin(th), '--ut-info', 2);
    out += F.tx(vx0 + d * 40 * Math.cos(th) + 4, vy0 + d * 40 * Math.sin(th) - 4, o.vlab || 'v', { it:true });
  }
  if (o.dlab){
    var f0 = o.d0 === undefined ? a : o.d0, f1 = o.d1 === undefined ? (o.end === undefined ? 0.9 : o.end) : o.d1;
    var q0 = P(f0), q1 = P(f1), nx2 = Math.sin(th), ny2 = -Math.cos(th), off2 = 44;
    out += F.dim(q0[0] + nx2 * off2, q0[1] + ny2 * off2, q1[0] + nx2 * off2, q1[1] + ny2 * off2, '', 0, 0);
    out += F.tx((q0[0] + q1[0]) / 2 + nx2 * (off2 + 12), (q0[1] + q1[1]) / 2 + ny2 * (off2 + 12), o.dlab, { it:true, anchor:'middle' });
  }
  if (o.hlab){
    var t0 = P(o.h0 === undefined ? 0 : o.h0), t1 = P(o.h1 === undefined ? 1 : o.h1), hx = x0 - 12;
    out += F.ln(hx - 2, t0[1], t0[0], t0[1], 'utsvm');
    out += F.dim(hx, t0[1], hx, t1[1], '', 0, 0);
    out += F.tx(hx - 3, (t0[1] + t1[1]) / 2 + 4, o.hlab, { it:true, anchor:'end' });
  }
  if (o.note) out += F.note(200, 14, o.note);
  return F.svg(340, 194, o.aria || ('Incline at ' + o.theta + ' degrees.'), out);
};

/* force and displacement vectors on a grid */
F.vecWork = function(){
  var o = '', ox = 110, oy = 64, s = 17;
  for (var i = -1; i <= 6; i++) o += F.ln(ox + i * s, 10, ox + i * s, 160, '', ' style="stroke:var(--ut-line);stroke-width:.6"');
  for (var j = -3; j <= 5; j++) o += F.ln(ox - 20, oy + j * s, ox + 6 * s, oy + j * s, '', ' style="stroke:var(--ut-line);stroke-width:.6"');
  o += F.ar(ox - 24, oy, ox + 6 * s + 8, oy, '--ut-muted', 1); o += F.tx(ox + 6 * s + 12, oy + 4, 'x', { it:true });
  o += F.ar(ox, 160, ox, 6, '--ut-muted', 1); o += F.tx(ox + 5, 12, 'y', { it:true });
  o += F.ar(ox, oy, ox + 2.5 * s, oy + 5 * s, '--ut-info', 2.2);
  o += F.tx(ox + 2.5 * s + 6, oy + 5 * s, '<tspan font-weight="700">r</tspan> (m)', { it:true });
  o += F.ar(ox, oy, ox + 4 * s * 0.75, oy - 3 * s * 0.75, '--ut-bad', 2.2);
  o += F.tx(ox + 3 * s + 4, oy - 2.25 * s - 2, '<tspan font-weight="700">F</tspan> (N)', { it:true });
  o += '<circle cx="' + ox + '" cy="' + oy + '" r="3" style="fill:var(--ut-text)"/>';
  o += F.note(214, 150, 'grid: 1 m (for r)');
  return F.svg(340, 166, 'Axes with the displacement vector r pointing down and to the right, 2.50 m in x and minus 5.00 m in y, and the force vector F pointing up and to the right, 4.00 N in x and 3.00 N in y.', o);
};

/* braking car */
F.car = function(){
  var o = '';
  o += F.ground(10, 112, 320, 8);
  o += '<path d="M40 104 h96 v-18 l-18 -16 h-46 l-18 16 h-14 z" class="utsvobj"/>';
  o += '<circle cx="64" cy="106" r="9" class="utsvmetal"/><circle cx="118" cy="106" r="9" class="utsvmetal"/>';
  o += F.ar(140, 60, 196, 60, '--ut-info'); o += F.tx(200, 64, F.v('v', 'i') + ' = 20.0 m/s', { it:true });
  o += F.ar(88, 124, 40, 124, '--ut-bad'); o += F.tx(30, 138, 'braking force (road on tires)', { small:true });
  o += '<path d="M230 104 h96 v-18 l-18 -16 h-46 l-18 16 h-14 z" class="utsvobj" style="fill-opacity:.12;stroke-dasharray:4 3"/>';
  o += F.tx(280, 60, F.v('v', 'f') + ' = 0', { it:true, anchor:'middle' });
  o += F.dim(136, 22, 326, 22, 'stopping distance', 230, 16, { it:false });
  return F.svg(340, 144, 'A car moving right at 20.0 metres per second brakes to a stop. The braking force on the car points backwards.', o);
};

/* ball tossed at an angle from a height */
F.toss = function(o){
  o = o || {};
  var v = o.v, a = o.a * D2R, y0 = o.y0, g = 9.8, vx = v * Math.cos(a), vy = v * Math.sin(a);
  var tt = (vy + Math.sqrt(vy * vy + 2 * g * y0)) / g, R = vx * tt, ym = y0 + vy * vy / (2 * g);
  var gx = 30, gy = 170, sx = 290 / R, sy = 140 / ym, out = '', pts = [];
  for (var i = 0; i <= 40; i++){ var t = tt * i / 40; pts.push(n1(gx + vx * t * sx) + ',' + n1(gy - (y0 + vy * t - 0.5 * g * t * t) * sy)); }
  out += F.ground(8, gy, 324, 8);
  out += '<polyline points="' + pts.join(' ') + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2;stroke-dasharray:5 4"/>';
  var bx = gx, by = gy - y0 * sy;
  out += F.ball(bx, by, 6);
  out += F.ar(bx, by, bx + 34 * Math.cos(Math.atan2(vy * sy, vx * sx)), by - 34 * Math.sin(Math.atan2(vy * sy, vx * sx)), '--ut-info');
  out += F.tx(bx + 8, by - 30, F.v('v', 'i'), { it:true });
  var tx = gx + vx * (vy / g) * sx, ty = gy - ym * sy;
  out += F.ball(tx, ty, 6, { ghost:true });
  out += F.ar(tx + 8, ty, tx + 42, ty, '--ut-info'); out += F.tx(tx + 46, ty + 4, F.v('v', 'top') + ' = ?', { it:true });
  out += F.dim(tx, gy, tx, ty + 8, F.v('y', 'max'), tx + 6, (gy + ty) / 2, { anchor:'start' });
  out += F.dim(14, gy, 14, by, '', 0, 0); out += F.tx(18, (gy + by) / 2 + 4, F.v('y', 'i'), { it:true });
  return F.svg(340, 184, o.aria || 'A ball tossed at an angle from a height above the ground follows a parabola.', out);
};

/* book moved from shelf to table, movable reference level (interactive) */
F.refScene = function(){
  var o = '', fy = 178, s = 66;
  function Y(h){ return fy - h * s; }
  o += F.ground(8, fy, 200, 6);
  o += '<rect class="utsvwood" x="20" y="' + n1(Y(2.2)) + '" width="70" height="6"/>';
  o += F.tx(24, Y(2.2) + 18, 'shelf, 2.20 m', { small:true });
  o += '<rect class="utsvwood" x="120" y="' + n1(Y(0.8)) + '" width="80" height="6"/><rect class="utsvwood" x="128" y="' + n1(Y(0.8) + 6) + '" width="6" height="' + n1(fy - Y(0.8) - 6) + '"/><rect class="utsvwood" x="186" y="' + n1(Y(0.8) + 6) + '" width="6" height="' + n1(fy - Y(0.8) - 6) + '"/>';
  o += F.tx(116, Y(0.8) + 4, 'table, 0.80 m', { small:true, anchor:'end' });
  o += F.box(40, Y(2.2) - 14, 34, 14, '');
  o += F.box(142, Y(0.8) - 14, 34, 14, '', { ghost:true });
  o += '<path d="M78 ' + n1(Y(2.2) - 8) + ' Q140 ' + n1(Y(2.2) - 20) + ' 156 ' + n1(Y(0.8) - 20) + '" style="fill:none;stroke:var(--ut-info);stroke-width:1.4;stroke-dasharray:4 3"/>';
  o += '<g class="etref"><line x1="8" x2="214" y1="0" y2="0" style="stroke:var(--ut-accent);stroke-width:1.6;stroke-dasharray:7 4"/><text class="utsvt" x="10" y="-4" style="fill:var(--ut-accent)">U = 0</text></g>';
  /* U bars */
  o += F.tx(279, 12, 'U from dashed line; red = \u0394U', { small:true, anchor:'middle' });
  o += F.ln(226, 100, 332, 100, '', ' style="stroke:var(--ut-muted);stroke-width:1"');
  o += '<rect class="etUi" x="240" width="30" style="fill:var(--et-ug)"/><rect class="etUf" x="290" width="30" style="fill:var(--et-ug);fill-opacity:.55"/>';
  o += F.tx(255, 194, F.v('U', 'i'), { it:true, anchor:'middle' }); o += F.tx(305, 194, F.v('U', 'f'), { it:true, anchor:'middle' });
  o += '<line class="etdU" x1="280" x2="280" style="stroke:var(--ut-bad);stroke-width:2"/>';
    return F.svg(340, 200, 'A book is moved from a shelf 2.20 m high to a table 0.80 m high. A dashed line marks the zero of gravitational potential energy and can be moved with the slider. Bars on the right show the initial and final potential energy relative to that line; the red segment shows the change, which stays the same.', o);
};
F.refInit = function(el, api){
  var sl = el.querySelector('input[type=range]'), out = el.querySelector('output'), svg = el.querySelector('svg');
  if (!sl || !svg) return;
  var fy = 178, s = 66, mg = 1.5 * 9.8, sc = 80 / 33;
  sl.value = api.st.ref !== undefined ? api.st.ref : 0;
  function draw(){
    var r = +sl.value; api.st.ref = r;
    var g = svg.querySelector('.etref'); g.setAttribute('transform', 'translate(0 ' + (fy - r * s).toFixed(1) + ')');
    var Ui = mg * (2.2 - r), Uf = mg * (0.8 - r);
    function setBar(cls, U){ var b = svg.querySelector('.' + cls), h = Math.abs(U) * sc; b.setAttribute('y', (U >= 0 ? 100 - h : 100).toFixed(1)); b.setAttribute('height', Math.max(h, .5).toFixed(1)); }
    setBar('etUi', Ui); setBar('etUf', Uf);
    var d = svg.querySelector('.etdU'); d.setAttribute('y1', (100 - Ui * sc).toFixed(1)); d.setAttribute('y2', (100 - Uf * sc).toFixed(1));
    var t = r.toFixed(2) + ' m above the floor'; out.textContent = t; sl.setAttribute('aria-valuetext', t);
  }
  draw();
  sl.addEventListener('input', draw);
  sl.addEventListener('change', function(){
    var r = +sl.value, Ui = mg * (2.2 - r), Uf = mg * (0.8 - r);
    api.say('Reference level at ' + r.toFixed(2) + ' m. The initial potential energy is ' + (Ui >= 0 ? 'positive' : 'negative') + ', the final potential energy is ' + (Uf >= 0 ? 'positive' : (Uf === 0 ? 'zero' : 'negative')) + '. The red change bar has the same length as before.');
  });
};
F.slider = function(label, min, max, step, val, unit){
  return '<div class="utfigctl"><label>' + label + ' <output>' + val + ' ' + unit + '</output></label>'
    + '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + U.esc(label) + '"></div>';
};

/* two ramps of different heights */
F.twoRamps = function(){
  var o = '', yb = 160;
  o += F.ground(8, yb, 324, 6);
  o += '<polygon class="utsvwood" points="20,' + (yb - 30) + ' 20,' + yb + ' 130,' + yb + '"/>';
  o += '<polygon class="utsvwood" points="170,' + (yb - 120) + ' 170,' + yb + ' 320,' + yb + '"/>';
  o += F.box(22, yb - 44, 18, 14, '');
  o += F.box(172, yb - 134, 18, 14, '');
  o += F.dim(12, yb, 12, yb - 30, '', 0, 0); o += F.tx(8, yb - 34, F.v('h', '1'), { it:true });
  o += F.dim(162, yb, 162, yb - 120, '', 0, 0); o += F.tx(158, yb - 62, F.v('h', '2') + ' = ?', { it:true, anchor:'end' });
  o += F.ar(116, yb - 10, 146, yb - 10, '--ut-info'); o += F.tx(150, yb - 6, 'v', { it:true });
  o += F.ar(306, yb - 10, 334, yb - 10, '--ut-info'); o += F.tx(300, yb - 20, '2v', { it:true });
  return F.svg(340, 172, 'Two frictionless ramps. A block starting from rest at height h1 reaches speed v at the bottom. How high must the second ramp be for speed 2v?', o);
};

/* ball tossed straight up */
F.vtoss = function(){
  var o = '', gy = 176, s = 28;
  function Y(h){ return gy - h * s; }
  o += F.ground(8, gy, 324, 6);
  o += F.ball(120, Y(1.2), 7);
  o += F.ar(120, Y(1.2) - 9, 120, Y(1.2) - 46, '--ut-info'); o += F.tx(126, Y(1.2) - 30, F.v('v', '1') + ' = 9.00 m/s', { it:true });
  o += F.ball(190, Y(3.0), 7, { ghost:true }); o += F.tx(200, Y(3.0) + 4, F.v('y', '2') + ' = 3.00 m', { it:true });
  o += F.ball(160, Y(5.333), 7, { ghost:true }); o += F.tx(172, Y(5.333) + 4, 'top: v = 0', { it:false });
  o += F.ln(100, Y(5.333), 230, Y(5.333), 'utsvm');
  o += F.dim(40, gy, 40, Y(1.2), '', 0, 0); o += F.tx(46, Y(0.6) + 4, F.v('y', '1') + ' = 1.20 m', { it:true });
  o += F.dim(70, gy, 70, Y(5.333), '', 0, 0); o += F.tx(76, Y(3.6), F.v('y', 'max'), { it:true });
  return F.svg(340, 188, 'A ball is thrown straight up at 9.00 m/s from 1.20 m above the ground. Marked: the height 3.00 m and the top of the flight.', o);
};

/* pendulum */
F.pendulum = function(o){
  o = o || {};
  var px = 150, py = 20, L = 150, tm = (o.tmax || 40) * D2R, t2 = (o.t2 === undefined ? 20 : o.t2) * D2R, out = '';
  out += '<rect class="utsvwood" x="70" y="10" width="160" height="10"/>';
  function bob(t){ return [px - L * Math.sin(t), py + L * Math.cos(t)]; }
  var b0 = bob(tm), b1 = bob(0), b2 = bob(-t2);
  out += F.ln(px, py, b1[0], b1[1], 'utsvm');
  out += F.ln(px, py, b0[0], b0[1]); out += F.ball(b0[0], b0[1], 11);
  out += F.ball(b1[0], b1[1], 11, { ghost:true });
  if (o.t2 !== 0){ out += F.ln(px, py, b2[0], b2[1], 'utsvm'); out += F.ball(b2[0], b2[1], 11, { ghost:true }); }
  out += '<path d="M' + n1(b0[0]) + ' ' + n1(b0[1]) + ' A' + L + ' ' + L + ' 0 0 0 ' + n1(bob(-tm)[0]) + ' ' + n1(bob(-tm)[1]) + '" style="fill:none;stroke:var(--ut-muted);stroke-dasharray:3 4"/>';
  out += '<path d="M' + px + ' ' + (py + 40) + ' A40 40 0 0 1 ' + n1(px - 40 * Math.sin(tm)) + ' ' + n1(py + 40 * Math.cos(tm)) + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2"/>';
  out += F.tx(px - 22, py + 74, F.v('\u03B8', 'max'), { it:true, anchor:'middle' });
  if (o.t2 !== 0){ out += F.tx(px + 14, py + 62, '\u03B8', { it:true }); }
  out += F.tx(b0[0] + 0.3 * (px - b0[0]) - 8, b0[1] + 0.3 * (py - b0[1]), 'L', { it:true, anchor:'end' });
  out += F.ln(b0[0], b0[1], 280, b0[1], 'utsvm'); out += F.ln(b1[0], b1[1] + 11, 280, b1[1] + 11, 'utsvm');
  out += F.dim(272, b0[1], 272, b1[1], '', 0, 0); out += F.tx(278, (b0[1] + b1[1]) / 2 + 4, 'h', { it:true });
  out += F.dim(300, py, 300, b0[1], '', 0, 0); out += F.tx(304, (py + b0[1]) / 2, 'L cos \u03B8', { it:true });
  out += F.tx(306, (py + b0[1]) / 2 + 12, 'max', { small:true });
  return F.svg(340, 196, 'A pendulum of length L released from angle theta max. The bob rises a height h above its lowest point. A second dashed position marks a smaller angle theta on the other side.', out);
};

/* projectile from a cliff (P to Q) */
F.cliff = function(){
  var o = '', gy = 186, py = 70, s = (gy - py) / 45, sx = 1.05;
  o += F.ground(8, gy, 324, 6);
  o += '<rect class="utsvwood" x="8" y="' + py + '" width="40" height="' + (gy - py) + '"/>';
  var vx = 25, vy = Math.sqrt(2 * 9.8 * 15), pts = [], tt = (vy + Math.sqrt(vy * vy + 2 * 9.8 * 45)) / 9.8;
  for (var i = 0; i <= 40; i++){ var t = tt * i / 40; pts.push(n1(48 + vx * t * sx * 2.1) + ',' + n1(py - (vy * t - 4.9 * t * t) * s)); }
  o += '<polyline points="' + pts.join(' ') + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2;stroke-dasharray:5 4"/>';
  o += F.ball(48, py, 6); o += F.tx(36, py - 8, 'P', { it:true, anchor:'end' });
  o += F.ar(48, py, 48 + 30, py - 30 * vy / vx * (s / (sx * 2.1)), '--ut-info'); o += F.tx(80, py - 26, F.v('v', '0'), { it:true });
  var tq = tt, qx = 48 + vx * tq * sx * 2.1;
  o += F.tx(qx, gy - 6, 'Q', { it:true, anchor:'end' });
  var tx = 48 + vx * (vy / 9.8) * sx * 2.1, ty = py - 15 * s;
  o += F.ln(48, ty, tx + 20, ty, 'utsvm');
  o += F.dim(tx, py, tx, ty, '15.0 m', tx + 6, (py + ty) / 2 + 4, { anchor:'start', it:false });
  o += F.ln(48, py, 120, py, 'utsvm');
  o += F.dim(60, py, 60, gy, '45.0 m', 66, (py + gy) / 2, { anchor:'start', it:false });
  o += F.note(214, 20, 'not to scale');
  return F.svg(340, 198, 'A ball is launched from point P at the edge of a cliff 45.0 m high. It rises 15.0 m above P and then lands at point Q on the ground below.', o);
};

/* water slide */
F.slide = function(){
  var o = '', bot = 176, top = 30, ex = 236, eh = (bot - top) / 5, ey = bot - eh, a = 35 * D2R;
  o += '<path d="M14 ' + top + ' H52 C130 ' + top + ' 112 ' + bot + ' 184 ' + bot + ' C200 ' + bot + ' ' + n1(ex - 16 * Math.cos(a)) + ' ' + n1(ey + 16 * Math.sin(a)) + ' ' + ex + ' ' + n1(ey) + '" style="fill:none;stroke:var(--ut-info);stroke-width:5;stroke-linecap:round"/>';
  var v = 60, pts = [];
  for (var i = 0; i <= 30; i++){ var t = i / 30 * 1.3; pts.push(n1(ex + v * Math.cos(a) * t) + ',' + n1(ey - (v * Math.sin(a) * t - 40 * t * t))); }
  o += '<polyline points="' + pts.join(' ') + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2;stroke-dasharray:5 4"/>';
  o += F.ln(8, top, 336, top, 'utsvm'); o += F.ln(170, bot, 336, bot, 'utsvm'); o += F.ln(200, ey, 336, ey, 'utsvm');
  var ytop = ey - (v * Math.sin(a)) * (v * Math.sin(a)) / (4 * 40);
  o += F.ln(260, ytop, 336, ytop, 'utsvm');
  o += F.dim(8, bot, 8, top, 'h', 14, (top + bot) / 2, { anchor:'start' });
  o += F.dim(330, bot, 330, ey, '', 0, 0); o += F.tx(326, ey + 12, 'h/5', { it:true, anchor:'end' });
  o += F.ln(ex, ey, ex + 34, ey, 'utsvm');
  o += '<path d="M' + (ex + 26) + ' ' + n1(ey) + ' A26 26 0 0 0 ' + n1(ex + 26 * Math.cos(a)) + ' ' + n1(ey - 26 * Math.sin(a)) + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2"/>';
  o += F.tx(ex + 36, ey - 2, '\u03B8', { it:true });
  o += F.tx(184, bot + 14, 'lowest point (U = 0)', { small:true, anchor:'middle' });
  o += F.note(220, 14, 'not to scale');
  return F.svg(340, 196, 'A curved frictionless water slide starts at height h, dips to its lowest point, and launches the rider at angle theta from a height h/5 above the lowest point. A dashed path shows the flight after launch.', o);
};

/* horizontal spring and block.  o = { rough, comp } */
F.hspring = function(o){
  o = o || {};
  var out = '', fy = 120, wall = 318;
  out += F.ground(8, fy, 324, 8);
  if (o.rough) out += '<rect x="8" y="' + (fy - 3) + '" width="300" height="3" style="fill:var(--ut-bad);fill-opacity:.45"/>';
  out += '<rect class="utsvmetal" x="' + wall + '" y="60" width="10" height="' + (fy - 60) + '"/>';
  out += F.spring(180, 100, wall, 100, 9, 9);
  out += '<rect class="utsvmetal" x="176" y="84" width="5" height="32"/>';
  out += F.box(90, 80, 54, 40, 'M');
  out += F.ar(100, 70, 140, 70, '--ut-info'); out += F.tx(104, 64, o.vlab || F.v('v', '0'), { it:true });
  out += F.ln(180, 48, 180, 140, 'utsvm'); out += F.tx(184, 52, 'natural length', { small:true });
  out += F.ln(240, 60, 240, 140, 'utsvm'); out += F.dim(180, 136, 240, 136, 'd', 210, 150);
  if (o.rough) out += F.tx(20, fy + 22, 'rough floor: \u03BC' + '<tspan font-size="8" dy="3">k</tspan>', { small:true });
  return F.svg(340, 156, o.aria || 'A block slides toward a horizontal spring attached to a wall. The spring compresses a distance d past its natural length before the block stops.', out);
};

/* two springs and a rough patch */
F.twoSprings = function(){
  var o = '', fy = 112;
  o += F.ground(8, fy, 324, 8);
  o += '<rect class="utsvmetal" x="8" y="56" width="10" height="56"/><rect class="utsvmetal" x="322" y="56" width="10" height="56"/>';
  o += F.spring(18, 92, 60, 92, 9, 9); o += '<rect class="utsvmetal" x="58" y="76" width="5" height="32"/>';
  o += F.box(63, 76, 36, 36, 'm');
  o += F.spring(276, 92, 322, 92, 7, 9); o += '<rect class="utsvmetal" x="272" y="76" width="5" height="32"/>';
  o += '<rect x="130" y="' + (fy - 3) + '" width="100" height="3" style="fill:var(--ut-bad);fill-opacity:.6"/>';
  o += F.ln(130, 60, 130, 132, 'utsvm'); o += F.ln(230, 60, 230, 132, 'utsvm');
  o += F.tx(130, 144, 'A', { it:true, anchor:'middle' }); o += F.tx(230, 144, 'B', { it:true, anchor:'middle' });
  o += F.tx(180, 104, '\u03BC<tspan font-size="8" dy="3">k</tspan>', { anchor:'middle', it:true });
  o += F.ln(85, 50, 85, 76, 'utsvm'); o += F.dim(63, 46, 85, 46, '', 0, 0); o += F.tx(74, 40, F.v('d', '1'), { it:true, anchor:'middle' });
  o += F.dim(130, 128, 230, 128, '', 0, 0); o += F.tx(180, 124, 'AB', { anchor:'middle' });
  o += F.tx(20, 30, 'frictionless everywhere except between A and B', { small:true });
  return F.svg(340, 152, 'A level track with a spring at each end. A block is pressed against the left spring, compressing it by d1. The track is frictionless except for a rough section from A to B.', o);
};

/* block dropped on a vertical spring */
F.vspring = function(){
  var o = '', base = 182, plate = 120, cx = 120;
  o += F.ground(8, base, 324, 6);
  o += F.spring(cx, base, cx, plate + 4, 8, 12);
  o += '<rect class="utsvmetal" x="' + (cx - 28) + '" y="' + plate + '" width="56" height="5"/>';
  o += F.box(cx - 18, 30, 36, 28, 'm');
  o += F.ar(cx, 64, cx, 100, '--ut-info'); o += F.tx(cx + 6, 88, 'released from rest', { small:true });
  o += F.ln(cx + 30, 58, 230, 58, 'utsvm'); o += F.ln(cx + 30, plate, 230, plate, 'utsvm'); o += F.ln(cx + 30, plate + 38, 230, plate + 38, 'utsvm');
  o += F.dim(220, 58, 220, plate, 'h', 228, 92, { anchor:'start' });
  o += F.dim(220, plate, 220, plate + 38, 'd = ?', 228, plate + 24, { anchor:'start' });
  o += F.tx(240, plate + 50, 'lowest point', { small:true });
  return F.svg(340, 194, 'A block is released from rest a height h above the top of a vertical spring. It lands on the spring and compresses it a distance d before momentarily stopping.', o);
};

/* jumping toy */
F.toy = function(){
  var o = '', base = 182, cx = 110;
  o += F.ground(8, base, 324, 6);
  o += F.spring(cx, base, cx, 160, 7, 10);
  o += '<rect class="utsvmetal" x="' + (cx - 22) + '" y="156" width="44" height="4"/>';
  o += F.box(cx - 15, 132, 30, 24, 'm');
  o += F.box(220, 22, 30, 24, 'm', { ghost:true }); o += F.tx(256, 38, 'top: v = 0', { small:true });
  o += F.ln(cx + 20, 156, 210, 156, 'utsvm'); o += F.ln(200, 46, 270, 46, 'utsvm');
  o += F.dim(200, 156, 200, 46, 'h', 194, 104, { anchor:'end' });
  o += F.dim(30, base - 2, 30, 160, '', 0, 0); o += F.tx(36, 176, 'd (compressed)', { small:true });
  o += F.tx(140, 150, 'U = 0 here', { small:true });
  return F.svg(340, 194, 'A small toy sits on a compressed spring on the floor. When released it jumps straight up to a height h above its starting position.', o);
};

/* parachutist */
F.para = function(){
  var o = '', gy = 182;
  o += F.ground(8, gy, 324, 6);
  o += '<path d="M120 52 A40 26 0 0 1 200 52 Z" class="utsvobj"/>';
  o += F.ln(122, 52, 156, 92); o += F.ln(198, 52, 164, 92); o += F.ln(160, 52, 160, 92);
  o += '<circle cx="160" cy="96" r="5" class="utsvobj"/><line class="utsvl" x1="160" y1="101" x2="160" y2="118"/>';
  o += F.ar(178, 96, 178, 128, '--ut-info'); o += F.tx(184, 118, 'v', { it:true });
  o += F.ar(150, 120, 150, 150, '--ut-bad'); o += F.tx(144, 150, F.v('F', 'g'), { it:true, anchor:'end' });
  o += F.ar(196, 70, 196, 30, '--ut-bad'); o += F.tx(202, 40, 'air drag', { small:true });
  o += F.dim(40, 12, 40, gy, '800 m', 46, 100, { anchor:'start', it:false });
  o += F.note(220, 176, 'not to scale');
  return F.svg(340, 194, 'A parachutist descends from 800 metres. Gravity pulls down; air drag on the canopy pushes up.', o);
};

/* rough bowl */
F.bowl = function(){
  var o = '', cx = 170, cy = 40, R = 120;
  o += '<path d="M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 0 ' + (cx + R) + ' ' + cy + '" style="fill:none;stroke:var(--ut-text);stroke-width:4"/>';
  o += F.ln(cx - R, cy, cx + R, cy, 'utsvm'); o += F.ln(cx, cy, cx, cy + R, 'utsvm');
  o += F.box(cx - R + 2, cy - 2, 12, 12, '');
  o += F.tx(cx - R - 4, cy + 4, 'A', { it:true, anchor:'end' });
  o += F.box(cx - 6, cy + R - 14, 12, 12, '', { ghost:true }); o += F.tx(cx + 12, cy + R - 4, 'B', { it:true });
  o += F.ar(cx + 10, cy + R - 22, cx + 46, cy + R - 22, '--ut-info'); o += F.tx(cx + 50, cy + R - 18, F.v('v', 'B'), { it:true });
  o += F.ln(cx, cy, cx + R * Math.cos(30 * D2R), cy + R * Math.sin(30 * D2R)); o += F.tx(cx + 60, cy + 26, 'R', { it:true });
  o += F.tx(cx, cy - 10, 'rough inside surface', { small:true, anchor:'middle' });
  return F.svg(340, 172, 'A hemispherical bowl of radius R. A small object is released from rest at point A on the rim and slides to point B at the bottom.', o);
};

/* Atwood machine */
F.atwood = function(){
  var o = '', fy = 186, px = 170, py = 34, r = 20;
  o += '<rect class="utsvwood" x="100" y="6" width="140" height="8"/>';
  o += F.ln(px, 14, px, py);
  o += '<circle cx="' + px + '" cy="' + py + '" r="' + r + '" class="utsvmetal"/><circle cx="' + px + '" cy="' + py + '" r="3" style="fill:var(--ut-text)"/>';
  o += F.ground(8, fy, 324, 6);
  o += F.ln(px - r, py, px - r, fy - 26); o += F.box(px - r - 14, fy - 26, 28, 26, '');
  o += F.tx(px - r - 20, fy - 8, F.v('m', '2'), { it:true, anchor:'end' });
  var y1 = fy - 70;
  o += F.ln(px + r, py, px + r, y1 - 34); o += F.box(px + r - 18, y1 - 34, 36, 34, '');
  o += F.tx(px + r + 24, y1 - 12, F.v('m', '1'), { it:true });
  o += F.ln(px + r + 20, y1, 300, y1, 'utsvm'); o += F.dim(290, y1, 290, fy, 'h', 296, (y1 + fy) / 2 + 4, { anchor:'start' });
  o += F.ar(px + r + 26, y1 - 30, px + r + 26, y1 - 6, '--ut-info'); o += F.ar(px - r + 22, fy - 4, px - r + 22, fy - 28, '--ut-info');
  return F.svg(340, 196, 'Atwood machine: two masses hang from a string over a light pulley. The heavier mass m1 starts a height h above the floor; the lighter mass m2 starts on the floor.', o);
};

/* block on a table pulled by a hanging mass.  o = { massive, rough } */
F.table = function(o){
  o = o || {};
  var out = '', ty = 80, sy = ty - 17, r = o.massive ? 22 : 12, px = 262, py = sy + r, my = 128;
  out += '<rect class="utsvwood" x="10" y="' + ty + '" width="' + (px - 30) + '" height="10"/><rect class="utsvwood" x="20" y="' + (ty + 10) + '" width="10" height="' + (186 - ty - 10) + '"/>';
  out += '<rect class="utsvmetal" x="' + (px - 30) + '" y="' + (ty + 2) + '" width="' + 30 + '" height="5"/>';
  if (o.rough) out += '<rect x="10" y="' + (ty - 3) + '" width="' + (px - 30) + '" height="3" style="fill:var(--ut-bad);fill-opacity:.45"/>';
  out += F.ground(8, 186, 324, 6);
  out += F.box(70, ty - 34, 50, 34, ''); out += F.tx(95, ty - 13, F.v('m', '1'), { it:true, anchor:'middle' });
  out += F.ln(120, sy, px, sy);
  out += '<circle cx="' + px + '" cy="' + py + '" r="' + r + '" class="utsvmetal"/><circle cx="' + px + '" cy="' + py + '" r="3" style="fill:var(--ut-text)"/>';
  if (o.massive) out += F.tx(px + r + 4, py - r + 2, 'M, R', { it:true });
  out += F.ln(px + r, py, px + r, my);
  out += F.box(px + r - 16, my, 32, 28, ''); out += F.tx(px + r - 20, my + 20, F.v('m', '2'), { it:true, anchor:'end' });
  out += F.ln(px + r + 18, my + 28, 336, my + 28, 'utsvm'); out += F.ln(px + r + 18, 180, 336, 180, 'utsvm');
  out += F.dim(330, my + 28, 330, 180, '', 0, 0); out += F.tx(326, 172, 'h', { it:true, anchor:'end' });
  out += F.ar(130, ty - 26, 160, ty - 26, '--ut-info'); out += F.ar(px + r + 22, my + 2, px + r + 22, my + 26, '--ut-info');
  out += F.tx(16, 16, o.rough ? 'rough table: \u03BC<tspan font-size="8" dy="3">k</tspan><tspan dy="-3"> between m</tspan><tspan font-size="8" dy="3">1</tspan><tspan dy="-3"> and the table</tspan>' : 'frictionless table', { small:true });
  return F.svg(340, 196, 'A block m1 on a horizontal table is connected by a string over a pulley at the edge to a hanging block m2, which falls a distance h.' + (o.massive ? ' The pulley is a solid disk of mass M and radius R.' : ' The pulley is light.') + (o.rough ? ' The table is rough.' : ''), out);
};

/* incline + pulley + spring (two blocks) */
F.inclineSpring = function(){
  var o = '', fy = 190, th = 35 * D2R, px = 118, py = 32, r = 12, ix = 132, iTop = 46, Lx = 196, Hh = Lx * Math.tan(th);
  if (Hh > fy - iTop) { Hh = fy - iTop; Lx = Hh / Math.tan(th); }
  o += F.ground(8, fy, 324, 6);
  o += '<polygon class="utsvwood" points="' + ix + ',' + n1(fy - Hh) + ' ' + ix + ',' + fy + ' ' + n1(ix + Lx) + ',' + fy + '"/>';
  o += '<rect class="utsvwood" x="' + (ix - 4) + '" y="' + py + '" width="6" height="' + n1(fy - Hh - py) + '"/>';
  o += '<circle cx="' + px + '" cy="' + py + '" r="' + r + '" class="utsvmetal"/><circle cx="' + px + '" cy="' + py + '" r="2.5" style="fill:var(--ut-text)"/>';
  /* hanging block m1 and spring to the floor */
  var hx = px - r, m1y = 98;
  o += F.ln(hx, py, hx, m1y);
  o += F.box(hx - 18, m1y, 36, 28, ''); o += F.tx(hx - 22, m1y + 18, F.v('m', '1'), { it:true, anchor:'end' });
  o += F.spring(hx, m1y + 28, hx, fy, 7, 8);
  /* block m2 on the slope */
  var f = 0.36, sx = ix + f * Lx, sy = fy - Hh + f * Hh;
  o += '<g transform="translate(' + n1(sx) + ' ' + n1(sy) + ') rotate(35)"><rect class="utsvobj" x="-14" y="-22" width="28" height="22" rx="2"/></g>';
  o += F.tx(sx + 18, sy - 14, F.v('m', '2'), { it:true });
  var cx2 = sx - 14 * Math.cos(th) + 11 * Math.sin(th), cy2 = sy - 14 * Math.sin(th) - 11 * Math.cos(th);
  o += F.ln(px + r * Math.sin(th), py - r * Math.cos(th) + 2, cx2, cy2);
  o += '<path d="M' + n1(ix + Lx - 30) + ' ' + fy + ' A30 30 0 0 1 ' + n1(ix + Lx - 30 * Math.cos(th)) + ' ' + n1(fy - 30 * Math.sin(th)) + '" style="fill:none;stroke:var(--ut-accent);stroke-width:1.2"/>';
  o += F.tx(ix + Lx - 36, fy - 6, '35.0\u00B0', { small:true, anchor:'end' });
  o += F.ar(hx + 26, m1y + 2, hx + 26, m1y + 26, '--ut-info');
  o += F.tx(20, 20, 'frictionless incline, light pulley', { small:true });
  return F.svg(340, 202, 'A hanging block m1 is attached below to a vertical spring anchored to the floor, and above to a string that passes over a pulley to block m2 on a 35 degree frictionless incline. Released from rest, m1 moves down while m2 moves up the incline.', o);
};

/* rolling sphere on level ground */
F.rollSphere = function(){
  var o = '', gy = 150, cx = 150, r = 48;
  o += F.ground(8, gy, 324, 8);
  o += '<circle cx="' + cx + '" cy="' + (gy - r) + '" r="' + r + '" class="utsvobj"/>';
  o += '<circle cx="' + cx + '" cy="' + (gy - r) + '" r="3" style="fill:var(--ut-text)"/>';
  o += F.ln(cx, gy - r, cx + r * 0.7, gy - r - r * 0.7); o += F.tx(cx + 22, gy - r - 18, 'R', { it:true });
  o += F.rot(cx, gy - r, r + 12, -2.4, -0.9, '--ut-accent'); o += F.tx(cx + 50, gy - r - 50, '\u03C9', { it:true });
  o += F.ar(cx, gy - r, cx + 90, gy - r, '--ut-info'); o += F.tx(cx + 94, gy - r + 4, F.v('v', 'CM') + ' = \u03C9R', { it:true });
  o += F.tx(180, gy + 22, 'rolls without slipping', { small:true });
  return F.svg(340, 176, 'A solid sphere of radius R rolls without slipping on level ground, spinning at angular speed omega while its centre moves at v equals omega R.', o);
};

/* race of rolling shapes */
F.race = function(){
  var o = F.incline({ theta:22, obj:'ball', at:0.08, hlab:'h', h0:0.08, h1:1, aria:'' }).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  var y = 214;
  o += F.ball(40, y, 10, { ring:true }); o += F.tx(56, y + 4, 'hoop', { small:true });
  o += F.ball(120, y, 11); o += '<circle cx="120" cy="' + y + '" r="2" style="fill:var(--ut-text)"/>'; o += F.tx(136, y + 4, 'disk', { small:true });
  o += F.ball(200, y, 11); o += '<circle cx="197" cy="' + (y - 3) + '" r="4" style="fill:var(--ut-text);fill-opacity:.25"/>'; o += F.tx(216, y + 4, 'sphere', { small:true });
  o += F.box(270, y - 9, 18, 18, ''); o += F.tx(292, y + 4, 'block*', { small:true });
  o += F.note(150, 236, '* sliding without friction');
  return F.svg(340, 242, 'A ramp of height h. Four objects race from rest at the top: a hoop, a solid disk, a solid sphere, and a block sliding without friction.', o);
};

/* flywheel with a hanging mass.  o = { inner:true } for a small pulley on a big flywheel */
F.flywheel = function(o){
  o = o || {};
  var out = '', cx = 120, cy = 72, R = 56, r = o.inner ? 26 : R, sx = cx + r, gy = 214, my = cy + R + 14;
  out += '<rect class="utsvwood" x="' + (cx - 6) + '" y="6" width="12" height="' + (cy - 6) + '"/>';
  out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="utsvmetal"/>';
  if (o.inner) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="utsvobj"/>';
  out += '<circle cx="' + cx + '" cy="' + cy + '" r="4" style="fill:var(--ut-text)"/>';
  out += F.ln(cx, cy, cx - r * 0.7, cy - r * 0.7); out += F.tx(cx - r * 0.35 - 8, cy - r * 0.35, 'R', { it:true, anchor:'end' });
  out += F.tx(cx - R + 8, cy + R - 4, o.inner ? 'I' : 'M', { it:true });
  out += F.rot(cx, cy, R + 10, -2.6, -1.0, '--ut-accent'); out += F.tx(cx + 18, cy - R - 10, '\u03C9', { it:true });
  out += F.ln(sx, cy, sx, my);
  out += F.box(sx - 16, my, 32, 28, 'm');
  out += F.ar(sx + 26, my + 2, sx + 26, my + 28, '--ut-info');
  var lab = o.inner ? 'L' : 'h';
  out += F.ln(sx + 18, my + 28, 330, my + 28, 'utsvm'); out += F.ln(sx + 18, gy, 330, gy, 'utsvm');
  out += F.dim(320, my + 28, 320, gy, lab, 314, (my + 28 + gy) / 2 + 4, { anchor:'end' });
  return F.svg(340, 222, o.inner
    ? 'A small pulley of radius R is fixed to a heavy flywheel; together they have moment of inertia I. A string wound on the pulley holds a hanging mass m, which falls a distance L from rest.'
    : 'A flywheel, a uniform disk of mass M and radius R, has a string wound around its rim. A hanging mass m on the string falls a distance h from rest.', out);
};

window.ETFig = F;
})();
