/* =====================================================================
   TRIG TUTORIAL 2 — RADIANS, THE UNIT CIRCLE AND VECTOR COMPONENTS
   (trig-tut-t2.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: radians and arc length (conversions, s = r theta, small angles)
   Stage 2: the unit circle (signs in each quadrant, inverse-tangent pitfall, identities)
   Stage 3: vector components (from +x, from +y, adding vectors, weight on an incline)
   Each stage offers a one-try challenge; sliders explore, answers use the given values.
   ===================================================================== */
(function(){
'use strict';
  var U = window.UTCore; if (!U) return;
  var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
  function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
  function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
  function q(){ return thisq; }
  var R = Math.PI / 180, DEG = '°';
  var INSTR = 'Work through the boxes in order. Give at least three significant figures: your answer and the correct answer are both rounded to three significant figures and compared, and a difference of 1 in the third digit is accepted to allow for rounding in earlier steps. For powers of ten type 4.7e-6 or 4.7×10^-6.';
  var DEGMODE = 'Your calculator is in <b>radian</b> mode. Switch it to <b>degree</b> mode (DEG) and recompute.';
  var RADMODE = 'Your calculator is in <b>degree</b> mode. Here the angle is in radians: switch to <b>radian</b> mode (RAD) and recompute.';

  /* ---------- figure colors (shared by all math tutorials, scoped to .utroot) ---------- */
  (function(){
    if (document.getElementById('mtFigStyle')) return;
    var s = document.createElement('style'); s.id = 'mtFigStyle';
    s.textContent =
      '.utroot{--mt-a:#8cc8f0;--mt-b:#77d6a0;--mt-c:#c9a2f5;--mt-d:#f39a90;--mt-e:#f2b84b;--mt-f:#f07fc8}' +
      '.utroot.utlm{--mt-a:#1f5f99;--mt-b:#1f7a46;--mt-c:#6a3fb0;--mt-d:#b3261e;--mt-e:#9a5b00;--mt-f:#a3236f}' +
      '.utroot.uthc{--mt-a:#7fdfff;--mt-b:#00ff7f;--mt-c:#ff9cff;--mt-d:#ff6b6b;--mt-e:#ffff00;--mt-f:#ff77dd}' +
      '.utroot.utcb{--mt-a:#56b4e9;--mt-b:#009e73;--mt-c:#cc79a7;--mt-d:#d55e00;--mt-e:#e69f00;--mt-f:#f0e442}' +
      '.utroot.utcb.utlm{--mt-a:#0072b2;--mt-b:#00745a;--mt-c:#a6467f;--mt-d:#b04a00;--mt-e:#a86b00;--mt-f:#7a6a00}' +
      '.utroot .mtexp{font-size:.8em;color:var(--ut-muted);font-style:italic}' +
      '.utroot .mtread{font-family:var(--ut-math);font-size:.92em;margin-top:2px}' +
      '.utroot .mttbl{border-collapse:collapse;margin:4px 0;font-size:.95em}' +
      '.utroot .mttbl td,.utroot .mttbl th{border:1px solid var(--ut-line);padding:2px 7px;text-align:center}';
    document.head.appendChild(s);
  })();

  /* =====================================================================
     SVG PRIMITIVES  (angles in degrees, counter-clockwise from +x, y up)
     ===================================================================== */
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function P(c, a, r){ return [c[0] + r * Math.cos(a * R), c[1] - r * Math.sin(a * R)]; }
  function svg(w, h, aria, body){ return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + U.esc(aria) + '">' + body + '</svg>'; }
  function ln(a, b, col, w, dash){
    return '<line x1="' + n1(a[0]) + '" y1="' + n1(a[1]) + '" x2="' + n1(b[0]) + '" y2="' + n1(b[1]) + '" style="stroke:var(' + (col || '--ut-text') + ');stroke-width:' + (w || 1.4) + (dash ? ';stroke-dasharray:' + dash : '') + ';fill:none"/>';
  }
  function tx(p, s, o){
    o = o || {};
    return '<text x="' + n1(p[0]) + '" y="' + n1(p[1]) + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle"'
      + ' style="fill:var(' + (o.col || '--ut-text') + ');font-family:' + (o.it === false ? "'Segoe UI',Arial,sans-serif" : "var(--ut-math)") + ';font-size:' + (o.size || 14) + 'px' + (o.bold ? ';font-weight:700' : '') + (o.it === false ? '' : ';font-style:italic') + '">' + s + '</text>';
  }
  function sm(p, s, o){ o = o || {}; o.it = false; o.size = o.size || 10; o.col = o.col || '--ut-muted'; return tx(p, s, o); }
  function arw(a, b, col, w){
    col = col || '--ut-text'; w = w || 1.8;
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(ang), s = Math.sin(ang), hl = 8 + w, hw = 3.5 + w;
    if (Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])) < hl) return ln(a, b, col, w);
    var bx = b[0] - hl * c, by = b[1] - hl * s;
    return ln(a, [bx, by], col, w) + '<polygon points="' + n1(b[0]) + ',' + n1(b[1]) + ' ' + n1(bx + hw * s) + ',' + n1(by - hw * c) + ' ' + n1(bx - hw * s) + ',' + n1(by + hw * c) + '" style="fill:var(' + col + ')"/>';
  }
  function arc(c, r, a1, a2, lab, o){
    o = o || {};
    if (Math.abs(a2 - a1) < 0.01) return '';
    var lo = Math.min(a1, a2), hi = Math.max(a1, a2), p1 = P(c, lo, r), p2 = P(c, hi, r), big = (hi - lo) > 180 ? 1 : 0, col = o.col || '--mt-e';
    var s = '<path d="M' + n1(p1[0]) + ' ' + n1(p1[1]) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + n1(p2[0]) + ' ' + n1(p2[1]) + '" style="fill:none;stroke:var(' + col + ');stroke-width:' + (o.w || 1.5) + '"/>';
    if (lab) s += tx(P(c, (lo + hi) / 2, r + (o.off || 11)), lab, { col:col, size:o.size || 14 });
    return s;
  }
  function dot(p, r, col){ return '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + (r || 3) + '" style="fill:var(' + (col || '--ut-text') + ')"/>'; }
  function pline(pts, col, w, dash){ return '<polyline points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="fill:none;stroke:var(' + (col || '--ut-text') + ');stroke-width:' + (w || 1.6) + (dash ? ';stroke-dasharray:' + dash : '') + ';stroke-linejoin:round"/>'; }
  function poly(pts, style){ return '<polygon points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="' + style + '"/>'; }
  function rect(x, y, w, h, style){ return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" style="' + style + '"/>'; }
  var SUP = { '-':'⁻', '0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹', '.':'·' };
  function sup(n){ return String(n).split('').map(function(c){ return SUP[c] || c; }).join(''); }
  function mn(v){ return String(v).replace('-', '−'); }
  function f3(v, d){ var x = Number(v.toFixed(d === undefined ? 2 : d)); if (x === 0) x = 0; return mn(x.toFixed(d === undefined ? 2 : d)); }

  /* a function plot: o = { x0, y0 (top-left), w, h, xmin, xmax, ymin, ymax } */
  function plot(o){
    var p = {};
    p.X = function(x){ return o.x0 + (x - o.xmin) / (o.xmax - o.xmin) * o.w; };
    p.Y = function(y){ return o.y0 + o.h - (y - o.ymin) / (o.ymax - o.ymin) * o.h; };
    p.pt = function(x, y){ return [p.X(x), p.Y(y)]; };
    p.axes = function(xs, ys, xl, yl){
      var s = '', yx = (o.ymin <= 0 && o.ymax >= 0) ? p.Y(0) : o.y0 + o.h, xy = (o.xmin <= 0 && o.xmax >= 0) ? p.X(0) : o.x0;
      s += arw([o.x0 - 4, yx], [o.x0 + o.w + 12, yx], '--ut-muted', 1.1) + arw([xy, o.y0 + o.h + 4], [xy, o.y0 - 10], '--ut-muted', 1.1);
      (xs || []).forEach(function(v){ s += ln([p.X(v), yx - 3], [p.X(v), yx + 3], '--ut-muted', 1) + sm([p.X(v), yx + 11], mn(v), {}); });
      (ys || []).forEach(function(v){ s += ln([xy - 3, p.Y(v)], [xy + 3, p.Y(v)], '--ut-muted', 1) + sm([xy - 5, p.Y(v)], mn(v), { anchor:'end' }); });
      if (xl) s += tx([o.x0 + o.w + 10, yx - 11], xl, { anchor:'end', size:13 });
      if (yl) s += tx([xy + 7, o.y0 - 5], yl, { anchor:'start', size:13 });
      return s;
    };
    p.curve = function(f, col, w, a, b, dash){
      a = a === undefined ? o.xmin : a; b = b === undefined ? o.xmax : b;
      var pts = [], n = 160, lo = o.ymin - 0.04 * (o.ymax - o.ymin), hi = o.ymax + 0.04 * (o.ymax - o.ymin);
      for (var i = 0; i <= n; i++){ var x = a + (b - a) * i / n, y = Math.max(lo, Math.min(hi, f(x))); pts.push(p.pt(x, y)); }
      return pline(pts, col, w || 2, dash);
    };
    /* shaded area between f and the x axis from a to b (fill colour chosen by sign of f) */
    p.area = function(f, a, b, colPos, colNeg){
      var s = '', n = 80;
      function piece(x1, x2, col){
        var pts = [p.pt(x1, 0)];
        for (var i = 0; i <= n; i++){ var x = x1 + (x2 - x1) * i / n; pts.push(p.pt(x, f(x))); }
        pts.push(p.pt(x2, 0));
        return poly(pts, 'fill:var(' + col + ');fill-opacity:.28;stroke:none');
      }
      var xs = [a], i, last = f(a);
      for (i = 1; i <= 400; i++){ var x = a + (b - a) * i / 400, v = f(x); if ((v > 0) !== (last > 0)) xs.push(x); last = v; }
      xs.push(b);
      for (i = 0; i < xs.length - 1; i++){ var m = f((xs[i] + xs[i + 1]) / 2); s += piece(xs[i], xs[i + 1], m >= 0 ? colPos : (colNeg || colPos)); }
      return s;
    };
    return p;
  }

  /* figure + slider; the slider only explores, the answers use the given values */
  function explore(o){
    function id(){ return 'mtX' + o.tag + q(); }
    return {
      fig:function(){
        var i = id();
        return '<div id="' + i + 'Box">' + o.draw(o.v0) + '</div>'
          + '<div class="utfigctl"><label for="' + i + '"><span>' + o.label + '</span> <output id="' + i + 'Out">' + o.fmt(o.v0) + '</output></label>'
          + '<input type="range" id="' + i + '" min="' + o.lo + '" max="' + o.hi + '" step="' + o.step + '" value="' + o.v0 + '" aria-valuetext="' + U.esc(U.plain(o.fmt(o.v0))) + '"></div>'
          + (o.read ? '<div class="mtread" id="' + i + 'Rd" aria-live="off">' + o.read(o.v0) + '</div>' : '')
          + '<p class="mtexp">' + (o.note || '') + ' <button type="button" class="utbtn" id="' + i + 'Rst" style="min-height:28px;padding:2px 8px;font-size:.95em;font-style:normal">Reset</button></p>';
      },
      figInit:function(el, api){
        var i = id(), sl = document.getElementById(i), box = document.getElementById(i + 'Box'), out = document.getElementById(i + 'Out'), rd = document.getElementById(i + 'Rd'), rs = document.getElementById(i + 'Rst');
        if (!sl) return;
        if (api.st.v !== undefined) sl.value = api.st.v;
        function draw(){ var v = +sl.value; api.st.v = v; box.innerHTML = o.draw(v); out.innerHTML = o.fmt(v); if (rd) rd.innerHTML = o.read(v); sl.setAttribute('aria-valuetext', U.plain(o.fmt(v))); }
        draw();
        sl.addEventListener('input', draw);
        sl.addEventListener('change', function(){ var v = +sl.value; api.say(o.speak ? o.speak(v) : U.plain(o.fmt(v) + (o.read ? '. ' + o.read(v) : ''))); });
        rs.addEventListener('click', function(){ sl.value = o.v0; draw(); api.say('Reset to the starting value.'); });
      }
    };
  }

  /* =====================================================================
     FIGURES
     ===================================================================== */
  /* unit circle; mode 'rad' marks the arc in radii, mode 'quad' shows the projections and signs */
  function circleFig(t, mode){
    var C = [170, 116], r = 86, s = '', p = P(C, t, r), tt = ((t % 360) + 360) % 360;
    s += arw([C[0] - r - 26, C[1]], [C[0] + r + 30, C[1]], '--ut-muted', 1.1) + arw([C[0], C[1] + r + 18], [C[0], C[1] - r - 20], '--ut-muted', 1.1);
    s += tx([C[0] + r + 30, C[1] + 12], 'x', { anchor:'end', size:13 }) + tx([C[0] + 10, C[1] - r - 16], 'y', { anchor:'start', size:13 });
    s += '<circle cx="' + C[0] + '" cy="' + C[1] + '" r="' + r + '" style="fill:none;stroke:var(--ut-text);stroke-width:1.3"/>';
    if (mode === 'rad') {
      s += arc(C, r, 0, tt, '', { col:'--mt-e', w:5 });
      for (var k = 1; k <= 6; k++) if (k <= tt * R + 1e-9) s += ln(P(C, k / R, r - 7), P(C, k / R, r + 7), '--mt-e', 2) + tx(P(C, k / R, r + 18), String(k), { size:11, it:false, col:'--mt-e', bold:true });
      s += ln(C, p, '--mt-a', 1.8) + ln(C, [C[0] + r, C[1]], '--mt-a', 1.8) + tx([C[0] + r / 2, C[1] + 11], 'r', { col:'--mt-a', size:13 });
      s += arc(C, 22, 0, tt, 'θ', { off:10 });
      s += sm([6, 222], 'orange ticks: arc of 1, 2, 3 … radii', { anchor:'start', size:10, col:'--mt-e' });
    } else {
      var px = p[0], py = p[1];
      s += ln(C, p, '--ut-text', 1.6);
      s += ln(C, [px, C[1]], '--mt-a', 4) + ln([px, C[1]], p, '--mt-b', 4);
      if (Math.abs(px - C[0]) > 14) s += tx([(C[0] + px) / 2, C[1] + (py <= C[1] ? 13 : -11)], 'cos θ', { col:'--mt-a', size:12 });
      if (Math.abs(py - C[1]) > 14) s += tx([px + (px >= C[0] ? 8 : -8), (C[1] + py) / 2], 'sin θ', { col:'--mt-b', size:12, anchor:px >= C[0] ? 'start' : 'end' });
      s += arc(C, 20, 0, tt, 'θ', { off:9 });
      s += sm([C[0] + r + 4, C[1] - r + 6], 'I (+, +)', { anchor:'start', size:10 }) + sm([C[0] - r - 4, C[1] - r + 6], '(−, +) II', { anchor:'end', size:10 })
        + sm([C[0] - r - 4, C[1] + r - 4], '(−, −) III', { anchor:'end', size:10 }) + sm([C[0] + r + 4, C[1] + r - 4], 'IV (+, −)', { anchor:'start', size:10 });
    }
    s += dot(p, 4, '--mt-d') + dot(C, 2.5);
    return svg(340, 228, mode === 'rad'
      ? 'A circle of radius r. A radius sweeps counterclockwise from the positive x axis through angle theta = ' + tt.toFixed(1) + ' degrees. The arc it covers is highlighted, with a tick every time the arc length reaches one more radius: the angle in radians is the number of radii that fit along the arc.'
      : 'Unit circle. A radius at angle theta = ' + tt.toFixed(1) + ' degrees from the positive x axis ends at a point whose x coordinate is cos theta (blue, along the x axis) and whose y coordinate is sin theta (green, the vertical drop from the point to the x axis). Quadrant labels give the signs of (cos, sin): I (+,+), II (−,+), III (−,−), IV (+,−).', s);
  }
  function SB(a, b){ return a + '<tspan baseline-shift="sub" font-size="9">' + b + '</tspan>'; }
  /* vectors on axes: list of { x, y, col, lab, comps } in units; sc = pixels per unit */
  function vecFig(list, sc, aria, o){
    o = o || {};
    var C = o.C || [170, 120], s = '', W = o.W || 340, H = o.H || 230;
    s += arw([16, C[1]], [W - 10, C[1]], '--ut-muted', 1.1) + arw([C[0], H - 8], [C[0], 10], '--ut-muted', 1.1);
    s += tx([W - 12, C[1] + 12], 'x', { anchor:'end', size:13 }) + tx([C[0] + 9, 16], 'y', { anchor:'start', size:13 });
    list.forEach(function(v){
      var tip = [C[0] + v.x * sc, C[1] - v.y * sc], base = v.from ? [C[0] + v.from[0] * sc, C[1] - v.from[1] * sc] : C;
      tip = v.from ? [base[0] + v.x * sc, base[1] - v.y * sc] : tip;
      if (v.comps) {
        s += ln(base, [tip[0], base[1]], v.col, 1.2, '5 3') + ln([tip[0], base[1]], tip, v.col, 1.2, '5 3');
        if (v.clab) s += tx([(base[0] + tip[0]) / 2, base[1] + (v.y >= 0 ? 13 : -11)], v.clab[0], { col:v.col, size:12 }) + tx([tip[0] + (v.x >= 0 ? 6 : -6), (base[1] + tip[1]) / 2], v.clab[1], { col:v.col, size:12, anchor:v.x >= 0 ? 'start' : 'end' });
      }
      s += arw(base, tip, v.col, 2.2);
      if (v.lab && v.mid) s += tx([(base[0] + tip[0]) / 2 + 10, (base[1] + tip[1]) / 2], v.lab, { col:v.col, size:14, anchor:'start', bold:true });
      else if (v.lab) s += tx([tip[0] + (v.x >= 0 ? 8 : -8), tip[1] + (v.y >= 0 ? -6 : 10)], v.lab, { col:v.col, size:14, anchor:v.x >= 0 ? 'start' : 'end', bold:true });
      if (v.ang) s += arc(base, v.ang.r || 30, v.ang.a1, v.ang.a2, v.ang.lab, { col:v.ang.col || '--mt-e', off:v.ang.off || 12, size:12 });
    });
    if (o.extra) s += o.extra(C, sc);
    return svg(W, H, aria, s);
  }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var RAD_RULE =
    EQ('θ (in rad) = ' + fr('<i>s</i>', '<i>r</i>') + '\u2003\u2003<i>s</i> = <i>r</i>θ')
    + '<ul><li>An angle in radians is the arc length measured in radii. One full turn: 2π rad = 360°, so <b>π rad = 180°</b>.</li>'
    + '<li>Degrees → radians: × π/180. Radians → degrees: × 180/π. 1 rev = 2π rad.</li>'
    + '<li><i>s</i> = <i>r</i>θ, <i>v</i> = <i>rω</i>, sin θ ≈ θ for small angles, and the calculus rules (sin θ)′ = cos θ all need θ <b>in radians</b>.</li>'
    + '<li>Calculator: use RAD mode for radians, DEG mode for degrees. Check: sin 30 = 0.5 in DEG mode.</li></ul>';
  var UC_RULE =
    '<p>A point at distance <i>r</i> from the origin, at angle θ measured counterclockwise from +<i>x</i>:</p>'
    + EQ('<i>x</i> = <i>r</i> cos θ\u2003\u2003<i>y</i> = <i>r</i> sin θ\u2003\u2003tan θ = <i>y</i>/<i>x</i>')
    + '<ul><li>Signs of (cos, sin): I (+, +), II (−, +), III (−, −), IV (+, −).</li>'
    + '<li><b>Inverse functions give one answer only:</b> tan<sup>−1</sup> and sin<sup>−1</sup> return −90° to 90°; cos<sup>−1</sup> returns 0° to 180°. If <i>x</i> < 0, add 180° to the tan<sup>−1</sup> result.</li>'
    + '<li>sin<sup>2</sup>θ + cos<sup>2</sup>θ = 1,\u2003sin(90° − θ) = cos θ,\u2003sin(180° − θ) = sin θ,\u2003cos(180° − θ) = −cos θ.</li></ul>';
  var COMP_RULE =
    '<p><b>Component = magnitude × cos(angle between the vector and that axis)</b>, then give it the sign of the direction (from the picture).</p>'
    + '<ul><li>Angle θ from the <i>x</i> axis: <i>A<sub>x</sub></i> = <i>A</i> cos θ, <i>A<sub>y</sub></i> = <i>A</i> sin θ.</li>'
    + '<li>Angle φ from the <i>y</i> axis: <i>A<sub>x</sub></i> = <i>A</i> sin φ, <i>A<sub>y</sub></i> = <i>A</i> cos φ (sine and cosine swap).</li>'
    + '<li>Adding vectors: add components. <i>R<sub>x</sub></i> = <i>A<sub>x</sub></i> + <i>B<sub>x</sub></i>, <i>R<sub>y</sub></i> = <i>A<sub>y</sub></i> + <i>B<sub>y</sub></i>.</li>'
    + '<li>Back to magnitude and direction: <i>R</i> = √(<i>R<sub>x</sub></i><sup>2</sup> + <i>R<sub>y</sub></i><sup>2</sup>), θ = tan<sup>−1</sup>(<i>R<sub>y</sub></i>/<i>R<sub>x</sub></i>) with the quadrant check.</li>'
    + '<li>Unit-vector form: <b><i>A</i></b> = <i>A<sub>x</sub></i> <b>î</b> + <i>A<sub>y</sub></i> <b>ĵ</b>.</li></ul>';

  /* ---------------- numbers ---------------- */
  var rW = 0.350, s5 = Math.sin(5 * R), r5 = 5 * R, pd5 = (r5 - s5) / s5 * 100;
  var Ax = 5 * Math.cos(30 * R), Ay = 5 * Math.sin(30 * R), Bx = -4 * Math.sin(35 * R), By = 4 * Math.cos(35 * R);
  var Rx = Ax + Bx, Ry = Ay + By, Rm = Math.sqrt(Rx * Rx + Ry * Ry), Rang = Math.atan2(Ry, Rx) / R;
  var Wt = 2.00 * 9.80, Wpar = Wt * Math.sin(25 * R), Wperp = Wt * Math.cos(25 * R);
  var deg = function(v){ return v.toFixed(1) + '°'; };

  var TUT = {
    id:'tg2', grade:'sf', challenge:true, title:'Trig Tutorial 2: Radians, the unit circle and vector components',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'Radians and arc length',
      subtitle:'Radians measure an angle by the arc it cuts off, in units of the radius. Rotation, oscillation and every calculus formula with sin and cos use them.',
      instr:INSTR, ruleTitle:'Radians', rule:RAD_RULE,
      doneMsg:'Radians are under control. Next: the full unit circle, where angles go beyond 90° and signs matter.',
      items:[
      (function(){ var e = explore({ tag:'rad', v0:143.2, lo:0, hi:360, step:0.5, label:'Explore: drag to change θ', draw:function(v){ return circleFig(v, 'rad'); },
          fmt:function(v){ return v.toFixed(1) + '° = ' + (v * R).toFixed(3) + ' rad'; }, note:'How many radii fit along the arc for half a turn? For a full turn?' });
        return { tab:'Convert', title:'Degrees, radians and revolutions',
        given:'<p>π rad = 180°,  1 rev = 2π rad,  1 min = 60 s</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('30.0° in radians:', 30 * R, { unit:'rad', traps:[ { v:30 / R, msg:'Upside down: degrees → radians multiplies by π/180.' }, { v:30 * Math.PI, msg:'Multiply by π/<b>180</b>.' } ] }),
          num('2.50 rad in degrees:', 2.5 / R, { unit:DEG, traps:[ { v:2.5 * R, msg:'Upside down: radians → degrees multiplies by 180/π.' } ] }),
          num('One revolution in radians:', 2 * Math.PI, { unit:'rad', traps:[ { v:Math.PI, msg:'π rad is half a turn.' }, { v:360, msg:'That is degrees.' } ] }),
          num('A record turns at 33.3 rev/min. Its angular speed in rad/s:', 33.3 * 2 * Math.PI / 60, { unit:'rad/s', traps:[ { v:33.3 * 2 * Math.PI, msg:'That is rad per <i>minute</i>. Divide by 60 s/min.' }, { v:33.3 / 60, msg:'That is rev/s. Each revolution is 2π rad.' } ] })
        ],
        hint:['Use the factor that cancels the unit you start with: ' + fr('π rad', '180°') + ' or ' + fr('180°', 'π rad') + '.', '33.3 rev/min × 2π rad/rev × 1 min/60 s.'],
        wrap:'<p>0.524 rad, 143°, 2π = 6.28 rad, <b>3.49 rad/s</b>. With the slider: half a turn holds π ≈ 3.14 radii of arc, a full turn 2π ≈ 6.28. A radian is about 57.3°.</p>' }; })(),
      { tab:'Arc length', title:'Arc length and rim speed',
        given:'<p>A wheel has radius <span class="utm"><i>r</i> = 0.350 m</span>.</p>',
        fields:[
          num('The wheel turns through 1.80 rad. Arc length traveled by a point on the rim:', rW * 1.8, { unit:'m' }),
          num('The wheel turns through 90.0°. Arc length:', rW * Math.PI / 2, { unit:'m', traps:[ { v:rW * 90, msg:'<i>s</i> = <i>r</i>θ only works with θ in <b>radians</b>: 90.0° = π/2 rad.' } ] }),
          num('Spinning at <i>ω</i> = 12.0 rad/s, the rim speed <i>v</i> = <i>rω</i> =', rW * 12, { unit:'m/s' }),
          num('Rolling without slipping, how many revolutions to roll 10.0 m?', 10 / (2 * Math.PI * rW), { unit:'rev', traps:[ { v:10 / rW, msg:'That is the angle in <b>radians</b>. One revolution is 2π rad (one circumference).' } ] })
        ],
        hint:'Convert degrees to radians first. One revolution rolls one circumference, 2π<i>r</i>.',
        wrap:'<p>0.630 m, 0.550 m, 4.20 m/s, <b>4.55 rev</b> (28.6 rad). A wheel rolling without slipping moves forward one arc length per angle turned: <i>x</i> = <i>r</i>θ, <i>v</i> = <i>rω</i>.</p>' },
      { tab:'Small angles', title:'The small-angle approximation',
        given:'<p>For small angles, sin θ ≈ θ. Test it at 5.00°.</p>',
        fields:[
          num('sin(5.00°) =', s5, { traps:[ { v:Math.sin(5), msg:DEGMODE } ] }),
          num('5.00° in radians:', r5, { unit:'rad' }),
          num('Percent difference, (θ − sin θ)/sin θ × 100:', pd5, { unit:'%', traps:[ { v:pd5 / 100, msg:'Multiply by 100 to get a percent.' } ] }),
          ch('In sin θ ≈ θ, the angle θ must be in\u2026', [['rad', 'radians'], ['deg', 'degrees'], ['any', 'either unit']], 'rad', { fb:{ deg:'sin 5° ≈ 0.087, not 5. The approximation compares the sine with the angle in radians.', any:'Only in radians: sin(5°) = 0.0872 ≈ 0.0873 rad, but it is nowhere near 5.' } })
        ],
        hint:'Compute sin(5.00°) in DEG mode, convert 5.00° to radians, then compare.',
        wrap:'<p>0.08716 vs 0.08727: they differ by only <b>0.127%</b>. That is why a pendulum swinging a few degrees obeys sin θ ≈ θ and moves in simple harmonic motion, <i>T</i> = 2π√(<i>L</i>/<i>g</i>).</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'The unit circle',
      subtitle:'Beyond 90° the triangle disappears, but cos θ and sin θ are still the x and y coordinates of a point on the circle, with signs that tell you the direction.',
      instr:INSTR, ruleTitle:'The unit circle', rule:UC_RULE,
      doneMsg:'You can handle any angle. Last stage: breaking vectors into components and putting them back together.',
      items:[
      (function(){ var e = explore({ tag:'uc', v0:150, lo:0, hi:360, step:1, label:'Explore: drag to change θ', draw:function(v){ return circleFig(v, 'quad'); },
          fmt:function(v){ return v.toFixed(0) + '°'; }, read:function(v){ return 'cos θ = ' + f3(Math.cos(v * R), 3) + ',\u2003sin θ = ' + f3(Math.sin(v * R), 3); }, note:'Watch the signs change as the point moves into each quadrant.' });
        return { tab:'Signs', title:'Cosine and sine in every quadrant',
        given:'<p>Use the circle: cos θ is the <i>x</i> coordinate, sin θ the <i>y</i> coordinate.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('cos 150° =', Math.cos(150 * R), { traps:[ { v:-Math.cos(150 * R), msg:'150° is in quadrant II, where <i>x</i> < 0: cos is negative.' }, { v:Math.cos(150), msg:DEGMODE } ] }),
          num('sin 150° =', Math.sin(150 * R), { traps:[ { v:-0.5, msg:'In quadrant II, <i>y</i> > 0: sin is positive.' } ] }),
          num('sin 240° =', Math.sin(240 * R), { traps:[ { v:-Math.sin(240 * R), msg:'240° is in quadrant III: both coordinates are negative.' } ] }),
          num('tan 240° =', Math.tan(240 * R), { traps:[ { v:-Math.tan(240 * R), msg:'tan = sin/cos = (−)/(−): positive in quadrant III.' } ] }),
          ch('300° is in quadrant\u2026', [['1', 'I'], ['2', 'II'], ['3', 'III'], ['4', 'IV']], '4', { miss:'Count from +x counterclockwise: I is 0–90°, II 90–180°, III 180–270°, IV 270–360°.' })
        ],
        hint:'150° = 180° − 30°: same height as 30°, mirrored to the left. 240° = 180° + 60°: the 60° point flipped through the origin.',
        wrap:'<p>cos 150° = −0.866, sin 150° = 0.500, sin 240° = −0.866, tan 240° = 1.73, and 300° is in IV. The calculator gets these signs right by itself; the danger is in going <i>backwards</i> with inverse functions, next.</p>' }; })(),
      { tab:'Inverse tangent', title:'When the calculator’s angle is wrong',
        given:'<p>A displacement has components <span class="utm"><i>x</i> = −3.00 m, <i>y</i> = 4.00 m</span>.</p>',
        fig:function(){ return vecFig([{ x:-3, y:4, col:'--mt-a', lab:'(−3, 4)', comps:true }, { x:-3, y:-4, col:'--mt-c', lab:'(−3, −4)', comps:true }], 24,
          'Axes with two vectors from the origin: one to (−3, 4) in quadrant II and one to (−3, −4) in quadrant III, each with dashed component lines.'); },
        fields:[
          num('The calculator gives tan<sup>−1</sup>(<i>y</i>/<i>x</i>) = tan<sup>−1</sup>(4.00/−3.00) =', Math.atan(-4 / 3) / R, { unit:DEG, traps:[ { v:Math.atan(-4 / 3), msg:DEGMODE } ] }),
          num('The actual direction, counterclockwise from +<i>x</i> (0° to 360°):', 180 + Math.atan(-4 / 3) / R, { unit:DEG, traps:[
            { v:Math.atan(-4 / 3) / R, msg:'That angle points into quadrant IV, but <i>x</i> < 0 and <i>y</i> > 0 puts the vector in quadrant II. Add 180°.' },
            { v:-Math.atan(-4 / 3) / R, msg:'53.1° points into quadrant I. Look at the figure: the vector points up and to the <i>left</i>.' },
            { v:360 + Math.atan(-4 / 3) / R, msg:'306.9° is in quadrant IV (down and right). Add 180° to the calculator result instead.' } ] }),
          num('Magnitude:', 5, { unit:'m', traps:[ { v:7, msg:'√(<i>x</i><sup>2</sup> + <i>y</i><sup>2</sup>), not <i>x</i> + <i>y</i>.' }, { v:1, msg:'Square each component (squares are positive), then add.' } ] }),
          num('Now <i>x</i> = −3.00 m, <i>y</i> = −4.00 m. Direction (0° to 360°):', 180 + Math.atan(4 / 3) / R, { unit:DEG, traps:[ { v:Math.atan(4 / 3) / R, msg:'The calculator gives 53.1° because (−4)/(−3) = (+4)/(+3). The vector is in quadrant III: add 180°.' } ] })
        ],
        hint:['Sketch the vector first and decide which quadrant it is in.', 'tan<sup>−1</sup> only returns angles between −90° and +90°. When <i>x</i> < 0, add 180°.'],
        wrap:'<p>The calculator says −53.1°, but the vector points into quadrant II: <b>126.9°</b>. For (−3, −4): 233.1°. tan θ = <i>y</i>/<i>x</i> cannot tell (−3, 4) from (3, −4): only your sketch can.</p>' },
      { tab:'Identities', title:'Using identities',
        given:'<p>An angle θ is in quadrant II and <span class="utm">sin θ = 0.600</span>.</p>',
        fields:[
          num('cos θ =', -0.8, { traps:[ { v:0.8, msg:'sin<sup>2</sup>θ + cos<sup>2</sup>θ = 1 gives ±0.800. In quadrant II cos θ < 0.' } ] }),
          num('tan θ =', -0.75, { traps:[ { v:0.75, msg:'tan = sin/cos, and cos θ is negative here.' } ] }),
          num('θ in degrees:', 180 - Math.asin(0.6) / R, { unit:DEG, traps:[ { v:Math.asin(0.6) / R, msg:'sin<sup>−1</sup> returns the quadrant I angle. In quadrant II use 180° − 36.9°.' } ] }),
          ch('cos(90° − θ) equals\u2026', [['s', 'sin θ'], ['c', 'cos θ'], ['m', '−sin θ']], 's', { fb:{ c:'The two acute angles of a right triangle swap sine and cosine: cos(90° − θ) = sin θ.', m:'No sign change: cos(90° − θ) = sin θ for every θ.' } })
        ],
        hint:'cos θ = ±√(1 − sin<sup>2</sup>θ); pick the sign from the quadrant.',
        wrap:'<p>cos θ = −0.800, tan θ = −0.750, <b>θ = 143.1°</b>. Two angles share each sine (36.9° and 143.1°): the identity gives the size, the quadrant gives the sign.</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Vector components',
      subtitle:'Physics problems are solved one direction at a time: break every vector into x and y components, add, then rebuild.',
      instr:INSTR, ruleTitle:'Components', rule:COMP_RULE,
      doneMsg:'',
      items:[
      (function(){ var e = explore({ tag:'vc', v0:30, lo:0, hi:360, step:1, label:'Explore: drag to change the direction θ of <b><i>A</i></b>',
          draw:function(v){ return vecFig([{ x:5 * Math.cos(v * R), y:5 * Math.sin(v * R), col:'--mt-a', lab:'A', comps:true, clab:[SB('A','x'), SB('A','y')], ang:{ a1:0, a2:v, lab:'θ', r:26 } }], 18, 'Vector A of magnitude 5.00 at ' + v.toFixed(0) + ' degrees from the positive x axis, with its x and y components drawn as dashed lines.'); },
          fmt:function(v){ return v.toFixed(0) + '°'; }, read:function(v){ return '<i>A<sub>x</sub></i> = ' + f3(5 * Math.cos(v * R)) + ',\u2003<i>A<sub>y</sub></i> = ' + f3(5 * Math.sin(v * R)); }, note:'In which quadrants is <i>A<sub>x</sub></i> negative? Your answers use θ = 30°.' });
        return { tab:'From +x', title:'Components from an angle with the x axis',
        given:'<p><b><i>A</i></b> has magnitude 5.00 and points 30.0° above the +<i>x</i> axis.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('<i>A<sub>x</sub></i> =', Ax, { traps:[ { v:Ay, msg:'That is the <i>y</i> component. The side next to (adjacent to) the 30° angle is along <i>x</i>: cosine.' }, { v:5 * Math.cos(30), msg:DEGMODE } ] }),
          num('<i>A<sub>y</sub></i> =', Ay, { traps:[ { v:Ax, msg:'That is the <i>x</i> component. Use sine for the side opposite the 30° angle.' } ] }),
          num('Check: √(<i>A<sub>x</sub></i><sup>2</sup> + <i>A<sub>y</sub></i><sup>2</sup>) =', 5, { traps:[ { v:Ax + Ay, msg:'Square, add, then take the square root.' } ] })
        ],
        hint:'<i>A<sub>x</sub></i> = <i>A</i> cos θ, <i>A<sub>y</sub></i> = <i>A</i> sin θ when θ is measured from +<i>x</i>.',
        wrap:'<p><b><i>A</i></b> = 4.33 <b>î</b> + 2.50 <b>ĵ</b>. Each component is smaller than the magnitude, and both are positive in quadrant I.</p>' }; })(),
      { tab:'From +y', title:'Components from an angle with the y axis',
        given:'<p><b><i>B</i></b> has magnitude 4.00 and points 35.0° from the +<i>y</i> axis, tilted toward −<i>x</i>.</p>',
        fig:function(){ return vecFig([{ x:Bx, y:By, col:'--mt-c', lab:'B', comps:true, clab:[SB('B','x'), SB('B','y')], ang:{ a1:90, a2:90 + 35, lab:'35°', r:46, off:14 } }], 34,
          'Vector B of magnitude 4.00 pointing up and to the left, at 35 degrees from the positive y axis, with dashed component lines.', { C:[200, 170], H:200 }); },
        fields:[
          num('<i>B<sub>x</sub></i> =', Bx, { traps:[ { v:-Bx, msg:'The vector tilts toward −<i>x</i>: the <i>x</i> component is negative.' }, { v:-By, msg:'The 35° angle is measured from <i>y</i>, so the <i>x</i> component is opposite it: sine, not cosine.' } ] }),
          num('<i>B<sub>y</sub></i> =', By, { traps:[ { v:-Bx, msg:'The 35° angle is next to the <i>y</i> axis, so <i>B<sub>y</sub></i> uses cosine.' } ] })
        ],
        hint:'The component along the axis the angle is measured from uses cosine. Then attach the sign from the picture.',
        wrap:'<p><b><i>B</i></b> = −2.29 <b>î</b> + 3.28 <b>ĵ</b>. Same as using 125° from +<i>x</i>: 4.00 cos 125° = −2.29 and 4.00 sin 125° = 3.28. Either way works; just stay consistent.</p>' },
      { tab:'Add them', title:'Adding vectors by components',
        given:'<p><b><i>R</i></b> = <b><i>A</i></b> + <b><i>B</i></b>, with <b><i>A</i></b> and <b><i>B</i></b> from the previous two items.</p>',
        fig:function(){ return vecFig([{ x:Ax, y:Ay, col:'--mt-a', lab:'A', mid:true }, { x:Bx, y:By, col:'--mt-c', lab:'B', from:[Ax, Ay], mid:true }, { x:Rx, y:Ry, col:'--mt-d', lab:'R', comps:true }], 26,
          'Head-to-tail addition: A from the origin, B starting at the tip of A, and the resultant R from the origin to the tip of B, with its components dashed.', { C:[150, 190], H:220 }); },
        fields:[
          num('<i>R<sub>x</sub></i> =', Rx, { traps:[ { v:Ax - Bx, msg:'Add the components with their signs: <i>B<sub>x</sub></i> is negative.' } ] }),
          num('<i>R<sub>y</sub></i> =', Ry),
          num('Magnitude <i>R</i> =', Rm, { traps:[ { v:9, msg:'Magnitudes do not add (5.00 + 4.00) unless the vectors are parallel. Use the components.' } ] }),
          num('Direction, counterclockwise from +<i>x</i>:', Rang, { unit:DEG })
        ],
        hint:'Add <i>x</i> with <i>x</i> and <i>y</i> with <i>y</i>. Then <i>R</i> = √(<i>R<sub>x</sub></i><sup>2</sup> + <i>R<sub>y</sub></i><sup>2</sup>) and θ = tan<sup>−1</sup>(<i>R<sub>y</sub></i>/<i>R<sub>x</sub></i>) (quadrant I here, so no correction).',
        wrap:'<p><b><i>R</i></b> = 2.04 <b>î</b> + 5.78 <b>ĵ</b>: <b><i>R</i> = 6.13 at 70.6°</b>, less than 5.00 + 4.00 because the vectors partly point in different directions.</p>' },
      { tab:'Incline', title:'Weight components on an incline',
        given:'<p>A 2.00 kg box rests on a 25.0° incline. <span class="utm"><i>g</i> = 9.80 m/s<sup>2</sup></span>. Tilted axes: <i>x</i> along the incline, <i>y</i> perpendicular to it.</p>',
        fig:function(){
          var s = '', A = [14, 200], th = 25, L = 318, T = P(A, th, L), B = [T[0], A[1]];
          s += poly([A, B, T], 'fill:#e9d9a6;stroke:#8a7440;stroke-width:1');
          s += arc(A, 60, 0, th, '25.0°', { off:22, size:11 });
          var c = P(A, th, 190), up = th + 90, box = [P(c, th, -26), P(c, th, 26), P(P(c, th, 26), up, 34), P(P(c, th, -26), up, 34)];
          s += poly(box, 'fill:var(--ut-info);fill-opacity:.5;stroke:var(--ut-info)');
          var m = P(c, up, 17), Lw = 96;
          s += arw(m, [m[0], m[1] + Lw], '--mt-d', 2.4) + tx([m[0] + 6, m[1] + Lw + 8], 'mg', { anchor:'start', col:'--mt-d', size:13 });
          var e = [m[0], m[1] + Lw], par = P(m, th + 180, Lw * Math.sin(th * R)), perp = P(m, th - 90, Lw * Math.cos(th * R));
          s += ln(par, e, '--ut-muted', 1, '4 3') + ln(perp, e, '--ut-muted', 1, '4 3') + arw(m, par, '--mt-a', 2) + arw(m, perp, '--mt-b', 2);
          s += tx([par[0] - 6, par[1] - 4], 'mg sin θ', { anchor:'end', col:'--mt-a', size:12 }) + tx([perp[0] + 8, perp[1] - 4], 'mg cos θ', { anchor:'start', col:'--mt-b', size:12 });
          return svg(340, 214, 'A box on a 25 degree incline. Its weight mg points straight down. It is split into a component mg sin theta down along the incline and a component mg cos theta into the incline, perpendicular to the surface.', s); },
        fields:[
          num('Weight <i>mg</i>:', Wt, { unit:'N' }),
          num('Component along the incline (down the slope):', Wpar, { unit:'N', traps:[ { v:Wperp, msg:'That is the perpendicular component. The angle between <i>mg</i> and the −<i>y</i> axis is θ, so the component along the slope is opposite θ: <i>mg</i> sin θ.' } ] }),
          num('Component perpendicular to the incline:', Wperp, { unit:'N', traps:[ { v:Wpar, msg:'Perpendicular to the surface is adjacent to θ (between <i>mg</i> and −<i>y</i>): <i>mg</i> cos θ.' } ] })
        ],
        hint:'From Trig Tutorial 1: the angle between the weight and the −<i>y</i> axis equals the incline angle θ.',
        wrap:'<p><b>8.28 N</b> down the slope and 17.8 N into the surface (check: √(8.28<sup>2</sup> + 17.8<sup>2</sup>) = 19.6 N). On a frictionless incline the box accelerates at <i>g</i> sin θ = 4.14 m/s<sup>2</sup>, and the normal force is <i>mg</i> cos θ.</p>' }
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
