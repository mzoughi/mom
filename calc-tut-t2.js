/* =====================================================================
   CALCULUS TUTORIAL 2 — INTEGRALS IN PHYSICS
   (calc-tut-t2.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: anti-derivatives (definite integrals, a to v to x, braking)
   Stage 2: integrals as areas and sums (Riemann sums, signed area, RMS)
   Stage 3: integrals in physics (spring work, non-uniform rod, moment of inertia, U from F)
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
  var vr = function(t){ return 0.5 * t * t; };
  function leftSum(N){ var d = 3 / N, s = 0; for (var i = 0; i < N; i++) s += vr(i * d) * d; return s; }
  function riemannFig(N){
    var p = plot({ x0:40, y0:16, w:270, h:170, xmin:0, xmax:3.3, ymin:0, ymax:4.8 }), s = '', d = 3 / N;
    s += p.axes([1, 2, 3], [1, 2, 3, 4], 't (s)', 'v (m/s)');
    for (var i = 0; i < N; i++){ var a = p.pt(i * d, vr(i * d)), b = p.pt((i + 1) * d, 0); s += rect(a[0], a[1], b[0] - a[0], b[1] - a[1], 'fill:var(--mt-e);fill-opacity:.35;stroke:var(--mt-e);stroke-width:.8'); }
    s += p.curve(vr, '--mt-a', 2.2, 0, 3);
    return svg(340, 212, 'Graph of v = 0.500 t squared from 0 to 3 s with ' + N + ' left-endpoint rectangles of width ' + d.toFixed(3) + ' s under it. Each rectangle uses the height at its left edge, so the rectangles sit below the rising curve. Their total area is ' + leftSum(N).toFixed(3) + ' m; the exact area is 4.50 m.', s);
  }
  function signedFig(){
    var f = function(t){ return 4 - 2 * t; }, p = plot({ x0:40, y0:16, w:270, h:170, xmin:0, xmax:4.4, ymin:-4.6, ymax:4.6 }), s = '';
    s += p.area(f, 0, 4, '--mt-b', '--mt-d') + p.axes([1, 2, 3, 4], [-4, -2, 2, 4], 't (s)', 'v (m/s)') + p.curve(f, '--mt-a', 2.2, 0, 4);
    s += tx(p.pt(0.65, 1.2), '+', { size:20, it:false, bold:true, col:'--mt-b' }) + tx(p.pt(3.35, -1.2), '−', { size:22, it:false, bold:true, col:'--mt-d' });
    return svg(340, 212, 'Graph of v = 4.00 − 2.00 t from 0 to 4 s. From 0 to 2 s the velocity is positive and the triangle between the line and the time axis is shaded green (positive area). From 2 to 4 s the velocity is negative and the triangle below the axis is shaded red (negative area). The two triangles have equal size.', s);
  }
  function sinFig(){
    var p = plot({ x0:34, y0:16, w:240, h:150, xmin:0, xmax:7, ymin:-1.15, ymax:1.15 }), s = '';
    s += p.axes([], [-1, 0.5, 1], 'ωt', '');
    [[Math.PI, 'π'], [2 * Math.PI, '2π']].forEach(function(k){ s += ln([p.X(k[0]), p.Y(0) - 3], [p.X(k[0]), p.Y(0) + 3], '--ut-muted', 1) + sm([p.X(k[0]), p.Y(0) + 11], k[1], {}); });
    s += p.curve(Math.sin, '--mt-a', 1.6, 0, 2 * Math.PI, '5 3') + p.curve(function(x){ return Math.sin(x) * Math.sin(x); }, '--mt-c', 2.2, 0, 2 * Math.PI);
    s += ln(p.pt(0, 0.5), p.pt(2 * Math.PI, 0.5), '--mt-e', 1.2, '4 3') + sm([p.X(2 * Math.PI) + 4, p.Y(0.5)], 'average ½', { anchor:'start', col:'--mt-e' });
    s += sm([34, 186], 'dashed: sin ωt\u2003solid: sin² ωt', { anchor:'start' });
    return svg(340, 196, 'Over one period, sin omega t (dashed) has equal areas above and below the axis, so its average is zero. sin squared omega t (solid) is never negative, oscillates between 0 and 1, and is symmetric about the level one half, which is its average.', s);
  }
  function springFig(){
    var F = function(x){ return 200 * x; }, p = plot({ x0:44, y0:16, w:260, h:160, xmin:0, xmax:0.33, ymin:0, ymax:66 }), s = '';
    s += p.area(F, 0, 0.15, '--mt-b') + p.area(F, 0.15, 0.30, '--mt-c') + p.axes([0.15, 0.3], [30, 60], 'x (m)', 'F (N)') + p.curve(F, '--mt-a', 2.2, 0, 0.32);
    s += sm(p.pt(0.105, 7), 'W₁', { size:12, col:'--ut-text' }) + sm(p.pt(0.24, 20), 'W₂', { size:12, col:'--ut-text' });
    return svg(340, 204, 'Graph of the applied force F = 200 x for a spring, a straight line through the origin, from 0 to 0.30 m where F = 60 N. The area under the line from 0 to 0.15 m is a small triangle labelled W1; the area from 0.15 to 0.30 m is a larger trapezoid labelled W2.', s);
  }
  function rodFig(){
    var s = '', x0 = 30, x1 = 310, y = 50, n = 28, i;
    for (i = 0; i < n; i++){ var f = (0.5 + 2 * 1.2 * (i + 0.5) / n) / 2.9; s += rect(x0 + (x1 - x0) * i / n, y, (x1 - x0) / n + 0.6, 26, 'fill:var(--mt-a);fill-opacity:' + (0.1 + 0.8 * f).toFixed(2) + ';stroke:none'); }
    s += rect(x0, y, x1 - x0, 26, 'fill:none;stroke:var(--ut-text);stroke-width:1.2');
    var xi = x0 + (x1 - x0) * 0.62; s += rect(xi, y - 4, 10, 34, 'fill:none;stroke:var(--mt-d);stroke-width:1.6') + tx([xi + 5, y - 13], 'dm = λ dx', { size:12, col:'--mt-d' });
    s += arw([x0, y + 44], [x1 + 14, y + 44], '--ut-muted', 1.1) + sm([x0, y + 56], '0', {}) + sm([x1, y + 56], '1.20 m', {}) + tx([x1 + 16, y + 34], 'x', { anchor:'end', size:13 });
    s += sm([x0, y - 12], 'λ = 0.500 kg/m', { anchor:'start' }) + sm([x1, y - 26], 'λ = 2.90 kg/m', { anchor:'end' });
    return svg(340, 120, 'A rod 1.20 m long lying along the x axis, shaded darker toward the right because its linear density increases from 0.500 kg/m at x = 0 to 2.90 kg/m at x = 1.20 m. A thin slice of length dx has mass dm = lambda dx.', s);
  }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var INT_RULE =
    EQ('∫<i>x<sup>n</sup></i> <i>dx</i> = ' + fr('<i>x</i><sup><i>n</i>+1</sup>', '<i>n</i> + 1') + ' + <i>C</i>\u2003(<i>n</i> ≠ −1)\u2003\u2003∫' + fr('<i>dx</i>', '<i>x</i>') + ' = ln|<i>x</i>| + <i>C</i>')
    + '<ul><li>∫e<sup><i>kx</i></sup><i>dx</i> = e<sup><i>kx</i></sup>/<i>k</i>,\u2003∫cos(<i>kx</i>)<i>dx</i> = sin(<i>kx</i>)/<i>k</i>,\u2003∫sin(<i>kx</i>)<i>dx</i> = −cos(<i>kx</i>)/<i>k</i> (radians).</li>'
    + '<li><b>Definite integral:</b> ∫<sub><i>a</i></sub><sup><i>b</i></sup> <i>f dx</i> = <i>F</i>(<i>b</i>) − <i>F</i>(<i>a</i>), where <i>F</i> ′ = <i>f</i>. The constant <i>C</i> cancels.</li>'
    + '<li><b>Motion:</b> <i>v</i>(<i>t</i>) = <i>v</i><sub>0</sub> + ∫<sub>0</sub><sup><i>t</i></sup> <i>a dt</i>,\u2003<i>x</i>(<i>t</i>) = <i>x</i><sub>0</sub> + ∫<sub>0</sub><sup><i>t</i></sup> <i>v dt</i>. The initial values fix the constants.</li>'
    + '<li>Check any anti-derivative by differentiating it.</li></ul>';
  var AREA_RULE =
    '<ul><li>∫<sub><i>a</i></sub><sup><i>b</i></sup> <i>f dx</i> is the <b>signed area</b> between the graph and the horizontal axis: area below the axis counts as negative.</li>'
    + '<li>It is the limit of a sum: chop [<i>a</i>, <i>b</i>] into <i>N</i> strips of width Δ<i>x</i>, add <i>f</i>(<i>x<sub>i</sub></i>)Δ<i>x</i>, let <i>N</i> → ∞.</li>'
    + '<li>Displacement = ∫<i>v dt</i> (signed). Distance traveled = ∫|<i>v</i>| <i>dt</i>.</li>'
    + '<li>Average value: <i>f</i><sub>avg</sub> = ' + fr('1', '<i>b</i> − <i>a</i>') + '∫<sub><i>a</i></sub><sup><i>b</i></sup> <i>f dx</i>.</li>'
    + '<li>sin<sup>2</sup>θ = ½(1 − cos 2θ),\u2003cos<sup>2</sup>θ = ½(1 + cos 2θ).</li></ul>';
  var PHYS_RULE =
    '<p><b>Recipe:</b> chop the object or path into small pieces, write what <b>one piece</b> contributes, add them all up (integrate) with the right limits.</p>'
    + '<ul><li>Work by a varying force: <i>W</i> = ∫<i>F dx</i>.</li>'
    + '<li>Mass of a rod with linear density <i>λ</i>(<i>x</i>): <i>dm</i> = <i>λ dx</i>, <i>M</i> = ∫<i>λ dx</i>.</li>'
    + '<li>Center of mass: <i>x</i><sub>cm</sub> = ' + fr('1', '<i>M</i>') + '∫<i>x dm</i>.</li>'
    + '<li>Moment of inertia: <i>I</i> = ∫<i>r</i><sup>2</sup> <i>dm</i> (<i>r</i> = distance from the axis).</li>'
    + '<li>Potential energy from a force: <i>U</i>(<i>x</i>) = −∫<i>F dx</i>; Δ<i>U</i> = −<i>W</i><sub>by the force</sub>.</li></ul>';

  /* ---------------- numbers ---------------- */
  var Mrod = 0.5 * 1.2 + 1.2 * 1.2, Mx = 0.25 * 1.44 + 2 / 3 * 1.728, xcm = Mx / Mrod;

  var TUT = {
    id:'ci2', grade:'sf', challenge:true, title:'Calculus Tutorial 2: Integrals in physics',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'Anti-derivatives',
      subtitle:'Integration runs the derivative backwards: from acceleration back to velocity, and from velocity back to position.',
      instr:INSTR, ruleTitle:'Integration rules', rule:INT_RULE,
      doneMsg:'You can undo derivatives. Next: what an integral means as an area and as a sum.',
      items:[
      { tab:'Definite integrals', title:'Evaluating definite integrals',
        given:'<p>Find an anti-derivative <i>F</i>, then compute <i>F</i>(upper) − <i>F</i>(lower).</p>',
        instr:'Three significant figures (exact values such as 9 can be typed as they are).',
        fields:[
          num('∫<sub>0</sub><sup>3</sup> <i>x</i><sup>2</sup> <i>dx</i> =', 9, { traps:[ { v:27, msg:'Divide by the new power: <i>x</i><sup>3</sup>/3.' }, { v:6, msg:'That is the derivative of <i>x</i><sup>2</sup> at 3. Integrate: raise the power and divide.' } ] }),
          num('∫<sub>1</sub><sup>2</sup> (3<i>t</i><sup>2</sup> − 2<i>t</i>) <i>dt</i> =', 4, { traps:[ { v:7, msg:'Do not forget the −2<i>t</i> term: its anti-derivative is −<i>t</i><sup>2</sup>.' } ] }),
          num('∫<sub>1</sub><sup>4</sup> <i>dx</i>/<i>x</i> =', Math.log(4), { traps:[ { v:Math.log(4) / Math.LN10, msg:'The anti-derivative of 1/<i>x</i> is the <b>natural</b> log, ln.' } ] }),
          num('∫<sub>0</sub><sup>π/2</sup> cos θ <i>dθ</i> =', 1, { traps:[ { v:Math.sin(Math.PI / 2 * R), msg:RADMODE }, { v:Math.sin(90), msg:'The upper limit is π/2 ≈ 1.571 rad, not 90.' } ] })
        ],
        hint:['Power rule backwards: <i>x<sup>n</sup></i> → <i>x</i><sup><i>n</i>+1</sup>/(<i>n</i> + 1).', 'For the second: <i>F</i>(<i>t</i>) = <i>t</i><sup>3</sup> − <i>t</i><sup>2</sup>, so <i>F</i>(2) − <i>F</i>(1) = 4 − 0.'],
        wrap:'<p>9, 4, ln 4 = 1.39, and 1. Any constant <i>C</i> added to <i>F</i> cancels in <i>F</i>(<i>b</i>) − <i>F</i>(<i>a</i>), which is why definite integrals never carry one.</p>' },
      { tab:'a → v → x', title:'From acceleration to position',
        given:'<p class="utm"><i>a</i>(<i>t</i>) = 6.00<i>t</i> (m/s<sup>2</sup>),\u2003<i>v</i>(0) = 2.00 m/s,\u2003<i>x</i>(0) = 0</p>',
        fields:[
          ch('<i>v</i>(<i>t</i>) =', [['a', '2.00 + 3.00t²'], ['b', '3.00t²'], ['c', '6.00 + 2.00t']], 'a', { fb:{ b:'Add the initial velocity: the constant of integration is <i>v</i>(0) = 2.00 m/s.', c:'That is not an anti-derivative of 6.00<i>t</i>; differentiate it to check.' } }),
          num('<i>v</i>(2.00 s) =', 14, { unit:'m/s', traps:[ { v:12, msg:'Add <i>v</i><sub>0</sub> = 2.00 m/s.' }, { v:12 * 2, msg:'The acceleration is not constant: integrate 6.00<i>t</i> (do not use <i>v</i> = <i>v</i><sub>0</sub> + <i>at</i>).' } ] }),
          num('<i>x</i>(2.00 s) =', 12, { unit:'m', traps:[ { v:8, msg:'∫(2.00 + 3.00<i>t</i><sup>2</sup>)<i>dt</i> = 2.00<i>t</i> + <i>t</i><sup>3</sup>: include the 2.00<i>t</i> term.' }, { v:28, msg:'That is <i>v</i>(2.00) × 2.00 s. The velocity changes, so integrate.' } ] }),
          num('Average velocity over the first 2.00 s:', 6, { unit:'m/s', traps:[ { v:8, msg:'The average of the initial and final velocities only works for constant acceleration. Use Δ<i>x</i>/Δ<i>t</i>.' } ] })
        ],
        hint:'Each integration adds a constant; use <i>v</i>(0) for the first and <i>x</i>(0) for the second.',
        wrap:'<p><i>v</i>(<i>t</i>) = 2.00 + 3.00<i>t</i><sup>2</sup>, <i>x</i>(<i>t</i>) = 2.00<i>t</i> + <i>t</i><sup>3</sup>: <b>14.0 m/s</b> and <b>12.0 m</b> at 2.00 s. The constant-acceleration formulas do not apply here; integration always does.</p>' },
      { tab:'Braking', title:'Constant acceleration, by integration',
        given:'<p>A car moving at 25.0 m/s brakes with a constant acceleration of −5.00 m/s<sup>2</sup>. Integrating: <span class="utm"><i>v</i> = 25.0 − 5.00<i>t</i>,\u2003<i>x</i> = 25.0<i>t</i> − 2.50<i>t</i><sup>2</sup></span>.</p>',
        fields:[
          num('Time to stop:', 5, { unit:'s' }),
          num('Stopping distance:', 62.5, { unit:'m', traps:[ { v:125, msg:'<i>x</i> = 25.0<i>t</i> − 2.50<i>t</i><sup>2</sup>: do not forget the second term.' }, { v:187.5, msg:'The acceleration is negative: subtract.' } ] }),
          num('Distance covered in the last second before stopping:', 2.5, { unit:'m', traps:[ { v:12.5, msg:'That is an average over all 5 s. Compute <i>x</i>(5.00) − <i>x</i>(4.00).' } ] })
        ],
        hint:'Stops when <i>v</i> = 0. Last second: <i>x</i>(5.00 s) − <i>x</i>(4.00 s).',
        wrap:'<p>5.00 s, <b>62.5 m</b>, and only 2.50 m in the final second (versus 22.5 m in the first): most of the stopping distance is covered while the car is still fast.</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Integrals as areas and sums',
      subtitle:'An integral adds up many small contributions. On a graph, it is the area under the curve, and that area has a sign.',
      instr:INSTR, ruleTitle:'Area and averages', rule:AREA_RULE,
      doneMsg:'You can read integrals as areas and sums. Last stage: building integrals for physical quantities.',
      items:[
      (function(){ var e = explore({ tag:'rie', v0:3, lo:1, hi:40, step:1, label:'Explore: number of rectangles <i>N</i>', draw:riemannFig,
          fmt:function(v){ return String(v); }, read:function(v){ return 'sum of areas = ' + leftSum(v).toFixed(4) + ' m\u2003(exact: 4.5000 m)'; }, note:'Does the sum ever exceed 4.50 m? Why?' });
        return { tab:'Riemann sums', title:'From rectangles to the exact area',
        given:'<p>A velocity <span class="utm"><i>v</i>(<i>t</i>) = 0.500<i>t</i><sup>2</sup></span> (m/s) from 0 to 3.00 s. Each rectangle uses <i>v</i> at its <b>left</b> edge.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('Sum with <i>N</i> = 3 (Δ<i>t</i> = 1.00 s):', leftSum(3), { unit:'m', traps:[ { v:0.5 * (1 + 4 + 9), msg:'Left edges: use <i>t</i> = 0, 1, 2, not 1, 2, 3.' } ] }),
          num('Sum with <i>N</i> = 6 (Δ<i>t</i> = 0.500 s):', leftSum(6), { unit:'m' }),
          num('Exact displacement, ∫<sub>0</sub><sup>3</sup> 0.500<i>t</i><sup>2</sup> <i>dt</i>:', 4.5, { unit:'m', traps:[ { v:13.5, msg:'Divide by 3: ∫<i>t</i><sup>2</sup><i>dt</i> = <i>t</i><sup>3</sup>/3.' } ] }),
          ch('The left sums are below the exact value because\u2026', [['a', 'v increases, so each rectangle is shorter than the curve over its width'], ['b', 'the rectangles are too wide'], ['c', 'v is negative']], 'a', { fb:{ b:'Narrower rectangles shrink the error, but its sign comes from the curve rising.', c:'<i>v</i> ≥ 0 here.' } })
        ],
        hint:'<i>N</i> = 3: Δ<i>t</i>[<i>v</i>(0) + <i>v</i>(1) + <i>v</i>(2)]. <i>N</i> = 6: 0.500[<i>v</i>(0) + <i>v</i>(0.5) + … + <i>v</i>(2.5)].',
        wrap:'<p>2.50 m, 3.44 m, … → <b>4.50 m</b>. The integral is what the sum becomes when the strips are infinitely thin, and the anti-derivative gives it exactly without adding anything up.</p>' }; })(),
      { tab:'Signed area', title:'Displacement versus distance',
        given:'<p class="utm"><i>v</i>(<i>t</i>) = 4.00 − 2.00<i>t</i>\u2003(m/s), from 0 to 4.00 s</p>',
        fig:function(){ return signedFig(); },
        fields:[
          num('∫<sub>0</sub><sup>2</sup> <i>v dt</i> =', 4, { unit:'m' }),
          num('∫<sub>2</sub><sup>4</sup> <i>v dt</i> =', -4, { unit:'m', traps:[ { v:4, msg:'The area is below the axis: the object moves backward, so the integral is negative.' } ] }),
          num('Displacement from 0 to 4.00 s:', 0, { unit:'m', traps:[ { v:8, msg:'Displacement adds the signed areas: 4.00 + (−4.00).' } ] }),
          num('Total distance traveled:', 8, { unit:'m', traps:[ { v:0, msg:'Distance counts every metre, forward or back: ∫|<i>v</i>|<i>dt</i>.' } ] })
        ],
        hint:'The velocity changes sign at <i>t</i> = 2.00 s. Integrate each part separately.',
        wrap:'<p>+4.00 m out and −4.00 m back: <b>displacement 0</b>, <b>distance 8.00 m</b>. Whenever <i>v</i> changes sign, split the integral there.</p>' },
      { tab:'RMS', title:'Average value and RMS',
        given:'<p>A wall outlet: <span class="utm"><i>V</i>(<i>t</i>) = <i>V</i><sub>0</sub> sin(<i>ωt</i>)</span>, with <span class="utm"><i>V</i><sub>0</sub> = 170 V</span>.</p>',
        fig:function(){ return sinFig(); },
        fields:[
          num('Average of <i>V</i> over one period:', 0, { unit:'V', traps:[ { v:170 * 2 / Math.PI, msg:'That is the average over half a period. Over a full period the negative half cancels the positive half.' } ] }),
          num('Average of sin<sup>2</sup>(<i>ωt</i>) over one period:', 0.5, { traps:[ { v:0, msg:'sin<sup>2</sup> is never negative, so its average cannot be 0. Use sin<sup>2</sup> = ½(1 − cos 2<i>ωt</i>).' }, { v:1, msg:'sin<sup>2</sup> reaches 1 only at the peaks.' } ] }),
          num('<i>V</i><sub>rms</sub> = √(average of <i>V</i><sup>2</sup>) =', 170 / Math.SQRT2, { unit:'V', traps:[ { v:85, msg:'Take the square root of the average: <i>V</i><sub>0</sub>√½ = <i>V</i><sub>0</sub>/√2.' } ] })
        ],
        hint:'Average of sin<sup>2</sup> = (1/<i>T</i>)∫<sub>0</sub><sup><i>T</i></sup> ½(1 − cos 2<i>ωt</i>)<i>dt</i>: the cosine integrates to zero over whole periods.',
        wrap:'<p>Average <i>V</i> = 0, average sin<sup>2</sup> = ½, so <b><i>V</i><sub>rms</sub> = 120 V</b>: the “120 V” printed on outlets is an RMS value. The same ½ gives the average power of any wave.</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Integrals in physics',
      subtitle:'When a force, a density or a distance varies, chop the problem into pieces small enough to be uniform, then integrate.',
      instr:INSTR, ruleTitle:'Building integrals', rule:PHYS_RULE,
      doneMsg:'',
      items:[
      { tab:'Spring work', title:'Work done by a varying force',
        given:'<p>A spring with <span class="utm"><i>k</i> = 200 N/m</span> is stretched by pulling with <span class="utm"><i>F</i> = <i>kx</i></span>.</p>',
        fig:function(){ return springFig(); },
        fields:[
          num('Work to stretch it from 0 to 0.150 m, ∫<i>kx dx</i>:', 2.25, { unit:'J', traps:[ { v:200 * 0.15 * 0.15, msg:'The force is not constant: ∫<sub>0</sub><sup>0.150</sup> <i>kx dx</i> = ½<i>k</i>(0.150)<sup>2</sup>, a triangle, not a rectangle.' } ] }),
          num('Work to stretch it further, from 0.150 m to 0.300 m:', 6.75, { unit:'J', traps:[ { v:2.25, msg:'The second 0.150 m needs a larger force: ½<i>k</i>(0.300<sup>2</sup> − 0.150<sup>2</sup>).' }, { v:9, msg:'That is the total from 0. Subtract the first 2.25 J.' } ] })
        ],
        hint:'∫<sub><i>a</i></sub><sup><i>b</i></sup> <i>kx dx</i> = ½<i>k</i>(<i>b</i><sup>2</sup> − <i>a</i><sup>2</sup>): the area under the <i>F</i>–<i>x</i> line.',
        wrap:'<p>2.25 J, then <b>6.75 J</b>: three times as much for the same extra stretch. This integral is where ½<i>kx</i><sup>2</sup> comes from.</p>' },
      { tab:'Non-uniform rod', title:'Mass and center of mass of a non-uniform rod',
        given:'<p>A 1.20 m rod has linear density <span class="utm"><i>λ</i>(<i>x</i>) = 0.500 + 2.00<i>x</i></span> (kg/m, <i>x</i> in m from the left end).</p>',
        fig:function(){ return rodFig(); },
        fields:[
          num('Mass <i>M</i> = ∫<sub>0</sub><sup>1.20</sup> <i>λ dx</i>:', Mrod, { unit:'kg', traps:[ { v:(0.5 + 2.4) * 1.2, msg:'<i>λ</i>(1.20) × 1.20 assumes the whole rod is as dense as its right end. Integrate.' }, { v:0.5 * 1.2, msg:'Include the 2.00<i>x</i> part: ∫2.00<i>x dx</i> = <i>x</i><sup>2</sup>.' } ] }),
          num('∫<sub>0</sub><sup>1.20</sup> <i>x λ dx</i>:', Mx, { unit:'kg·m' }),
          num('<i>x</i><sub>cm</sub>:', xcm, { unit:'m', traps:[ { v:0.6, msg:'The middle is the center of mass only for a uniform rod. This one is heavier on the right.' } ] })
        ],
        hint:['∫(0.500 + 2.00<i>x</i>)<i>dx</i> = 0.500<i>x</i> + <i>x</i><sup>2</sup>.', '∫<i>x</i>(0.500 + 2.00<i>x</i>)<i>dx</i> = 0.250<i>x</i><sup>2</sup> + (2/3)<i>x</i><sup>3</sup>.'],
        wrap:'<p><i>M</i> = 2.04 kg, <b><i>x</i><sub>cm</sub> = 0.741 m</b>: right of center (0.600 m), toward the denser end, as it should be.</p>' },
      { tab:'Moment of inertia', title:'Moments of inertia by integration',
        given:'<p>A uniform rod: <span class="utm"><i>M</i> = 1.20 kg, <i>L</i> = 0.800 m</span>, <span class="utm"><i>dm</i> = (<i>M</i>/<i>L</i>)<i>dx</i></span>. A uniform disk: <span class="utm"><i>M</i> = 2.00 kg, <i>R</i> = 0.250 m</span>.</p>',
        fields:[
          num('Rod about its center, ∫<sub>−<i>L</i>/2</sub><sup><i>L</i>/2</sup> <i>x</i><sup>2</sup>(<i>M</i>/<i>L</i>)<i>dx</i> = <i>ML</i><sup>2</sup>/12:', 1.2 * 0.64 / 12, { unit:'kg·m<sup>2</sup>', traps:[ { v:1.2 * 0.64 / 3, msg:'That is about the end (limits 0 to <i>L</i>).' } ] }),
          num('Rod about one end, ∫<sub>0</sub><sup><i>L</i></sup> <i>x</i><sup>2</sup>(<i>M</i>/<i>L</i>)<i>dx</i> = <i>ML</i><sup>2</sup>/3:', 1.2 * 0.64 / 3, { unit:'kg·m<sup>2</sup>', traps:[ { v:1.2 * 0.64 / 12, msg:'With the axis at the end, the limits are 0 to <i>L</i>: more mass is far from the axis.' } ] }),
          num('Disk about its axis (rings of mass <i>dm</i> = <i>σ</i>2π<i>r dr</i>), <i>MR</i><sup>2</sup>/2:', 0.0625, { unit:'kg·m<sup>2</sup>', traps:[ { v:0.125, msg:'<i>MR</i><sup>2</sup> is a hoop (all mass at <i>R</i>). A disk has mass closer in: ½<i>MR</i><sup>2</sup>.' } ] })
        ],
        hint:'∫<i>x</i><sup>2</sup><i>dx</i> = <i>x</i><sup>3</sup>/3. From −<i>L</i>/2 to <i>L</i>/2 that gives <i>L</i><sup>3</sup>/12; from 0 to <i>L</i>, <i>L</i><sup>3</sup>/3.',
        wrap:'<p>0.0640, <b>0.256</b> (four times larger) and 0.0625 kg·m<sup>2</sup>. Same object, different axis, different <i>I</i>: moving mass away from the axis makes an object harder to spin.</p>' },
      { tab:'Potential energy', title:'Potential energy from a force',
        given:'<p>A force <span class="utm"><i>F</i>(<i>x</i>) = −3.00<i>x</i><sup>2</sup></span> (N, <i>x</i> in m) acts along <i>x</i>. <span class="utm"><i>U</i>(<i>x</i>) = −∫<i>F dx</i></span>.</p>',
        fields:[
          ch('<i>U</i>(<i>x</i>) =', [['a', 'x³ + C'], ['b', '−x³ + C'], ['c', '−6.00x + C']], 'a', { fb:{ b:'<i>U</i> = <b>−</b>∫<i>F dx</i> = −∫(−3.00<i>x</i><sup>2</sup>)<i>dx</i>: the two minus signs cancel.', c:'That is the derivative of <i>F</i>. Integrate instead.' } }),
          num('Δ<i>U</i> from <i>x</i> = 0 to <i>x</i> = 2.00 m:', 8, { unit:'J', traps:[ { v:-8, msg:'Δ<i>U</i> = −∫<i>F dx</i>, and ∫<i>F dx</i> = −8.00 J here.' } ] }),
          num('Work done <i>by the force</i> over the same move:', -8, { unit:'J', traps:[ { v:8, msg:'The force points toward −<i>x</i> while the object moves toward +<i>x</i>: negative work. <i>W</i> = −Δ<i>U</i>.' } ] })
        ],
        hint:'∫(−3.00<i>x</i><sup>2</sup>)<i>dx</i> = −<i>x</i><sup>3</sup>. Then put in the limits.',
        wrap:'<p><i>U</i> = <i>x</i><sup>3</sup> + <i>C</i>, Δ<i>U</i> = <b>+8.00 J</b>, <i>W</i> = −8.00 J. Going back: <i>F</i> = −<i>dU</i>/<i>dx</i> = −3.00<i>x</i><sup>2</sup> ✓. Force and potential energy are a derivative/integral pair.</p>' }
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
