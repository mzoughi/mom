/* =====================================================================
   ALGEBRA TUTORIAL — EQUATIONS, SYSTEMS, EXPONENTS AND LOGARITHMS
   (alg-tut-t1.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: solving for a variable (kinematics, unknown in a denominator, roots, inequalities)
   Stage 2: quadratics (projectile with two roots) and systems (Atwood machine, 3 x 3 with Cramer)
   Stage 3: exponents and logarithms (powers of ten, logs, decibels, half-life)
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
  var y0b = 1.50, v0b = 12.0, gb = 9.80;
  function yb(t){ return y0b + v0b * t - 0.5 * gb * t * t; }
  function roots(h){ var d = v0b * v0b - 2 * gb * (h - y0b); if (d < 0) return null; var r = Math.sqrt(d); return [(v0b - r) / gb, (v0b + r) / gb]; }
  function projFig(h){
    var p = plot({ x0:40, y0:18, w:270, h:170, xmin:0, xmax:2.8, ymin:0, ymax:10 }), s = '', rt = roots(h);
    s += p.axes([0.5, 1, 1.5, 2, 2.5], [2, 4, 6, 8, 10], 't (s)', 'y (m)');
    s += p.curve(yb, '--mt-a', 2.2, 0, 2.5682);
    s += ln(p.pt(0, h), p.pt(2.8, h), '--mt-e', 1.4, '6 4') + sm([p.X(2.8), p.Y(h) - 8], 'y = ' + h.toFixed(2) + ' m', { anchor:'end', col:'--mt-e', size:10 });
    if (rt) rt.forEach(function(t){ if (t >= 0) s += ln(p.pt(t, h), p.pt(t, 0), '--mt-e', 1, '2 3') + dot(p.pt(t, h), 4.5, '--mt-d'); });
    return svg(340, 214, 'Graph of the height y = 1.50 + 12.0 t − 4.90 t squared from t = 0 until the ball lands at about 2.57 s, peaking near 8.85 m at 1.22 s. A dashed horizontal line marks the height ' + h.toFixed(2) + ' m; ' + (rt ? 'it crosses the curve where the quadratic has real solutions.' : 'it is above the peak, so the quadratic has no real solution.'), s);
  }
  function atwoodFig(){
    var s = '', c = [170, 40], r = 22;
    s += rect(100, 8, 140, 8, 'fill:#c2c8cf;stroke:#5d6670') + ln([170, 16], c, '--ut-text', 2);
    s += '<circle cx="170" cy="40" r="22" class="utsvmetal"/>' + dot(c, 2.5);
    s += ln([148, 40], [148, 110], '--mt-e', 1.6) + ln([192, 40], [192, 140], '--mt-e', 1.6);
    s += rect(128, 110, 40, 34, 'fill:var(--mt-a);fill-opacity:.35;stroke:var(--mt-a)') + tx([148, 127], 'm₁', { size:13 });
    s += rect(172, 140, 40, 44, 'fill:var(--mt-c);fill-opacity:.35;stroke:var(--mt-c)') + tx([192, 162], 'm₂', { size:13 });
    s += arw([110, 140], [110, 112], '--mt-b', 1.8) + tx([104, 126], 'a', { anchor:'end', col:'--mt-b' });
    s += arw([232, 150], [232, 178], '--mt-b', 1.8) + tx([238, 164], 'a', { anchor:'start', col:'--mt-b' });
    s += arw([148, 108], [148, 76], '--mt-d', 1.6) + tx([140, 86], 'T', { anchor:'end', col:'--mt-d' }) + arw([192, 138], [192, 106], '--mt-d', 1.6) + tx([200, 116], 'T', { anchor:'start', col:'--mt-d' });
    return svg(340, 196, 'An Atwood machine: a light rope over a pulley hanging from the ceiling holds a 2.00 kg block on the left and a 3.00 kg block on the right. The rope tension T pulls up on each block. The lighter block accelerates up and the heavier one down, with the same magnitude a.', s);
  }
  var TH = 5730;
  function decayFig(t){
    var p = plot({ x0:40, y0:18, w:270, h:160, xmin:0, xmax:22500, ymin:0, ymax:1 }), s = '', f = Math.pow(0.5, t / TH);
    s += p.axes([5000, 10000, 15000, 20000], [0.25, 0.5, 0.75, 1], 't (y)', 'N/N₀');
    s += p.curve(function(x){ return Math.pow(0.5, x / TH); }, '--mt-a', 2.2, 0, 20000);
    [1, 2, 3].forEach(function(k){ s += ln(p.pt(k * TH, 0), p.pt(k * TH, Math.pow(0.5, k)), '--ut-muted', 0.8, '3 3'); });
    s += ln(p.pt(t, 0), p.pt(t, f), '--mt-e', 1.2, '4 3') + ln(p.pt(0, f), p.pt(t, f), '--mt-e', 1.2, '4 3') + dot(p.pt(t, f), 4.5, '--mt-d');
    return svg(340, 204, 'Exponential decay curve of the fraction of carbon-14 remaining, N over N0, versus time from 0 to 20 000 years. Dotted lines mark each half-life (5730, 11 460 and 17 190 years), where the fraction is one half, one quarter and one eighth. A marked point shows ' + f.toFixed(3) + ' remaining at ' + t.toFixed(0) + ' years.', s);
  }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var ALG_RULE =
    '<ol style="padding-left:1.3em"><li><b>Do the same to both sides.</b> Undo operations in reverse order: the last thing done to the unknown is the first thing undone.</li>'
    + '<li><b>Unknown in a denominator:</b> combine fractions or multiply both sides by it first.</li>'
    + '<li><b>Unknown squared:</b> isolate the square, then take ±√ and keep the sign that makes physical sense.</li>'
    + '<li><b>Inequalities:</b> same rules, except multiplying or dividing by a negative number <b>flips</b> the inequality.</li>'
    + '<li>|<i>x</i> − <i>a</i>| ≤ <i>d</i> means <i>a</i> − <i>d</i> ≤ <i>x</i> ≤ <i>a</i> + <i>d</i>.</li></ol>'
    + '<p>Solve with symbols first, plug numbers in last. You can check the units of the symbolic answer.</p>';
  var QUAD_RULE =
    EQ('<i>at</i><sup>2</sup> + <i>bt</i> + <i>c</i> = 0\u2003⟹\u2003<i>t</i> = ' + fr('−<i>b</i> ± √(<i>b</i><sup>2</sup> − 4<i>ac</i>)', '2<i>a</i>'))
    + '<ul><li>First move everything to one side. The discriminant <i>b</i><sup>2</sup> − 4<i>ac</i>: positive → two roots; zero → one; negative → none (the object never gets there).</li>'
    + '<li>Both roots solve the math; keep the one that fits the physics (for example, <i>t</i> ≥ 0).</li>'
    + '<li><b>Systems:</b> <i>n</i> unknowns need <i>n</i> independent equations. Substitute one into another, or add multiples of equations to eliminate an unknown.</li>'
    + '<li><b>Cramer’s rule:</b> <i>x</i> = <i>D<sub>x</sub></i>/<i>D</i>, where <i>D</i> is the determinant of the coefficients and <i>D<sub>x</sub></i> has the <i>x</i> column replaced by the constants. For 3 × 3:<br>'
    + '<span class="utm">det = <i>a</i>(<i>ei</i> − <i>fh</i>) − <i>b</i>(<i>di</i> − <i>fg</i>) + <i>c</i>(<i>dh</i> − <i>eg</i>)</span> for rows (<i>a b c</i>), (<i>d e f</i>), (<i>g h i</i>).</li></ul>';
  var EXP_RULE =
    '<ul><li><i>x<sup>n</sup>x<sup>m</sup></i> = <i>x</i><sup><i>n</i>+<i>m</i></sup>,\u2003<i>x<sup>n</sup></i>/<i>x<sup>m</sup></i> = <i>x</i><sup><i>n</i>−<i>m</i></sup>,\u2003(<i>x<sup>n</sup></i>)<sup><i>m</i></sup> = <i>x<sup>nm</sup></i>,\u2003<i>x</i><sup>−<i>n</i></sup> = 1/<i>x<sup>n</sup></i>,\u2003<i>x</i><sup>1/<i>n</i></sup> = <sup><i>n</i></sup>√<i>x</i></li>'
    + '<li>log<sub>10</sub>: log(10<sup><i>x</i></sup>) = <i>x</i>, 10<sup>log <i>x</i></sup> = <i>x</i>.\u2003Natural log: ln(e<sup><i>x</i></sup>) = <i>x</i>, e<sup>ln <i>x</i></sup> = <i>x</i>.</li>'
    + '<li>log(<i>ab</i>) = log <i>a</i> + log <i>b</i>,\u2003log(<i>a</i>/<i>b</i>) = log <i>a</i> − log <i>b</i>,\u2003log(<i>a<sup>n</sup></i>) = <i>n</i> log <i>a</i>.</li>'
    + '<li><b>Unknown in an exponent:</b> take the log (or ln) of both sides, then use the power rule to bring it down.</li>'
    + '<li>Calculator: enter 3.0 × 10<sup>8</sup> as 3.0 EE 8 (or EXP 8), not 3.0 × 10 EE 8.</li></ul>';

  /* ---------------- numbers ---------------- */
  var aKin = (12 * 12 - 3 * 3) / (2 * 18), vKin = Math.sqrt(9 + 2 * 2.5 * 10);
  var invDi = 1 / 10 - 1 / 15, di = 1 / invDi;
  var Lp = 9.80 * Math.pow(2 / (2 * Math.PI), 2);
  var qa = -6.0, qb = 22, qc = 11, disc = qb * qb - 4 * qa * qc, tP = (-qb - Math.sqrt(disc)) / (2 * qa), tN = (-qb + Math.sqrt(disc)) / (2 * qa);
  var r6 = roots(6.00), rL = roots(0), hMax = y0b + v0b * v0b / (2 * gb);
  var m1 = 2.00, m2 = 3.00, aAt = (m2 - m1) * 9.80 / (m1 + m2), Tat = m1 * (9.80 + aAt);
  var bI = 3.2e-5, beta = 10 * Math.log(bI / 1e-12) / Math.LN10;
  var f2000 = Math.pow(0.5, 2000 / TH), t20 = TH * Math.log(5) / Math.LN2, lam = Math.LN2 / TH;

  var TUT = {
    id:'al1', grade:'sf', challenge:true, title:'Algebra Tutorial: Equations, systems, exponents and logarithms',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'Solving for a variable',
      subtitle:'Most physics answers start with one equation solved for one unknown. Rearranging cleanly, before putting numbers in, avoids most mistakes.',
      instr:INSTR, ruleTitle:'Rearranging equations', rule:ALG_RULE,
      doneMsg:'You can isolate any variable. Next: quadratic equations (two answers!) and systems of equations.',
      items:[
      { tab:'Kinematics', title:'Isolating a variable',
        given:EQ('<i>v</i><sup>2</sup> = <i>v</i><sub>0</sub><sup>2</sup> + 2<i>a</i>Δ<i>x</i>'),
        fields:[
          ch('Solved for <i>a</i>:', [['a', 'a = (v² − v₀²) / (2Δx)'], ['b', 'a = (v − v₀)² / (2Δx)'], ['c', 'a = v² − v₀² − 2Δx']], 'a', { fb:{ b:'(<i>v</i> − <i>v</i><sub>0</sub>)<sup>2</sup> is not <i>v</i><sup>2</sup> − <i>v</i><sub>0</sub><sup>2</sup>. Subtract <i>v</i><sub>0</sub><sup>2</sup> from both sides, then divide by 2Δ<i>x</i>.', c:'2Δ<i>x</i> multiplies <i>a</i>: undo it by dividing, not subtracting.' } }),
          num('A cart speeds up from 3.00 m/s to 12.0 m/s over 18.0 m. <i>a</i> =', aKin, { unit:'m/s<sup>2</sup>', traps:[ { v:(12 - 3) * (12 - 3) / 36, msg:'Square each speed first, then subtract: 144 − 9 = 135.' }, { v:144 / 36, msg:'Subtract <i>v</i><sub>0</sub><sup>2</sup> = 9.00 before dividing.' } ] }),
          ch('Solved for <i>v</i>:', [['a', 'v = √(v₀² + 2aΔx)'], ['b', 'v = v₀ + √(2aΔx)'], ['c', 'v = v₀² + √(2aΔx)']], 'a', { fb:{ b:'√(<i>A</i> + <i>B</i>) ≠ √<i>A</i> + √<i>B</i>. Take the root of the whole right side.', c:'Take the square root of the whole right side.' } }),
          num('<i>v</i><sub>0</sub> = 3.00 m/s, <i>a</i> = 2.50 m/s<sup>2</sup>, Δ<i>x</i> = 10.0 m. <i>v</i> =', vKin, { unit:'m/s', traps:[ { v:3 + Math.sqrt(50), msg:'√(9.00 + 50.0), not 3.00 + √50.0.' }, { v:59, msg:'That is <i>v</i><sup>2</sup>. Take the square root.' } ] })
        ],
        hint:'Undo the outermost operation first: subtract <i>v</i><sub>0</sub><sup>2</sup>, then divide by 2Δ<i>x</i>.',
        wrap:'<p><i>a</i> = (<i>v</i><sup>2</sup> − <i>v</i><sub>0</sub><sup>2</sup>)/(2Δ<i>x</i>) = <b>3.75 m/s<sup>2</sup></b> and <i>v</i> = √(<i>v</i><sub>0</sub><sup>2</sup> + 2<i>a</i>Δ<i>x</i>) = 7.68 m/s. Unit check: (m/s)<sup>2</sup>/m = m/s<sup>2</sup>. ✓</p>' },
      { tab:'Denominators', title:'The unknown in a denominator',
        given:'<p>Thin lens: ' + EQ(fr('1', '<i>f</i>') + ' = ' + fr('1', '<i>d</i><sub>o</sub>') + ' + ' + fr('1', '<i>d</i><sub>i</sub>')) + '<span class="utm"><i>f</i> = 10.0 cm, <i>d</i><sub>o</sub> = 15.0 cm</span></p>',
        fields:[
          num('1/<i>d</i><sub>i</sub> =', invDi, { unit:'cm<sup>−1</sup>', traps:[ { v:1 / 10 + 1 / 15, msg:'Move 1/<i>d</i><sub>o</sub> to the other side: subtract it.' } ] }),
          num('<i>d</i><sub>i</sub> =', di, { unit:'cm', traps:[ { v:invDi, msg:'That is 1/<i>d</i><sub>i</sub>. Take the reciprocal.' }, { v:5, msg:'1/<i>d</i><sub>i</sub> = 1/<i>f</i> − 1/<i>d</i><sub>o</sub> does <b>not</b> give <i>d</i><sub>i</sub> = <i>f</i> − <i>d</i><sub>o</sub> (or <i>d</i><sub>o</sub> − <i>f</i>). Reciprocals do not subtract like that.' }, { v:6, msg:'Subtract 1/15.0, do not add it.' } ] }),
          ch('In general, <i>d</i><sub>i</sub> =', [['a', 'f·dₒ / (dₒ − f)'], ['b', 'dₒ − f'], ['c', '(dₒ − f) / (f·dₒ)']], 'a', { fb:{ b:'Check with the numbers: 15.0 − 10.0 = 5.00 cm, not 30.0 cm.', c:'That is 1/<i>d</i><sub>i</sub>. Flip it.' } })
        ],
        hint:'1/<i>d</i><sub>i</sub> = 1/<i>f</i> − 1/<i>d</i><sub>o</sub> = (<i>d</i><sub>o</sub> − <i>f</i>)/(<i>f d</i><sub>o</sub>). Then flip both sides.',
        wrap:'<p>1/<i>d</i><sub>i</sub> = 0.0333 cm<sup>−1</sup>, so <b><i>d</i><sub>i</sub> = 30.0 cm</b> = <i>fd</i><sub>o</sub>/(<i>d</i><sub>o</sub> − <i>f</i>). The same algebra gives resistors in parallel and springs in series.</p>' },
      { tab:'Square roots', title:'The unknown under a square or a root',
        given:'<p class="utm"><i>K</i> = ½<i>mv</i><sup>2</sup>\u2003\u2003<i>T</i> = 2π√(<i>L</i>/<i>g</i>)</p>',
        fields:[
          num('A 3.00 kg ball has 150 J of kinetic energy. <i>v</i> =', 10, { unit:'m/s', traps:[ { v:100, msg:'That is <i>v</i><sup>2</sup>. Take the square root.' }, { v:Math.sqrt(50), msg:'Multiply by 2 first: <i>v</i><sup>2</sup> = 2<i>K</i>/<i>m</i>.' } ] }),
          num('A pendulum has a period of 2.00 s on Earth (<i>g</i> = 9.80 m/s<sup>2</sup>). Its length <i>L</i> =', Lp, { unit:'m', traps:[ { v:9.8 * 2 / (2 * Math.PI), msg:'Square both sides to remove the root: <i>L</i> = <i>g</i>(<i>T</i>/2π)<sup>2</sup>.' }, { v:2 * 2 * Math.PI / 9.8, msg:'Solve for <i>L</i> step by step: divide by 2π, square, multiply by <i>g</i>.' } ] }),
          ch('Solving the same equation for <i>g</i>:', [['a', 'g = 4π²L / T²'], ['b', 'g = 2πL / T'], ['c', 'g = T² / (4π²L)']], 'a', { fb:{ b:'Square first: <i>T</i><sup>2</sup> = 4π<sup>2</sup><i>L</i>/<i>g</i>.', c:'Upside down: <i>g</i> is in the denominator of <i>T</i><sup>2</sup> = 4π<sup>2</sup><i>L</i>/<i>g</i>.' } })
        ],
        hint:['<i>v</i> = √(2<i>K</i>/<i>m</i>).', 'Divide by 2π, then square both sides: (<i>T</i>/2π)<sup>2</sup> = <i>L</i>/<i>g</i>.'],
        wrap:'<p><b><i>v</i> = 10.0 m/s</b> and <b><i>L</i> = 0.993 m</b>: a “seconds pendulum” (2 s period) is almost exactly 1 m long. Measuring <i>T</i> and <i>L</i> gives <i>g</i> = 4π<sup>2</sup><i>L</i>/<i>T</i><sup>2</sup>, a classic lab.</p>' },
      { tab:'Inequalities', title:'Inequalities and absolute values',
        given:'<p>Same moves as equations, with one extra rule: multiplying or dividing by a negative number flips the inequality.</p>',
        fields:[
          ch('−5<i>x</i> < −5 gives\u2026', [['a', 'x > 1'], ['b', 'x < 1'], ['c', 'x > −1']], 'a', { fb:{ b:'Dividing by −5 flips the inequality: <i>x</i> > 1. Test: <i>x</i> = 2 gives −10 < −5. ✓', c:'(−5)/(−5) = +1.' } }),
          ch('|<i>x</i> − 2| ≤ 3 means\u2026', [['a', '−1 ≤ x ≤ 5'], ['b', 'x ≤ 5'], ['c', '−5 ≤ x ≤ 1']], 'a', { fb:{ b:'The distance from 2 is at most 3 on <i>both</i> sides: 2 − 3 ≤ <i>x</i> ≤ 2 + 3.', c:'|<i>x</i> − 2| is the distance from +2, not −2.' } }),
          num('A length is reported as 2.50 ± 0.05 m, meaning |<i>L</i> − 2.50 m| ≤ 0.05 m. The smallest possible <i>L</i>:', 2.45, { unit:'m', traps:[ { v:2.55, msg:'That is the largest. The smallest is 2.50 − 0.05.' } ] })
        ],
        hint:'|<i>x</i> − <i>a</i>| ≤ <i>d</i> describes all <i>x</i> within a distance <i>d</i> of <i>a</i>.',
        wrap:'<p><i>x</i> > 1, −1 ≤ <i>x</i> ≤ 5, and <b>2.45 m ≤ <i>L</i> ≤ 2.55 m</b>. An uncertainty is exactly this kind of absolute-value statement.</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Quadratics and systems',
      subtitle:'Constant acceleration makes position quadratic in time, and connected objects give several equations at once.',
      instr:INSTR, ruleTitle:'Quadratics and systems', rule:QUAD_RULE,
      doneMsg:'Quadratics and systems are fine. Last stage: exponents and logarithms.',
      items:[
      { tab:'Standard form', title:'Getting to the quadratic formula',
        given:'<p>A particle moves along <i>x</i> with <span class="utm"><i>x</i>(<i>t</i>) = 21 + 22<i>t</i> − 6.0<i>t</i><sup>2</sup></span> (m, with <i>t</i> in s). When is it at <i>x</i> = 10 m?</p>',
        fields:[
          ch('Standard form:', [['a', '−6.0t² + 22t + 11 = 0'], ['b', '−6.0t² + 22t + 21 = 0'], ['c', '−6.0t² + 22t − 10 = 0']], 'a', { fb:{ b:'Set <i>x</i> = 10 first: 21 + 22<i>t</i> − 6.0<i>t</i><sup>2</sup> = 10, then subtract 10: 21 − 10 = 11.', c:'Move 10 to the left by subtracting it from 21.' } }),
          num('Discriminant <i>b</i><sup>2</sup> − 4<i>ac</i> =', disc, { traps:[ { v:qb * qb + 4 * qa * qc, msg:'With <i>a</i> = −6.0 and <i>c</i> = 11: −4<i>ac</i> = −4(−6.0)(11) = +264.' } ] }),
          num('The positive root, <i>t</i> =', tP, { unit:'s', traps:[ { v:tN, msg:'That root is negative: a time before the clock started.' }, { v:-tP, msg:'Watch the signs: 2<i>a</i> = −12.' } ] }),
          num('The other root:', tN, { unit:'s' })
        ],
        hint:['<i>a</i> = −6.0, <i>b</i> = 22, <i>c</i> = 11.', '<i>t</i> = (−22 ± √748)/(−12). The minus sign in the denominator flips which root is positive.'],
        wrap:'<p>√748 = 27.3, so <b><i>t</i> = 4.11 s</b> (and −0.446 s). Both satisfy the equation; only <i>t</i> ≥ 0 is part of this motion. (If the formula had been valid earlier, the particle would also have been at 10 m at −0.446 s.)</p>' },
      (function(){ var e = explore({ tag:'proj', v0:6, lo:0, hi:10, step:0.05, label:'Explore: drag the target height', draw:projFig,
          fmt:function(v){ return v.toFixed(2) + ' m'; }, read:function(v){ var r = roots(v); return r ? 'roots: <i>t</i> = ' + f3(r[0], 3) + ' s and ' + f3(r[1], 3) + ' s' : 'discriminant < 0: no real root (never reaches this height)'; }, note:'Find the height where the two roots merge into one.' });
        return { tab:'Two answers', title:'A projectile passes a height twice',
        given:'<p>A ball is thrown straight up from 1.50 m above the ground at 12.0 m/s:</p>' + EQ('<i>y</i>(<i>t</i>) = 1.50 + 12.0<i>t</i> − 4.90<i>t</i><sup>2</sup>\u2003(m)'),
        fig:e.fig, figInit:e.figInit,
        fields:[
          num('First time at <i>y</i> = 6.00 m (on the way up):', r6[0], { unit:'s', traps:[ { v:r6[1], msg:'That is the second crossing, on the way down.' } ] }),
          num('Second time at <i>y</i> = 6.00 m (on the way down):', r6[1], { unit:'s' }),
          num('Time it lands (<i>y</i> = 0):', rL[1], { unit:'s', traps:[ { v:rL[0], msg:'The negative root is before the throw. Keep <i>t</i> > 0.' }, { v:2 * v0b / gb, msg:'That is the time to return to the launch height (1.50 m), not to the ground.' } ] }),
          num('The highest height for which the equation still has a real root (discriminant = 0):', hMax, { unit:'m', traps:[ { v:v0b * v0b / (2 * gb), msg:'That is the height gained above the launch point. Add the 1.50 m start.' } ] })
        ],
        hint:['For <i>y</i> = 6.00: 4.90<i>t</i><sup>2</sup> − 12.0<i>t</i> + 4.50 = 0.', 'Discriminant = 0: 12.0<sup>2</sup> = 4(4.90)(<i>h</i> − 1.50).'],
        wrap:'<p>0.462 s (up) and 1.99 s (down); it lands at <b>2.57 s</b>. The two roots merge at <b>8.85 m</b>, the top of the flight: when a quadratic has no real root, the physics is telling you “it never gets there.”</p>' }; })(),
      { tab:'Two equations', title:'Two objects, two equations: the Atwood machine',
        given:'<p class="utm"><i>m</i><sub>1</sub> = 2.00 kg, <i>m</i><sub>2</sub> = 3.00 kg, <i>g</i> = 9.80 m/s<sup>2</sup></p>' + EQ('<i>T</i> − <i>m</i><sub>1</sub><i>g</i> = <i>m</i><sub>1</sub><i>a</i>\u2003\u2003<i>m</i><sub>2</sub><i>g</i> − <i>T</i> = <i>m</i><sub>2</sub><i>a</i>'),
        fig:function(){ return atwoodFig(); },
        fields:[
          ch('Adding the two equations eliminates\u2026', [['T', 'T'], ['a', 'a'], ['g', 'g']], 'T', { fb:{ a:'<i>a</i> appears on both right-hand sides with the same sign, so it adds up: (<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>a</i>.', g:'<i>g</i> is a known number; we want to remove an unknown.' } }),
          num('<i>a</i> =', aAt, { unit:'m/s<sup>2</sup>', traps:[ { v:(m2 - m1) * 9.8, msg:'(<i>m</i><sub>2</sub> − <i>m</i><sub>1</sub>)<i>g</i> = (<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>a</i>: divide by the total mass.' }, { v:9.8, msg:'Only the difference in weights drives the system.' } ] }),
          num('<i>T</i> =', Tat, { unit:'N', traps:[ { v:m1 * 9.8, msg:'The tension is not just the weight of <i>m</i><sub>1</sub>: it also accelerates <i>m</i><sub>1</sub> upward. <i>T</i> = <i>m</i><sub>1</sub>(<i>g</i> + <i>a</i>).' }, { v:m2 * 9.8, msg:'If <i>T</i> equalled <i>m</i><sub>2</sub><i>g</i>, <i>m</i><sub>2</sub> would not accelerate.' } ] })
        ],
        hint:'Add the equations: (<i>m</i><sub>2</sub> − <i>m</i><sub>1</sub>)<i>g</i> = (<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>a</i>. Then substitute <i>a</i> back into either equation.',
        wrap:'<p><b><i>a</i> = 1.96 m/s<sup>2</sup></b>, <i>T</i> = 23.5 N, between the two weights (19.6 N and 29.4 N), as it must be: it pulls <i>m</i><sub>1</sub> up faster than gravity pulls it down, and holds <i>m</i><sub>2</sub> back.</p>' },
      { tab:'Three equations', title:'Three equations, three unknowns',
        given:EQ('3<i>x</i> + <i>z</i> = 4\u2003\u2003<i>z</i> − 2<i>y</i> = 7\u2003\u20036<i>x</i> + <i>y</i> + 3<i>z</i> = 9'),
        instr:'Any method works: substitution, elimination or Cramer’s rule. Exact values such as 3 may be typed as whole numbers; fractions as decimals (three significant figures).',
        fields:[
          num('Determinant of the coefficients, <i>D</i> (rows: <i>x</i>, <i>y</i>, <i>z</i> coefficients):', -9, { traps:[ { v:9, msg:'Check the signs. Rows: (3, 0, 1), (0, −2, 1), (6, 1, 3).' } ] }),
          num('<i>x</i> =', 1 / 3),
          num('<i>y</i> =', -2, { traps:[ { v:2, msg:'From <i>z</i> − 2<i>y</i> = 7 with <i>z</i> = 3: −2<i>y</i> = 4.' } ] }),
          num('<i>z</i> =', 3)
        ],
        hint:['Elimination: add 2 × (third) to the second to remove <i>y</i>: 12<i>x</i> + 7<i>z</i> = 25. Combine with 3<i>x</i> + <i>z</i> = 4.', '−4 × (3<i>x</i> + <i>z</i> = 4) + (12<i>x</i> + 7<i>z</i> = 25) gives 3<i>z</i> = 9.'],
        wrap:'<p><b><i>x</i> = 1/3, <i>y</i> = −2, <i>z</i> = 3</b>, with <i>D</i> = −9 (non-zero, so there is exactly one solution). Kirchhoff’s rules for circuits with three unknown currents give exactly this kind of system.</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Exponents and logarithms',
      subtitle:'Powers of ten run through every calculation, and logarithms appear whenever a quantity grows or decays by a constant factor: sound levels, radioactive decay, capacitors.',
      instr:INSTR, ruleTitle:'Exponents and logs', rule:EXP_RULE,
      doneMsg:'',
      items:[
      { tab:'Powers of ten', title:'Exponent rules with scientific notation',
        given:'<p>Work these without a calculator first, then check.</p>',
        fields:[
          num('(2.0 × 10<sup>3</sup>)(4.0 × 10<sup>−5</sup>) =', 0.08, { traps:[ { v:8e-15, msg:'Multiply the numbers, <b>add</b> the exponents: 3 + (−5) = −2.' }, { v:8e-8, msg:'3 + (−5) = −2, not −8.' } ] }),
          num('(3.00 × 10<sup>8</sup>)<sup>2</sup> =', 9e16, { traps:[ { v:9e64, msg:'(10<sup>8</sup>)<sup>2</sup> = 10<sup>16</sup>: multiply the exponents, do not square them.' }, { v:3e16, msg:'Square the 3.00 too: 9.00.' }, { v:9e10, msg:'(10<sup>8</sup>)<sup>2</sup> = 10<sup>8 × 2</sup>.' } ] }),
          num('(6.0 × 10<sup>−4</sup>)/(3.0 × 10<sup>−7</sup>) =', 2000, { traps:[ { v:2e-11, msg:'Dividing <b>subtracts</b> exponents: −4 − (−7) = +3.' }, { v:2e-3, msg:'−4 − (−7) = +3.' } ] }),
          num('(8.0 × 10<sup>−6</sup>)<sup>1/3</sup> =', 0.02, { traps:[ { v:2e-6, msg:'The cube root applies to the power of ten too: (10<sup>−6</sup>)<sup>1/3</sup> = 10<sup>−2</sup>.' }, { v:2e-18, msg:'Multiply −6 by 1/3, not by 3.' } ] })
        ],
        hint:'Handle the numbers and the powers of ten separately, then tidy up.',
        wrap:'<p>8.0 × 10<sup>−2</sup>, 9.00 × 10<sup>16</sup> (that is <i>c</i><sup>2</sup> in <i>E</i> = <i>mc</i><sup>2</sup>, in m<sup>2</sup>/s<sup>2</sup>), 2.0 × 10<sup>3</sup>, and 2.0 × 10<sup>−2</sup>.</p>' },
      { tab:'Logarithms', title:'Logs undo exponentials',
        given:'<p>log means log<sub>10</sub>; ln means log<sub>e</sub>.</p>',
        fields:[
          num('log(1000) =', 3, { traps:[ { v:Math.log(1000), msg:'That is ln. Use the LOG key (base 10).' } ] }),
          num('log(2.0 × 10<sup>−4</sup>) =', Math.log(2e-4) / Math.LN10, { traps:[ { v:Math.log(2e-4), msg:'That is ln. Use LOG (base 10).' } ] }),
          num('Solve 10<sup><i>x</i></sup> = 350: <i>x</i> =', Math.log(350) / Math.LN10, { traps:[ { v:Math.log(350), msg:'Base 10: take log, not ln.' }, { v:35, msg:'Exponents are not found by dividing: take log of both sides.' } ] }),
          num('Solve e<sup><i>x</i></sup> = 0.250: <i>x</i> =', Math.log(0.25), { traps:[ { v:Math.log(0.25) / Math.LN10, msg:'Base e: take ln, not log.' } ] }),
          num('Solve 2<sup><i>x</i></sup> = 10: <i>x</i> =', Math.log(10) / Math.LN2, { traps:[ { v:5, msg:'Take log of both sides: <i>x</i> log 2 = log 10, so <i>x</i> = 1/log 2.' } ] })
        ],
        hint:'Take log (or ln) of both sides and use log(<i>a<sup>x</sup></i>) = <i>x</i> log <i>a</i>.',
        wrap:'<p>3, −3.70, 2.54, −1.39 and <b>3.32</b>. Any base works for solving 2<sup><i>x</i></sup> = 10: <i>x</i> = log 10/log 2 = ln 10/ln 2. A log answers “what power?”</p>' },
      { tab:'Decibels', title:'Sound level in decibels',
        given:EQ('β = (10 dB) log' + fr('<i>I</i>', '<i>I</i><sub>0</sub>') + ',\u2003<i>I</i><sub>0</sub> = 1.0 × 10<sup>−12</sup> W/m<sup>2</sup>'),
        fields:[
          num('Intensity 3.2 × 10<sup>−5</sup> W/m<sup>2</sup>: β =', beta, { unit:'dB', traps:[ { v:beta / 10, msg:'Multiply the log by 10 dB.' }, { v:10 * Math.log(bI / 1e-12), msg:'That uses ln. The decibel scale uses log<sub>10</sub>.' } ] }),
          num('If the intensity increases 10-fold, β increases by:', 10, { unit:'dB', traps:[ { v:beta * 9, msg:'log(10<i>I</i>/<i>I</i><sub>0</sub>) = log 10 + log(<i>I</i>/<i>I</i><sub>0</sub>) = 1 + log(<i>I</i>/<i>I</i><sub>0</sub>).' } ] }),
          num('If the intensity doubles, β increases by:', 10 * Math.log(2) / Math.LN10, { unit:'dB', traps:[ { v:beta, msg:'Doubling the intensity does not double β. Δβ = (10 dB) log 2.' } ] }),
          num('A 90 dB sound is how many times more intense than a 60 dB sound?', 1000, { traps:[ { v:30, msg:'30 dB more means 10<sup>30/10</sup> = 10<sup>3</sup> times the intensity.' }, { v:1.5, msg:'Ratios of decibels mean nothing. Δβ = 30 dB → intensity ratio 10<sup>3</sup>.' } ] })
        ],
        hint:'log(<i>ab</i>) = log <i>a</i> + log <i>b</i>: multiplying the intensity by a factor adds (10 dB) × log(factor).',
        wrap:'<p><b>75.1 dB</b>; ×10 adds 10 dB; ×2 adds 3.01 dB; 30 dB more is 1000 times the intensity. Logarithmic scales turn huge ratios into manageable additions.</p>' },
      (function(){ var e = explore({ tag:'dec', v0:2000, lo:0, hi:20000, step:50, label:'Explore: drag the time', draw:decayFig,
          fmt:function(v){ return v.toFixed(0) + ' y'; }, read:function(v){ return '<i>N</i>/<i>N</i><sub>0</sub> = ' + Math.pow(0.5, v / TH).toFixed(3); }, note:'Each half-life halves what is left: 1, ½, ¼, ⅛ …' });
        return { tab:'Decay', title:'Radioactive decay and half-life',
        given:'<p>Carbon-14 has a half-life of <span class="utm"><i>T</i><sub>½</sub> = 5730 y</span>.</p>' + EQ('<i>N</i> = <i>N</i><sub>0</sub> (½)<sup><i>t</i>/<i>T</i><sub>½</sub></sup> = <i>N</i><sub>0</sub> e<sup>−λ<i>t</i></sup>'),
        fig:e.fig, figInit:e.figInit,
        fields:[
          num('Fraction remaining after 2000 y:', f2000, { traps:[ { v:1 - 2000 / TH / 2, msg:'Decay is not linear: use (½)<sup><i>t</i>/<i>T</i>½</sup>.' } ] }),
          num('Age of a bone with 20.0% of its carbon-14 left:', t20, { unit:'y', traps:[ { v:TH * 0.8 / 0.5, msg:'Decay is exponential, not linear. Solve 0.200 = (½)<sup><i>t</i>/5730</sup> with logs.' }, { v:TH * Math.log(0.2) / Math.LN2, msg:'The time must be positive: ln(0.200)/ln(0.5), both logs are negative.' } ] }),
          num('Decay constant λ = ln 2 / <i>T</i><sub>½</sub>:', lam, { unit:'y<sup>−1</sup>', traps:[ { v:Math.log(2) / Math.LN10 / TH, msg:'Use ln 2 (= 0.693), not log 2.' } ] })
        ],
        hint:['ln(0.200) = (<i>t</i>/<i>T</i><sub>½</sub>) ln(0.5), so <i>t</i> = <i>T</i><sub>½</sub> ln(0.200)/ln(0.5).', 'Check with the slider: 20% is a bit past two half-lives (25%).'],
        wrap:'<p>78.5% remains after 2000 y; the bone is about <b>1.33 × 10<sup>4</sup> y</b> old (between 2 and 3 half-lives, consistent with the graph); λ = 1.21 × 10<sup>−4</sup> y<sup>−1</sup>. The same exponential describes a discharging capacitor, with τ = <i>RC</i> in place of 1/λ.</p>' }; })()
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
