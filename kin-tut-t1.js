/* =====================================================================
   KINEMATICS TUTORIAL 1 — POSITION, VELOCITY AND ACCELERATION IN 3D
   (kin-tut-t1.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: position and displacement in 3D (position vector, displacement, Brownian sum, 1D special case)
   Stage 2: velocity and acceleration as derivatives (1D x(t), 3D r(t), golf ball path, speeding up/slowing down)
   Stage 3: from acceleration back to motion (integrating a(t), constant acceleration in 1D, 2D and 3D)
   Each stage offers a one-try challenge; sliders explore, answers use the given values.
   ===================================================================== */
(function(){
'use strict';
  var U = window.UTCore; if (!U) return;
  var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
  function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
  function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
  function q(){ return thisq; }
  var R = Math.PI / 180, DEG = '°', G = 9.80;
  var INSTR = 'Work through the boxes in order. Give at least three significant figures: your answer and the correct answer are both rounded to three significant figures and compared, and a difference of 1 in the third digit is accepted to allow for rounding in earlier steps. Signs matter: a component along −<i>x</i> is negative.';
  var DEGMODE = 'Your calculator is in <b>radian</b> mode. Switch it to <b>degree</b> mode (DEG) and recompute.';
  /* unit vectors, written with hats */
  var I = '<b>î</b>', J = '<b>ĵ</b>', K = '<b>k̂</b>';
  function V(s){ return '<b><i>' + s + '</i></b>'; }           /* bold vector symbol */
  function vec(c, u){ var t = [], n = [I, J, K]; c.forEach(function(x, k){ if (x === null) return; var s = Number(x.toPrecision(4)).toString().replace('-', '−'); t.push((t.length && x >= 0 ? '+ ' : (t.length ? '− ' : '')) + (t.length ? s.replace('−', '') : s) + ' ' + n[k]); }); return '(' + t.join(' ') + ')' + (u ? ' ' + u : ''); }

  (function(){
    if (document.getElementById('kmFigStyle')) return;
    var s = document.createElement('style'); s.id = 'kmFigStyle';
    s.textContent =
      '.utroot{--mt-a:#8cc8f0;--mt-b:#77d6a0;--mt-c:#c9a2f5;--mt-d:#f39a90;--mt-e:#f2b84b;--mt-f:#f07fc8}' +
      '.utroot.utlm{--mt-a:#1f5f99;--mt-b:#1f7a46;--mt-c:#6a3fb0;--mt-d:#b3261e;--mt-e:#9a5b00;--mt-f:#a3236f}' +
      '.utroot.uthc{--mt-a:#7fdfff;--mt-b:#00ff7f;--mt-c:#ff9cff;--mt-d:#ff6b6b;--mt-e:#ffff00;--mt-f:#ff77dd}' +
      '.utroot.utcb{--mt-a:#56b4e9;--mt-b:#009e73;--mt-c:#cc79a7;--mt-d:#d55e00;--mt-e:#e69f00;--mt-f:#f0e442}' +
      '.utroot.utcb.utlm{--mt-a:#0072b2;--mt-b:#00745a;--mt-c:#a6467f;--mt-d:#b04a00;--mt-e:#a86b00;--mt-f:#7a6a00}' +
      '.utroot .mtexp{font-size:.8em;color:var(--ut-muted);font-style:italic}' +
      '.utroot .mtread{font-family:var(--ut-math);font-size:.92em;margin-top:2px}' +
      '.utroot .mttbl{border-collapse:collapse;margin:4px 0;font-size:.92em}' +
      '.utroot .mttbl td,.utroot .mttbl th{border:1px solid var(--ut-line);padding:2px 6px;text-align:center}';
    document.head.appendChild(s);
  })();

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
  function dot(p, r, col){ return '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + (r || 3) + '" style="fill:var(' + (col || '--ut-text') + ')"/>'; }
  function pline(pts, col, w, dash){ return '<polyline points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="fill:none;stroke:var(' + (col || '--ut-text') + ');stroke-width:' + (w || 1.6) + (dash ? ';stroke-dasharray:' + dash : '') + ';stroke-linejoin:round"/>'; }
  function rect(x, y, w, h, style){ return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" style="' + style + '"/>'; }
  function mn(v){ return String(v).replace('-', '−'); }
  function f3(v, d){ d = d === undefined ? 2 : d; var x = Number(v.toFixed(d)); if (x === 0) x = 0; return mn(x.toFixed(d)); }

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
    p.path = function(fx, fy, a, b, col, w, dash){ var pts = []; for (var i = 0; i <= 120; i++){ var t = a + (b - a) * i / 120; pts.push(p.pt(fx(t), fy(t))); } return pline(pts, col, w || 2, dash); };
    return p;
  }

  /* figure + slider (slider explores; answers always use the given values) */
  function explore(o){
    function id(){ return 'kmX' + o.tag + q(); }
    return {
      fig:function(){
        var i = id();
        return '<div id="' + i + 'Box">' + o.draw(o.v0) + '</div>'
          + '<div class="utfigctl"><label for="' + i + '"><span>' + o.label + '</span> <output id="' + i + 'Out">' + o.fmt(o.v0) + '</output></label>'
          + '<input type="range" id="' + i + '" min="' + o.lo + '" max="' + o.hi + '" step="' + o.step + '" value="' + o.v0 + '" aria-valuetext="' + U.esc(U.plain(o.fmt(o.v0))) + '"></div>'
          + (o.read ? '<div class="mtread" id="' + i + 'Rd">' + o.read(o.v0) + '</div>' : '')
          + '<p class="mtexp">' + (o.note || '') + ' <button type="button" class="utbtn" id="' + i + 'Rst" style="min-height:28px;padding:2px 8px;font-size:.95em;font-style:normal">Reset</button></p>';
      },
      figInit:function(el, api){
        var i = id(), sl = document.getElementById(i), box = document.getElementById(i + 'Box'), out = document.getElementById(i + 'Out'), rd = document.getElementById(i + 'Rd'), rs = document.getElementById(i + 'Rst');
        if (!sl) return;
        if (api.st.v !== undefined) sl.value = api.st.v;
        function draw(){ var v = +sl.value; api.st.v = v; box.innerHTML = o.draw(v); out.innerHTML = o.fmt(v); if (rd) rd.innerHTML = o.read(v); sl.setAttribute('aria-valuetext', U.plain(o.fmt(v))); }
        draw();
        sl.addEventListener('input', draw);
        sl.addEventListener('change', function(){ var v = +sl.value; api.say(U.plain(o.fmt(v) + (o.read ? '. ' + o.read(v).replace(/<br>/g, '. ') : ''))); });
        rs.addEventListener('click', function(){ sl.value = o.v0; draw(); api.say('Reset to the starting value.'); });
      }
    };
  }

  /* oblique 3-D axes: x toward the viewer (down-left), y to the right, z up (right-handed) */
  function ax3(o){
    o = o || {};
    var O = o.O || [150, 130], s = o.s || 14, k = 0.55;
    function pr(p){ return [O[0] + p[1] * s - p[0] * s * k * 0.8, O[1] - p[2] * s + p[0] * s * k * 0.55]; }
    var L = o.L || [6, 9, 7], out = '';
    out += arw(pr([0, 0, 0]), pr([L[0], 0, 0]), '--ut-muted', 1.1) + tx(pr([L[0] + 0.6, 0, 0]), 'x', { size:13 });
    out += arw(pr([0, 0, 0]), pr([0, L[1], 0]), '--ut-muted', 1.1) + tx(pr([0, L[1] + 0.5, 0]), 'y', { size:13 });
    out += arw(pr([0, 0, 0]), pr([0, 0, L[2]]), '--ut-muted', 1.1) + tx(pr([0, 0, L[2] + 0.6]), 'z', { size:13 });
    return { pr:pr, axes:out };
  }
  function box3(A, p, col){
    /* dashed guide lines from the point down to the xy plane and to the axes */
    var f = [p[0], p[1], 0];
    return ln(A.pr(p), A.pr(f), col || '--ut-muted', 1, '3 3') + ln(A.pr(f), A.pr([p[0], 0, 0]), '--ut-muted', 0.8, '3 3') + ln(A.pr(f), A.pr([0, p[1], 0]), '--ut-muted', 0.8, '3 3');
  }
  function cmp(label, ans, o){ return num(label, ans, o); }
  function SV(s){ return '<tspan font-weight="700">' + s + '</tspan>'; }   /* bold vector symbol inside SVG text */

  /* =====================================================================
     FIGURES
     ===================================================================== */
  function posFig(){
    var A = ax3({ O:[176, 132], s:17, L:[5, 6, 7] }), p = [1, -4, 6], s = A.axes;
    s += box3(A, p) + arw(A.pr([0, 0, 0]), A.pr(p), '--mt-c', 2.4) + dot(A.pr(p), 4, '--mt-d');
    s += tx([A.pr(p)[0] - 8, A.pr(p)[1] - 4], 'P (1.0, −4.0, 6.0) m', { anchor:'end', size:12 });
    s += tx([(A.pr([0, 0, 0])[0] + A.pr(p)[0]) / 2 + 10, (A.pr([0, 0, 0])[1] + A.pr(p)[1]) / 2], SV('r'), { anchor:'start', col:'--mt-c', size:15 });
    return svg(340, 210, 'Three-dimensional right-handed axes: x toward the viewer, y to the right, z up. The position vector r points from the origin to point P at (1.0, −4.0, 6.0) m, which is slightly in front of the yz plane, 4 m to the left along negative y, and 6 m up. Dashed lines show its projection on the xy plane.', s);
  }
  function dispFig(){
    var A = ax3({ O:[170, 140], s:16, L:[5, 6, 5] }), r1 = [2, 3, -1], r2 = [-4, 3, 2], s = A.axes;
    s += box3(A, r1) + box3(A, r2);
    s += arw(A.pr([0, 0, 0]), A.pr(r1), '--mt-a', 2) + arw(A.pr([0, 0, 0]), A.pr(r2), '--mt-b', 2) + arw(A.pr(r1), A.pr(r2), '--mt-d', 2.6);
    s += tx([A.pr(r1)[0] - 6, A.pr(r1)[1] + 10], SV('r') + '₁', { anchor:'end', col:'--mt-a' }) + tx([A.pr(r2)[0] + 8, A.pr(r2)[1] - 4], SV('r') + '₂', { anchor:'start', col:'--mt-b' });
    var m = [(A.pr(r1)[0] + A.pr(r2)[0]) / 2, (A.pr(r1)[1] + A.pr(r2)[1]) / 2];
    s += tx([m[0] + 10, m[1]], 'Δ' + SV('r'), { anchor:'start', col:'--mt-d' });
    return svg(340, 216, 'Two position vectors from the origin: r1 to (2.0, 3.0, −1.0) m and r2 to (−4.0, 3.0, 2.0) m. The displacement Δr is the arrow from the tip of r1 to the tip of r2, so r1 + Δr = r2.', s);
  }
  function jillFig(){
    var p = plot({ x0:44, y0:16, w:262, h:150, xmin:0, xmax:62, ymin:-1, ymax:1.2 }), s = '';
    var T = [0, 9, 18, 33, 58], X = [0, 0.5, 0, 1.0, -0.75];
    s += p.axes([10, 20, 30, 40, 50, 60], [-0.5, 0.5, 1], 't (min)', 'x (km)');
    s += pline(T.map(function(t, k){ return p.pt(t, X[k]); }), '--mt-a', 2.2);
    s += ln(p.pt(0, 0), p.pt(58, -0.75), '--mt-d', 1.4, '6 4');
    T.forEach(function(t, k){ s += dot(p.pt(t, X[k]), 3.5, '--mt-a'); });
    s += sm([p.X(36), p.Y(-0.75)], 'dashed: start to finish', { anchor:'end', col:'--mt-d' });
    return svg(340, 196, 'Position x in km versus time in minutes for Jill: out to 0.5 km at 9 min, back home at 18 min, out to 1.0 km at 33 min, then west to −0.75 km at 58 min. A dashed straight line joins the start (0, 0) to the end (58 min, −0.75 km); its slope is the average velocity.', s);
  }
  var xs = function(t){ return 21 + 22 * t - 6 * t * t * t; };
  function cubicFig(){
    var p = plot({ x0:46, y0:14, w:262, h:160, xmin:0, xmax:3.3, ymin:-90, ymax:50 }), s = '';
    s += p.axes([1, 2, 3], [-80, -40, 40], 't (s)', 'x (m)') + p.curve(xs, '--mt-a', 2.2, 0, 3.2);
    s += ln(p.pt(1, xs(1)), p.pt(3, xs(3)), '--mt-d', 1.6, '6 4') + dot(p.pt(1, xs(1)), 4, '--mt-d') + dot(p.pt(3, xs(3)), 4, '--mt-d');
    s += sm([p.X(1) + 6, p.Y(xs(1)) - 8], '(1.0 s, 37 m)', { anchor:'start' }) + sm([p.X(3) - 6, p.Y(xs(3)) + 2], '(3.0 s, −75 m)', { anchor:'end' });
    return svg(340, 200, 'Graph of x = 21 + 22 t − 6.0 t cubed from 0 to 3.2 s. It rises slightly to a peak near 1.1 s and then falls steeply below zero. A dashed line joins the points at 1.0 s (37 m) and 3.0 s (−75 m); its slope is the average velocity.', s);
  }
  /* golf ball: r = 18.0 t i + (4.00 t − 4.90 t²) j */
  var gx = function(t){ return 18 * t; }, gy = function(t){ return 4 * t - 4.9 * t * t; };
  function golfFig(t){
    var p = plot({ x0:30, y0:14, w:278, h:170, xmin:0, xmax:60, ymin:-36, ymax:6 }), s = '';
    s += p.axes([20, 40, 60], [-30, -20, -10], 'x (m)', 'y (m)') + p.path(gx, gy, 0, 3.1, '--mt-a', 2);
    s += rect(p.X(0) - 26, p.Y(0), 26, p.Y(-36) - p.Y(0), 'fill:#e9d9a6;stroke:#8a7440;stroke-width:1');
    var P0 = p.pt(gx(t), gy(t)), vx = 18, vy = 4 - 9.8 * t, k = 1.4;
    s += arw(p.pt(0, 0), P0, '--mt-c', 1.4) + arw(P0, [P0[0] + vx * k, P0[1] - vy * k], '--mt-d', 2.2) + arw(P0, [P0[0], P0[1] + 26], '--mt-b', 2);
    s += tx([P0[0] + vx * k + 4, P0[1] - vy * k], SV('v'), { anchor:'start', col:'--mt-d' }) + tx([P0[0] + 6, P0[1] + 26], SV('a'), { anchor:'start', col:'--mt-b' });
    s += dot(P0, 4.5, '--mt-e');
    return svg(340, 206, 'The path of a golf ball hit from the edge of a cliff at the origin: x = 18.0 t, y = 4.00 t − 4.90 t squared. At t = ' + t.toFixed(2) + ' s the ball is at (' + gx(t).toFixed(1) + ', ' + gy(t).toFixed(1) + ') m. The position vector is drawn from the origin; the velocity arrow is tangent to the path; the acceleration arrow points straight down.', s);
  }
  var v20 = function(t){ return 20 * t - 5 * t * t; };
  function vFig(t){
    var p = plot({ x0:46, y0:14, w:262, h:170, xmin:0, xmax:5.5, ymin:-30, ymax:25 }), s = '', m = 20 - 10 * t, y = v20(t), d = 0.9;
    s += p.axes([1, 2, 3, 4, 5], [-20, -10, 10, 20], 't (s)', 'vₓ (m/s)') + p.curve(v20, '--mt-a', 2.2, 0, 5.4);
    s += ln(p.pt(t - d, y - m * d), p.pt(t + d, y + m * d), '--mt-d', 1.8) + dot(p.pt(t, y), 4.5, '--mt-d');
    return svg(340, 210, 'Velocity vx = 20 t − 5 t squared versus time, an upside-down parabola with its peak of 20 m/s at 2 s, crossing zero at 4 s. At t = ' + t.toFixed(2) + ' s the velocity is ' + y.toFixed(2) + ' m/s and the tangent slope, the acceleration, is ' + m.toFixed(2) + ' m/s squared.', s);
  }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var POS_RULE =
    EQ(V('r') + ' = <i>x</i> ' + I + ' + <i>y</i> ' + J + ' + <i>z</i> ' + K + '\u2003\u2003|' + V('r') + '| = √(<i>x</i><sup>2</sup> + <i>y</i><sup>2</sup> + <i>z</i><sup>2</sup>)')
    + '<ul><li><b>Position</b> ' + V('r') + ': where the object is, measured from a chosen origin along chosen axes.</li>'
    + '<li><b>Displacement</b>: Δ' + V('r') + ' = ' + V('r') + '<sub>f</sub> − ' + V('r') + '<sub>i</sub> = Δ<i>x</i> ' + I + ' + Δ<i>y</i> ' + J + ' + Δ<i>z</i> ' + K + ' (final minus initial, component by component). It depends only on the end points.</li>'
    + '<li><b>Distance</b> traveled: the length of the actual path, a scalar, never negative, and never less than |Δ' + V('r') + '|.</li>'
    + '<li><b>1D and 2D are special cases:</b> along a line keep only <i>x</i> (its sign gives the direction); in a plane keep <i>x</i> and <i>y</i>.</li>'
    + '<li>Angle with an axis: cos α = <i>x</i>/|' + V('r') + '|, cos β = <i>y</i>/|' + V('r') + '|, cos γ = <i>z</i>/|' + V('r') + '|.</li></ul>';
  var DER_RULE =
    EQ(V('v') + '<sub>avg</sub> = ' + fr('Δ' + V('r'), 'Δ<i>t</i>') + '\u2003\u2003' + V('v') + ' = ' + fr('<i>d</i>' + V('r'), '<i>dt</i>') + ' = ' + fr('<i>dx</i>', '<i>dt</i>') + I + ' + ' + fr('<i>dy</i>', '<i>dt</i>') + J + ' + ' + fr('<i>dz</i>', '<i>dt</i>') + K)
    + EQ(V('a') + '<sub>avg</sub> = ' + fr('Δ' + V('v'), 'Δ<i>t</i>') + '\u2003\u2003' + V('a') + ' = ' + fr('<i>d</i>' + V('v'), '<i>dt</i>') + ' = ' + fr('<i>d</i><sup>2</sup>' + V('r'), '<i>dt</i><sup>2</sup>'))
    + '<ul><li>Differentiate <b>each component separately</b>; the unit vectors do not change.</li>'
    + '<li><b>Speed</b> = |' + V('v') + '|. ' + V('v') + ' is always tangent to the path.</li>'
    + '<li>Average velocity ≠ (' + V('v') + '<sub>i</sub> + ' + V('v') + '<sub>f</sub>)/2 unless ' + V('a') + ' is constant.</li>'
    + '<li>Graphs: <i>v<sub>x</sub></i> is the slope of <i>x</i>(<i>t</i>); <i>a<sub>x</sub></i> is the slope of <i>v<sub>x</sub></i>(<i>t</i>).</li>'
    + '<li><b>Speeding up</b> when ' + V('a') + ' has a component along ' + V('v') + ' (same sign in 1D); <b>slowing down</b> when opposite.</li></ul>';
  var CA_RULE =
    '<p>Going back from acceleration to velocity and position: integrate, and use the initial values for the constants.</p>'
    + EQ(V('v') + '(<i>t</i>) = ' + V('v') + '<sub>0</sub> + ∫<sub>0</sub><sup><i>t</i></sup> ' + V('a') + ' <i>dt</i>\u2003\u2003' + V('r') + '(<i>t</i>) = ' + V('r') + '<sub>0</sub> + ∫<sub>0</sub><sup><i>t</i></sup> ' + V('v') + ' <i>dt</i>')
    + '<p><b>If ' + V('a') + ' is constant:</b></p>'
    + EQ(V('v') + ' = ' + V('v') + '<sub>0</sub> + ' + V('a') + '<i>t</i>\u2003\u2003' + V('r') + ' = ' + V('r') + '<sub>0</sub> + ' + V('v') + '<sub>0</sub><i>t</i> + ½' + V('a') + '<i>t</i><sup>2</sup>')
    + EQ(V('r') + ' − ' + V('r') + '<sub>0</sub> = ½(' + V('v') + '<sub>0</sub> + ' + V('v') + ')<i>t</i>\u2003\u2003<i>v</i><sup>2</sup> − <i>v</i><sub>0</sub><sup>2</sup> = 2' + V('a') + '·Δ' + V('r'))
    + '<ul><li>Each component obeys its own 1D set: <i>x</i> = <i>x</i><sub>0</sub> + <i>v</i><sub>0<i>x</i></sub><i>t</i> + ½<i>a<sub>x</sub>t</i><sup>2</sup>, <i>v<sub>x</sub></i><sup>2</sup> − <i>v</i><sub>0<i>x</i></sub><sup>2</sup> = 2<i>a<sub>x</sub></i>Δ<i>x</i>, and the same for <i>y</i> and <i>z</i>. The components share only the time <i>t</i>.</li>'
    + '<li>These formulas are <b>only</b> for constant acceleration; otherwise integrate.</li></ul>';

  /* ---------------- numbers ---------------- */
  var rP = Math.sqrt(53), gam = Math.acos(6 / rP) / R;
  var dR = Math.sqrt(36 + 9);
  var bm = [[2, 1, 3], [-1, 0, 3], [4, -2, 1], [-3, 1, 3]], bmL = bm.reduce(function(s, d){ return s + Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]); }, 0);
  var v3 = function(t){ return 22 - 18 * t * t; };
  var gv3 = Math.sqrt(18 * 18 + Math.pow(4 - 29.4, 2));
  var tStop = Math.sqrt(40), xStop = 5 * tStop - 0.25 * Math.pow(tStop, 3) / 6;
  var shipV = Math.sqrt(265 * 265 + 1600 + 900);


  var TUT = {
    id:'km1', grade:'sf', challenge:true, title:'Kinematics Tutorial 1: Position, velocity and acceleration in 3D',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'Position and displacement',
      subtitle:'Motion is described in three dimensions with unit vectors. Straight-line and planar motion are the special cases where some components stay zero.',
      instr:INSTR, ruleTitle:'Position, displacement, distance', rule:POS_RULE,
      doneMsg:'You can locate and displace objects in 3D. Next: velocity and acceleration as derivatives.',
      items:[
      { tab:'Position vector', title:'Locating a point in 3D',
        given:'<p>A particle is at the point (1.0, −4.0, 6.0) m.</p>',
        fig:function(){ return posFig(); },
        fields:[
          ch('Its position vector is\u2026', [['a', '(1.0 î − 4.0 ĵ + 6.0 k̂) m'], ['b', '(1.0 î + 4.0 ĵ + 6.0 k̂) m'], ['c', '(−4.0 î + 1.0 ĵ + 6.0 k̂) m']], 'a', { fb:{ b:'The <i>y</i> coordinate is −4.0 m: keep the minus sign in the ĵ component.', c:'The coordinates are listed in the order (<i>x</i>, <i>y</i>, <i>z</i>): the first number goes with î.' } }),
          num('Distance of the particle from the origin, |' + V('r') + '|:', rP, { unit:'m', traps:[ { v:3, msg:'Square each component before adding: √(1.0² + (−4.0)² + 6.0²).' }, { v:11, msg:'Add the squares of the components, not the components themselves.' }, { v:Math.sqrt(37), msg:'Include all three components, the −4.0 m too (its square is positive).' } ] }),
          num('Angle γ between ' + V('r') + ' and the +<i>z</i> axis:', gam, { unit:DEG, traps:[ { v:90 - gam, msg:'That is the angle with the <i>xy</i> plane. Use cos γ = <i>z</i>/|' + V('r') + '|.' }, { v:Math.acos(6 / rP), msg:DEGMODE } ] })
        ],
        hint:'|' + V('r') + '| = √(<i>x</i><sup>2</sup> + <i>y</i><sup>2</sup> + <i>z</i><sup>2</sup>), then cos γ = <i>z</i>/|' + V('r') + '|.',
        wrap:'<p>' + V('r') + ' = (1.0 î − 4.0 ĵ + 6.0 k̂) m, <b>|' + V('r') + '| = 7.28 m</b>, γ = 34.5°. Writing the vector in unit-vector form keeps the three directions separate, which is exactly what makes 3D motion manageable.</p>' },
      { tab:'Displacement', title:'Displacement is final minus initial',
        given:'<p>A particle moves from ' + V('r') + '₁ = (2.0 î + 3.0 ĵ − 1.0 k̂) m to ' + V('r') + '₂ = (−4.0 î + 3.0 ĵ + 2.0 k̂) m.</p>',
        fig:function(){ return dispFig(); },
        fields:[
          cmp('Δ<i>x</i> (the î component of Δ' + V('r') + '):', -6, { unit:'m', traps:[ { v:6, msg:'Final minus initial: −4.0 − 2.0.' }, { v:-2, msg:'Subtract: −4.0 − (+2.0) = −6.0 m.' } ] }),
          cmp('Δ<i>y</i>:', 0, { unit:'m', atol:0.001, traps:[ { v:6, atol:0.01, msg:'Both <i>y</i> values are 3.0 m: there is no change in <i>y</i>.' } ] }),
          cmp('Δ<i>z</i>:', 3, { unit:'m', traps:[ { v:-3, msg:'Final minus initial: 2.0 − (−1.0) = +3.0 m.' }, { v:1, msg:'Subtracting a negative adds: 2.0 − (−1.0) = 3.0.' } ] }),
          num('|Δ' + V('r') + '|:', dR, { unit:'m', traps:[ { v:Math.sqrt(53) - Math.sqrt(14), msg:'The magnitude of a difference is not the difference of the magnitudes. Use the components of Δ' + V('r') + '.' } ] })
        ],
        hint:'Subtract component by component: Δ<i>x</i> = <i>x</i><sub>2</sub> − <i>x</i><sub>1</sub>, and so on.',
        wrap:'<p>Δ' + V('r') + ' = (−6.0 î + 0 ĵ + 3.0 k̂) m, <b>6.71 m</b>. The displacement points from the first position to the second, whatever path the particle took in between.</p>' },
      { tab:'Brownian', title:'Adding displacements; distance versus displacement',
        given:'<p>A particle in Brownian motion makes four straight displacements (in μm):</p><p class="utm">Δ' + V('r') + '₁ = 2.0 î + 1.0 ĵ + 3.0 k̂,\u2003Δ' + V('r') + '₂ = −1.0 î + 3.0 k̂,<br>Δ' + V('r') + '₃ = 4.0 î − 2.0 ĵ + 1.0 k̂,\u2003Δ' + V('r') + '₄ = −3.0 î + 1.0 ĵ + 3.0 k̂</p>',
        fields:[
          cmp('Total Δ<i>x</i>:', 2, { unit:'μm', traps:[ { v:10, msg:'Keep the signs: 2.0 − 1.0 + 4.0 − 3.0.' } ] }),
          cmp('Total Δ<i>y</i>:', 0, { unit:'μm', atol:0.001, traps:[ { v:4, atol:0.01, msg:'Keep the signs: 1.0 + 0 − 2.0 + 1.0.' } ] }),
          cmp('Total Δ<i>z</i>:', 9, { unit:'μm' }),
          num('Magnitude of the total displacement:', Math.sqrt(85), { unit:'μm', traps:[ { v:bmL, msg:'That is the path length (the distance traveled). The displacement uses the summed components.' } ] }),
          num('Distance traveled along the four straight segments:', bmL, { unit:'μm', traps:[ { v:Math.sqrt(85), msg:'That is the magnitude of the total displacement. Distance adds the <b>lengths</b> of the four segments.' } ] })
        ],
        hint:['Add all î parts, then all ĵ parts, then all k̂ parts.', 'For the distance, find the length of each segment, √(Δ<i>x</i>² + Δ<i>y</i>² + Δ<i>z</i>²), and add the four lengths.'],
        wrap:'<p>Δ' + V('r') + '<sub>total</sub> = (2.0 î + 0 ĵ + 9.0 k̂) μm, <b>9.22 μm</b>, while the particle traveled <b>15.8 μm</b>. Displacement can be much smaller than distance; they are equal only for straight motion in one direction.</p>' },
      { tab:'1D case', title:'Motion along a line: signs carry the direction',
        given:'<p>Jill walks along an east–west street (east = +<i>x</i>, origin at home): 0.5 km east in 9 min, back home in 9 min, 1.0 km east in 15 min, then 1.75 km west in 25 min.</p>',
        fig:function(){ return jillFig(); },
        fields:[
          num('Total displacement Δ<i>x</i>:', -0.75, { unit:'km', traps:[ { v:0.75, msg:'She ends west of home: negative.' }, { v:3.75, msg:'That is the distance. Displacement is final position minus initial position.' } ] }),
          num('Distance traveled:', 3.75, { unit:'km', traps:[ { v:0.75, msg:'That is |Δ<i>x</i>|. Distance adds the length of every leg.' }, { v:3.25, msg:'Add all four legs: 0.5 + 0.5 + 1.0 + 1.75.' } ] }),
          num('Average velocity <i>v</i><sub>avg,<i>x</i></sub> for the 58 min:', -0.75 / 58, { unit:'km/min', traps:[ { v:3.75 / 58, msg:'That is the average speed (distance/time). Average velocity uses the displacement.' }, { v:0.75 / 58, msg:'Keep the sign: she ends up west.' } ] }),
          num('Average speed:', 3.75 / 58, { unit:'km/min' })
        ],
        hint:'Displacement uses only the start and end; distance uses the whole path. Average velocity = Δ<i>x</i>/Δ<i>t</i>; average speed = distance/Δ<i>t</i>.',
        wrap:'<p>Δ<i>x</i> = <b>−0.75 km</b>, distance 3.75 km; <i>v</i><sub>avg</sub> = −0.0129 km/min (the slope of the dashed line), average speed 0.0647 km/min. In 1D, the vector Δ<i>x</i> ' + I + ' is written as the signed number Δ<i>x</i>.</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Velocity and acceleration as derivatives',
      subtitle:'Velocity is the rate of change of position and acceleration is the rate of change of velocity, each taken component by component.',
      instr:INSTR, ruleTitle:'Velocity and acceleration', rule:DER_RULE,
      doneMsg:'You can find velocity and acceleration from any position. Last stage: going back, and the special case of constant acceleration.',
      items:[
      { tab:'Along x', title:'Average and instantaneous values in 1D',
        given:'<p class="utm"><i>x</i>(<i>t</i>) = 21 + 22<i>t</i> − 6.0<i>t</i><sup>3</sup>\u2003(m, <i>t</i> in s)</p>',
        fig:function(){ return cubicFig(); },
        fields:[
          num('Displacement from 1.0 s to 3.0 s:', xs(3) - xs(1), { unit:'m', traps:[ { v:xs(1) - xs(3), msg:'Final minus initial: <i>x</i>(3.0) − <i>x</i>(1.0).' } ] }),
          num('Average velocity over that interval:', (xs(3) - xs(1)) / 2, { unit:'m/s', traps:[ { v:(v3(1) + v3(3)) / 2, msg:'(<i>v</i>₁ + <i>v</i>₃)/2 works only for constant acceleration. Use Δ<i>x</i>/Δ<i>t</i>.' }, { v:xs(3) - xs(1), msg:'Divide by Δ<i>t</i> = 2.0 s.' } ] }),
          num('Velocity at 3.0 s, <i>v<sub>x</sub></i> = <i>dx</i>/<i>dt</i>:', v3(3), { unit:'m/s', traps:[ { v:-v3(3), msg:'22 − 18(3.0)² = 22 − 162: negative. The object is moving toward −<i>x</i>.' }, { v:xs(3) / 3, msg:'That is <i>x</i>/<i>t</i>. Differentiate: <i>v<sub>x</sub></i> = 22 − 18<i>t</i><sup>2</sup>.' } ] }),
          num('Average acceleration from 1.0 s to 3.0 s:', (v3(3) - v3(1)) / 2, { unit:'m/s<sup>2</sup>', traps:[ { v:(v3(3) - (xs(3) - xs(1)) / 2) / 2, msg:'Use the two <b>instantaneous</b> velocities, <i>v</i>(1.0) = 4.0 m/s and <i>v</i>(3.0) = −140 m/s, not the average velocity.' }, { v:(-v3(3) - v3(1)) / 2, msg:'<i>v</i>(3.0) is −140 m/s: keep the sign.' } ] }),
          num('Acceleration at 3.0 s:', -108, { unit:'m/s<sup>2</sup>', traps:[ { v:-36, msg:'That is <i>a</i>(1.0). <i>a<sub>x</sub></i> = −36<i>t</i>.' } ] })
        ],
        hint:['<i>v<sub>x</sub></i> = <i>dx</i>/<i>dt</i> = 22 − 18<i>t</i><sup>2</sup>, <i>a<sub>x</sub></i> = <i>dv<sub>x</sub></i>/<i>dt</i> = −36<i>t</i>.', 'Average acceleration = [<i>v<sub>x</sub></i>(3.0) − <i>v<sub>x</sub></i>(1.0)]/(2.0 s).'],
        wrap:'<p>Δ<i>x</i> = −112 m, <i>v</i><sub>avg</sub> = −56 m/s, <b><i>v</i>(3.0) = −140 m/s</b>, <i>a</i><sub>avg</sub> = (−140 − 4.0)/2.0 = −72 m/s<sup>2</sup>, <i>a</i>(3.0) = −108 m/s<sup>2</sup>. Averages come from differences; instantaneous values come from derivatives.</p>' },
      { tab:'In 3D', title:'Velocity, speed and acceleration in 3D',
        given:'<p class="utm">' + V('r') + '(<i>t</i>) = (4.0<i>t</i><sup>2</sup> ' + I + ' − 3.0 ' + J + ' + 2.0<i>t</i><sup>3</sup> ' + K + ') m\u2003(<i>t</i> in s)</p>',
        fields:[
          cmp('<i>v<sub>x</sub></i>(1.0 s):', 8, { unit:'m/s', traps:[ { v:4, msg:'That is <i>x</i>(1.0). Differentiate: <i>v<sub>x</sub></i> = 8.0<i>t</i>.' } ] }),
          cmp('<i>v<sub>y</sub></i>(1.0 s):', 0, { unit:'m/s', atol:0.001, traps:[ { v:-3, atol:0.01, msg:'<i>y</i> = −3.0 m at all times: it does not change, so <i>v<sub>y</sub></i> = 0.' } ] }),
          cmp('<i>v<sub>z</sub></i>(1.0 s):', 6, { unit:'m/s', traps:[ { v:2, msg:'That is <i>z</i>(1.0). Differentiate: <i>v<sub>z</sub></i> = 6.0<i>t</i><sup>2</sup>.' } ] }),
          num('Speed at 1.0 s:', 10, { unit:'m/s', traps:[ { v:14, msg:'Speed is the magnitude: √(8.0² + 6.0²).' } ] }),
          num('<i>z</i> component of the average velocity from 0 to 1.0 s:', 2, { unit:'m/s', traps:[ { v:3, msg:'(<i>v<sub>z</sub></i>(0) + <i>v<sub>z</sub></i>(1.0))/2 assumes constant acceleration, but <i>a<sub>z</sub></i> = 12<i>t</i> changes. Use Δ<i>z</i>/Δ<i>t</i>.' } ] }),
          num('Magnitude of the acceleration at 1.0 s:', Math.sqrt(64 + 144), { unit:'m/s<sup>2</sup>', traps:[ { v:20, msg:'Square, add, square root: √(8.0² + 12²).' } ] })
        ],
        hint:'Differentiate each component separately: ' + V('v') + ' = 8.0<i>t</i> ' + I + ' + 0 ' + J + ' + 6.0<i>t</i><sup>2</sup> ' + K + ', ' + V('a') + ' = 8.0 ' + I + ' + 12<i>t</i> ' + K + '.',
        wrap:'<p>' + V('v') + '(1.0) = (8.0 ' + I + ' + 6.0 ' + K + ') m/s, <b>speed 10.0 m/s</b>; ' + V('v') + '<sub>avg</sub> = (4.0 ' + I + ' + 2.0 ' + K + ') m/s; ' + V('a') + '(1.0) = (8.0 ' + I + ' + 12 ' + K + ') m/s<sup>2</sup>, 14.4 m/s<sup>2</sup>. A constant component (like <i>y</i> = −3.0 m) contributes nothing to ' + V('v') + ' or ' + V('a') + '.</p>' },
      (function(){ var e = explore({ tag:'golf', v0:1.5, lo:0, hi:3, step:0.02, label:'Explore: drag the time', draw:golfFig,
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(t){ return V('r') + ' = ' + vec([gx(t), gy(t)], 'm') + '<br>' + V('v') + ' = ' + vec([18, 4 - 9.8 * t], 'm/s') + ',\u2003' + V('a') + ' = −9.80 ' + J + ' m/s²'; }, note:'Watch ' + V('v') + ' stay tangent to the path while ' + V('a') + ' never changes.' });
        return { tab:'Golf ball', title:'Velocity is tangent to the path',
        given:'<p>A golf ball is hit from the edge of a cliff (origin at the tee, ' + J + ' up):</p><p class="utm"><i>x</i>(<i>t</i>) = 18.0<i>t</i>,\u2003<i>y</i>(<i>t</i>) = 4.00<i>t</i> − 4.90<i>t</i><sup>2</sup>\u2003(m, <i>t</i> in s)</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          cmp('<i>y</i> component of the position at 3.00 s:', gy(3), { unit:'m', traps:[ { v:12 + 44.1, msg:'Subtract 4.90(3.00)² = 44.1 m.' } ] }),
          cmp('<i>v<sub>x</sub></i> at 3.00 s:', 18, { unit:'m/s', traps:[ { v:54, msg:'That is <i>x</i>(3.00). <i>v<sub>x</sub></i> = <i>dx</i>/<i>dt</i> = 18.0 m/s at all times.' } ] }),
          cmp('<i>v<sub>y</sub></i> at 3.00 s:', 4 - 29.4, { unit:'m/s', traps:[ { v:4 - 14.7, msg:'<i>d</i>(4.90<i>t</i><sup>2</sup>)/<i>dt</i> = 9.80<i>t</i>: 4.00 − 29.4.' } ] }),
          num('Speed at 3.00 s:', gv3, { unit:'m/s' }),
          cmp('<i>a<sub>y</sub></i> (any time):', -9.8, { unit:'m/s<sup>2</sup>', traps:[ { v:9.8, msg:'<i>y</i> has −4.90<i>t</i><sup>2</sup>: <i>a<sub>y</sub></i> = −9.80 m/s<sup>2</sup> (down).' }, { v:-4.9, msg:'Differentiate twice: −4.90 × 2 = −9.80.' } ] })
        ],
        hint:'Differentiate each component once for ' + V('v') + ', twice for ' + V('a') + '.',
        wrap:'<p>' + V('r') + '(3.00) = (54.0 ' + I + ' − 32.1 ' + J + ') m, ' + V('v') + '(3.00) = (18.0 ' + I + ' − 25.4 ' + J + ') m/s, <b>31.1 m/s</b>, and ' + V('a') + ' = −9.80 ' + J + ' m/s<sup>2</sup> throughout: this ball is in free fall, the subject of the next tutorial.</p>' }; })(),
      (function(){ var e = explore({ tag:'vt', v0:1, lo:0, hi:5.4, step:0.05, label:'Explore: drag the time', draw:vFig,
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(t){ var v = v20(t), a = 20 - 10 * t; return '<i>v<sub>x</sub></i> = ' + f3(v) + ' m/s,\u2003<i>a<sub>x</sub></i> = ' + f3(a) + ' m/s²: ' + (Math.abs(v) < 0.05 ? 'momentarily at rest' : Math.abs(a) < 0.05 ? 'neither speeding up nor slowing down' : (v * a > 0 ? 'speeding up' : 'slowing down')); }, note:'Compare the sign of the graph (velocity) with the sign of its slope (acceleration).' });
        return { tab:'Speeding up?', title:'Speeding up or slowing down',
        given:'<p class="utm"><i>v<sub>x</sub></i>(<i>t</i>) = 20<i>t</i> − 5<i>t</i><sup>2</sup>\u2003(m/s, <i>t</i> in s)</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('<i>a<sub>x</sub></i> at 3.0 s:', -10, { unit:'m/s<sup>2</sup>', traps:[ { v:15, msg:'That is <i>v<sub>x</sub></i>(3.0). <i>a<sub>x</sub></i> = <i>dv<sub>x</sub></i>/<i>dt</i> = 20 − 10<i>t</i>.' } ] }),
          ch('At 3.0 s the object is\u2026', [['slow', 'slowing down'], ['fast', 'speeding up']], 'slow', { fb:{ fast:'<i>v<sub>x</sub></i> = +15 m/s but <i>a<sub>x</sub></i> = −10 m/s²: opposite signs, so the speed decreases.' } }),
          ch('At 5.0 s (<i>v<sub>x</sub></i> = −25 m/s, <i>a<sub>x</sub></i> = −30 m/s²) the object is\u2026', [['fast', 'speeding up'], ['slow', 'slowing down']], 'fast', { fb:{ slow:'A negative acceleration does not mean slowing down. Both are negative: the speed increases (in the −<i>x</i> direction).' } }),
          num('Largest positive velocity:', 20, { unit:'m/s', traps:[ { v:2, msg:'That is the time (<i>a<sub>x</sub></i> = 0 at 2.0 s). Put it into <i>v<sub>x</sub></i>(<i>t</i>).' } ] })
        ],
        hint:'Same signs of <i>v</i> and <i>a</i>: speeding up. Opposite signs: slowing down. Maximum velocity where <i>a</i> = 0.',
        wrap:'<p><i>a</i>(3.0) = −10 m/s<sup>2</sup> (slowing), at 5.0 s speeding up toward −<i>x</i>, and <b><i>v</i><sub>max</sub> = 20 m/s</b> at 2.0 s. In 3D the rule is the same with the dot product: speeding up when ' + V('a') + '·' + V('v') + ' > 0.</p>' }; })()
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'From acceleration back to motion',
      subtitle:'Integrating the acceleration gives the velocity, and integrating the velocity gives the position. When the acceleration is constant, the integrals give the familiar formulas.',
      instr:INSTR, ruleTitle:'Integrating; constant acceleration', rule:CA_RULE,
      doneMsg:'',
      items:[
      { tab:'Integrate', title:'A changing acceleration: integrate',
        given:'<p>A motorboat moving at 5.0 m/s along +<i>x</i> cuts its engine. Its acceleration is then <span class="utm"><i>a<sub>x</sub></i>(<i>t</i>) = −0.250<i>t</i></span> (m/s<sup>2</sup>, <i>t</i> in s). Take <i>x</i> = 0 at <i>t</i> = 0.</p>',
        fields:[
          ch('<i>v<sub>x</sub></i>(<i>t</i>) =', [['a', '5.0 − 0.125t²'], ['b', '−0.125t²'], ['c', '5.0 − 0.250t']], 'a', { fb:{ b:'The constant of integration is the initial velocity, 5.0 m/s.', c:'Integrate: ∫−0.250<i>t dt</i> = −0.125<i>t</i><sup>2</sup>.' } }),
          num('Velocity at 2.0 s:', 4.5, { unit:'m/s', traps:[ { v:4.0, msg:'That uses <i>v</i> = <i>v</i>₀ + <i>at</i> with <i>a</i>(2.0) = −0.50 m/s², but the acceleration changes. Integrate.' } ] }),
          num('Time at which the boat stops:', tStop, { unit:'s', traps:[ { v:20, msg:'5.0 − 0.125<i>t</i><sup>2</sup> = 0 gives <i>t</i><sup>2</sup> = 40.' } ] }),
          num('Displacement until it stops:', xStop, { unit:'m', traps:[ { v:5 * tStop / 2, msg:'½(<i>v</i>₀ + <i>v</i>)<i>t</i> holds only for constant acceleration. Integrate <i>v</i>: <i>x</i> = 5.0<i>t</i> − 0.125<i>t</i><sup>3</sup>/3.' }, { v:5 * tStop, msg:'The velocity decreases: integrate it rather than multiply by the initial speed.' } ] })
        ],
        hint:['<i>v<sub>x</sub></i>(<i>t</i>) = <i>v</i><sub>0</sub> + ∫<sub>0</sub><sup><i>t</i></sup> <i>a<sub>x</sub> dt</i>.', '<i>x</i>(<i>t</i>) = ∫<sub>0</sub><sup><i>t</i></sup> (5.0 − 0.125<i>t</i><sup>2</sup>) <i>dt</i> = 5.0<i>t</i> − 0.0417<i>t</i><sup>3</sup>.'],
        wrap:'<p><i>v</i>(2.0) = 4.50 m/s; it stops at <b>6.32 s</b> after <b>21.1 m</b> (not 15.8 m, which constant-acceleration formulas would give). Integration always works; the constant-acceleration formulas are its special case.</p>' },
      { tab:'Along a line', title:'Constant acceleration in 1D: stopping a car',
        given:'<p>A car moves at 30.0 m/s along +<i>x</i>. The driver needs 0.500 s to react, then brakes with <span class="utm"><i>a<sub>x</sub></i> = −7.00 m/s<sup>2</sup></span>.</p>',
        fields:[
          num('Distance covered during the reaction time:', 15, { unit:'m' }),
          num('Braking distance, from <i>v<sup>2</sup></i> − <i>v</i><sub>0</sub><sup>2</sup> = 2<i>a<sub>x</sub></i>Δ<i>x</i>:', 900 / 14, { unit:'m', traps:[ { v:-900 / 14, msg:'Δ<i>x</i> = (0 − 30.0²)/(2 × (−7.00)): the two negatives give a positive distance.' }, { v:30 / 7 * 30, msg:'That assumes the car keeps 30.0 m/s while braking.' } ] }),
          num('Total stopping distance:', 15 + 900 / 14, { unit:'m' }),
          num('Braking time:', 30 / 7, { unit:'s' })
        ],
        hint:'Reaction: constant velocity. Braking: constant acceleration, ending at <i>v</i> = 0.',
        wrap:'<p>15.0 m + 64.3 m = <b>79.3 m</b>, with 4.29 s of braking. Because Δ<i>x</i> ∝ <i>v</i><sub>0</sub><sup>2</sup>, doubling the speed quadruples the braking distance.</p>' },
      { tab:'In a plane', title:'Constant acceleration in vector form',
        given:'<p>A particle starts at the origin with ' + V('v') + '<sub>0</sub> = (10 ' + I + ' + 20 ' + J + ') m/s. Its acceleration is constant, and at <i>t</i> = 4.0 s its velocity is 10 ' + I + ' m/s.</p>',
        fields:[
          cmp('<i>a<sub>x</sub></i>:', 0, { unit:'m/s<sup>2</sup>', atol:0.001, traps:[ { v:2.5, atol:0.01, msg:'<i>v<sub>x</sub></i> does not change (10 → 10 m/s), so <i>a<sub>x</sub></i> = 0.' } ] }),
          cmp('<i>a<sub>y</sub></i>:', -5, { unit:'m/s<sup>2</sup>', traps:[ { v:5, msg:'<i>v<sub>y</sub></i> goes from 20 to 0: Δ<i>v<sub>y</sub></i> is negative.' } ] }),
          cmp('<i>x</i>(4.0 s):', 40, { unit:'m' }),
          cmp('<i>y</i>(4.0 s):', 40, { unit:'m', traps:[ { v:80, msg:'Include ½<i>a<sub>y</sub>t</i><sup>2</sup> = ½(−5.0)(4.0)² = −40 m.' }, { v:120, msg:'<i>a<sub>y</sub></i> is negative: subtract 40 m.' } ] }),
          num('Check: 2' + V('a') + '·Δ' + V('r') + ' =', -400, { unit:'m<sup>2</sup>/s<sup>2</sup>', traps:[ { v:400, msg:'Δ<i>y</i> = +40 m but <i>a<sub>y</sub></i> = −5.0 m/s²: the dot product is negative (the speed decreased from 22.4 to 10 m/s).' } ] })
        ],
        hint:['' + V('a') + ' = Δ' + V('v') + '/Δ<i>t</i>, component by component.', 'Then <i>x</i> = <i>v</i><sub>0<i>x</i></sub><i>t</i> + ½<i>a<sub>x</sub>t</i><sup>2</sup> and <i>y</i> = <i>v</i><sub>0<i>y</i></sub><i>t</i> + ½<i>a<sub>y</sub>t</i><sup>2</sup>. The dot product: 2(<i>a<sub>x</sub></i>Δ<i>x</i> + <i>a<sub>y</sub></i>Δ<i>y</i>).'],
        wrap:'<p>' + V('a') + ' = −5.0 ' + J + ' m/s<sup>2</sup>, ' + V('r') + '(4.0) = (40 ' + I + ' + 40 ' + J + ') m, and 2' + V('a') + '·Δ' + V('r') + ' = <b>−400 m<sup>2</sup>/s<sup>2</sup></b> = <i>v</i><sup>2</sup> − <i>v</i><sub>0</sub><sup>2</sup> = 100 − 500 ✓. The vector form of the “no-time” equation uses the dot product.</p>' },
      { tab:'In 3D', title:'A spaceship fires its rockets',
        given:'<p>A spaceship moves at ' + V('v') + '<sub>0</sub> = 250 ' + I + ' m/s when its rockets fire for 5.00 s with a constant acceleration ' + V('a') + ' = (3.00 ' + I + ' + 8.00 ' + J + ' − 6.00 ' + K + ') m/s<sup>2</sup>.</p>',
        fields:[
          cmp('<i>v<sub>y</sub></i> at 5.00 s:', 40, { unit:'m/s', traps:[ { v:290, msg:'Each component changes on its own: <i>v<sub>y</sub></i> = 0 + 8.00 × 5.00.' } ] }),
          num('Speed at 5.00 s:', shipV, { unit:'m/s', traps:[ { v:265, msg:'That is only <i>v<sub>x</sub></i>. Include <i>v<sub>y</sub></i> = 40.0 and <i>v<sub>z</sub></i> = −30.0 m/s.' } ] }),
          cmp('Δ<i>x</i> during the 5.00 s:', 1287.5, { unit:'m', traps:[ { v:1250, msg:'Add ½<i>a<sub>x</sub>t</i><sup>2</sup> = 37.5 m.' } ] }),
          cmp('Δ<i>z</i>:', -75, { unit:'m', traps:[ { v:75, msg:'<i>a<sub>z</sub></i> is negative: Δ<i>z</i> = ½(−6.00)(5.00)².' } ] }),
          num('Check: <i>v</i><sup>2</sup> − <i>v</i><sub>0</sub><sup>2</sup> = 2' + V('a') + '·Δ' + V('r') + ' =', 10225, { unit:'m<sup>2</sup>/s<sup>2</sup>' })
        ],
        hint:'Use ' + V('v') + ' = ' + V('v') + '<sub>0</sub> + ' + V('a') + '<i>t</i> and Δ' + V('r') + ' = ' + V('v') + '<sub>0</sub><i>t</i> + ½' + V('a') + '<i>t</i><sup>2</sup>, one component at a time.',
        wrap:'<p>' + V('v') + ' = (265 ' + I + ' + 40.0 ' + J + ' − 30.0 ' + K + ') m/s, <b>270 m/s</b>; Δ' + V('r') + ' = (1288 ' + I + ' + 100 ' + J + ' − 75.0 ' + K + ') m; and 2' + V('a') + '·Δ' + V('r') + ' = 1.02 × 10<sup>4</sup> m<sup>2</sup>/s<sup>2</sup> = 269.7² − 250² ✓. Three independent 1D motions, one shared clock.</p>' }
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
