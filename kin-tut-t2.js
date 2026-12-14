/* =====================================================================
   KINEMATICS TUTORIAL 2 — FREE FALL AND TWO-BODY PROBLEMS
   (kin-tut-t2.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: free fall along a vertical line (eraser, baseball, coin from a balloon, last second of a fall)
   Stage 2: free fall in 2D and 3D (tossed at an angle, rifle, ball into the stands, 3D kick)
   Stage 3: two-body problems (meeting, cheetah, runners, two balls in mid-air, closest approach)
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
     NUMBERS
     ===================================================================== */
  function qroot(a, b, c, big){ var d = Math.sqrt(b * b - 4 * a * c); return big ? (-b - (a > 0 ? -d : d)) / (2 * a) : (-b + (a > 0 ? -d : d)) / (2 * a); }
  function posRoot(a, b, c){ var d = Math.sqrt(b * b - 4 * a * c), r1 = (-b + d) / (2 * a), r2 = (-b - d) / (2 * a); return Math.max(r1, r2); }
  /* eraser: y0 = 1.0 m, v0 = +5.0 m/s */
  var eT = posRoot(-4.9, 5, 1), eV = 5 - G * eT, eH = 1 + 25 / (2 * G);
  /* coin: y0 = 300 m, v0 = +10.0 m/s */
  var cy = function(t){ return 300 + 10 * t - 4.9 * t * t; }, cT = posRoot(-4.9, 10, 300), cH = 300 + 100 / (2 * G);
  /* last second h/3 */
  var lT = 1 / (1 - Math.sqrt(2 / 3)), lH = 4.9 * lT * lT;
  /* toss from 2.0 m at 10.0 m/s, 60 deg */
  var pvx = 10 * Math.cos(60 * R), pvy = 10 * Math.sin(60 * R), pT = posRoot(-4.9, pvy, 2), pX = pvx * pT, pVy = pvy - G * pT, pAng = Math.atan2(pVy, pvx) / R;
  var pT10 = posRoot(-5, pvy, 2);
  var px = function(t){ return pvx * t; }, py = function(t){ return 2 + pvy * t - 4.9 * t * t; };
  /* rifle */
  var rT = 250 / 600, rD = 4.9 * rT * rT;
  /* tennis: 30 m/s at 45 deg, caught 10.0 m higher on the way down */
  var tv = 30 * Math.cos(45 * R), tT = posRoot(-4.9, tv, -10), tT1 = (tv - Math.sqrt(tv * tv - 196)) / 9.8, tVy = tv - G * tT, tS = Math.sqrt(tv * tv + tVy * tVy), tAng = Math.atan2(tVy, tv) / R;
  /* 3D kick */
  var kT = 24 / G, kX = 6 * kT, kZ = 4 * kT, kD = Math.sqrt(kX * kX + kZ * kZ);
  /* two-body */
  var chT = 5, jT = Math.sqrt(50 / 0.025), jX = 3 * jT + 0.025 * jT * jT, jV = 3 + 0.05 * jT;
  var vrel = Math.sqrt(80 * 80 + 50 * 50), caT = 32 * 80 / (vrel * vrel), caD = 32 * 50 / vrel;

  /* =====================================================================
     FIGURES
     ===================================================================== */
  function coinFig(t){
    var p = plot({ x0:46, y0:14, w:262, h:170, xmin:0, xmax:9.4, ymin:0, ymax:330 }), s = '';
    s += p.axes([2, 4, 6, 8], [100, 200, 300], 't (s)', 'y (m)');
    s += p.curve(function(x){ return 300 + 10 * x; }, '--ut-muted', 1.2, 0, 2.8, '5 4') + sm([p.X(2.8) + 4, p.Y(328)], 'balloon', { anchor:'start' });
    s += p.curve(cy, '--mt-a', 2.2, 0, cT);
    var y = cy(t), v = 10 - G * t, P0 = p.pt(t, y);
    s += ln(P0, [P0[0], p.Y(0)], '--mt-e', 1, '3 3') + arw(P0, [P0[0], P0[1] - v * 1.6], '--mt-d', 2) + dot(P0, 4.5, '--mt-d');
    return svg(340, 206, 'Height y of a coin released from a balloon at 300 m while the balloon rises at 10.0 m/s. The coin first rises a little, to about 305 m at about 1 s, then falls, reaching the ground at about 8.9 s. The dashed line is the balloon rising. At t = ' + t.toFixed(2) + ' s the coin is at ' + y.toFixed(1) + ' m with velocity ' + v.toFixed(1) + ' m/s.', s);
  }
  function tossFig(t){
    var p = plot({ x0:36, y0:12, w:278, h:170, xmin:0, xmax:11, ymin:0, ymax:7 }), s = '';
    s += p.axes([2, 4, 6, 8, 10], [2, 4, 6], 'x (m)', 'y (m)') + p.path(px, py, 0, pT, '--mt-a', 2);
    var P0 = p.pt(px(t), py(t)), vy = pvy - G * t, k = 7;
    s += arw(P0, [P0[0] + pvx * k, P0[1]], '--mt-b', 1.8) + arw(P0, [P0[0], P0[1] - vy * k], '--mt-c', 1.8) + arw(P0, [P0[0] + pvx * k, P0[1] - vy * k], '--mt-d', 2.2);
    s += tx([P0[0] + pvx * k + 3, P0[1] + 10], 'vₓ', { anchor:'start', col:'--mt-b', size:12 }) + tx([P0[0] - 4, P0[1] - vy * k], 'v'+'ᵧ', { anchor:'end', col:'--mt-c', size:12 });
    s += dot(P0, 4.5, '--mt-e');
    return svg(340, 206, 'Path of an object tossed from 2.0 m above level ground at 10.0 m/s, 60 degrees above the horizontal. It rises to about 5.8 m and lands about 9.9 m away. At t = ' + t.toFixed(2) + ' s the velocity components are vx = ' + pvx.toFixed(2) + ' m/s (always the same) and vy = ' + vy.toFixed(2) + ' m/s.', s);
  }
  /* two bodies on one line: o = { xa, xb, box, xs, ys, xl, yl, la, lb, tmax, aria } */
  function twoFig(o, t){
    var p = plot(o.box), s = '';
    s += p.axes(o.xs, o.ys, o.tl || 't (s)', o.yl) + p.curve(o.xa, '--mt-a', 2.2, 0, o.tmax) + p.curve(o.xb, '--mt-d', 2.2, 0, o.tmax);
    var A = p.pt(t, o.xa(t)), B = p.pt(t, o.xb(t));
    s += ln([A[0], p.Y(o.box.ymin)], [A[0], p.Y(o.box.ymax)], '--ut-muted', 0.8, '3 3') + ln(A, B, '--mt-e', 2.4) + dot(A, 4, '--mt-a') + dot(B, 4, '--mt-d');
    var L = o.leg || [o.box.x0 + 50, o.box.y0 + 4]; s += sm(L, o.la, { anchor:'start', col:'--mt-a', size:10.5 }) + sm([L[0], L[1] + 13], o.lb, { anchor:'start', col:'--mt-d', size:10.5 });
    return svg(340, 214, o.aria + ' At the marked time, ' + t.toFixed(2) + ', the gap between them (orange segment) is ' + Math.abs(o.xb(t) - o.xa(t)).toFixed(2) + '.', s);
  }
  function twoTool(o){
    return explore({ tag:o.tag, v0:o.t0, lo:0, hi:o.tmax, step:o.step, label:'Explore: drag the time', draw:function(t){ return twoFig(o, t); },
      fmt:function(t){ return t.toFixed(o.dp || 2) + ' ' + (o.tu || 's'); },
      read:function(t){ var a = o.xa(t), b = o.xb(t); return o.na + ': ' + f3(a) + ' ' + o.u + ',\u2003' + o.nb + ': ' + f3(b) + ' ' + o.u + '<br>gap = ' + f3(b - a) + ' ' + o.u; },
      note:'Find the time when the gap is zero; the answers use the given values.' });
  }
  var MN = { leg:[180, 160], tag:'mn', t0:0.3, tmax:1.2, step:0.01, tu:'h', tl:'t (h)', yl:'x (mi)', u:'mi', na:'Mustapha', nb:'Nathan', la:'Mustapha', lb:'Nathan',
    xa:function(t){ return -2 + 5 * t; }, xb:function(t){ return 4 - 3 * t; },
    box:{ x0:44, y0:14, w:262, h:170, xmin:0, xmax:1.25, ymin:-2.5, ymax:4.5 }, xs:[0.25, 0.5, 0.75, 1], ys:[-2, 2, 4],
    aria:'Position versus time for two runners on an east-west line. Mustapha starts at −2.0 mi and moves east at 5.0 mi/h (rising line); Nathan starts at +4.0 mi and moves west at 3.0 mi/h (falling line). The lines cross where they meet.' };
  var CG = { tag:'cg', t0:2.5, tmax:6.5, step:0.05, yl:'x (m)', u:'m', na:'gazelle', nb:'cheetah', la:'gazelle (constant v)', lb:'cheetah (from rest)',
    xa:function(t){ return 10 * t; }, xb:function(t){ return 2 * t * t; },
    box:{ x0:44, y0:14, w:262, h:170, xmin:0, xmax:6.6, ymin:0, ymax:80 }, xs:[1, 2, 3, 4, 5, 6], ys:[20, 40, 60, 80],
    aria:'Position versus time: the gazelle runs at a constant 10 m/s (straight line) and the cheetah starts from rest at the same place with 4 m/s squared (parabola). The cheetah falls behind at first, then catches up where the curves cross at 5 s.' };
  var BB = { tag:'bb', t0:0.8, tmax:2.4, step:0.01, yl:'y (m)', u:'m', na:'ball A', nb:'ball B', la:'A: thrown up from the ground', lb:'B: dropped from 30.0 m',
    xa:function(t){ return 20 * t - 4.9 * t * t; }, xb:function(t){ return 30 - 4.9 * t * t; },
    box:{ x0:44, y0:14, w:262, h:170, xmin:0, xmax:2.5, ymin:0, ymax:32 }, xs:[0.5, 1, 1.5, 2], ys:[10, 20, 30],
    aria:'Height versus time for two balls: A thrown up from the ground at 20.0 m/s, and B dropped at the same instant from 30.0 m directly above. Both curves bend down with the same curvature; the vertical gap between them shrinks steadily and closes at 1.50 s.' };
  var ex = [MN, CG, BB].map(twoTool);
  /* closest approach: truck east from x = −32 km, car north from the intersection */
  function caFig(t){
    var p = plot({ x0:34, y0:12, w:270, h:176, xmin:-34, xmax:12, ymin:-4, ymax:28 }), s = '';
    s += p.axes([-30, -20, -10, 10], [10, 20], 'x (km)', 'y (km)');
    s += ln(p.pt(-34, 0), p.pt(12, 0), '--mt-a', 1, '4 3') + ln(p.pt(0, -4), p.pt(0, 28), '--mt-d', 1, '4 3');
    var T = p.pt(-32 + 80 * t, 0), C = p.pt(0, 50 * t);
    s += ln(T, C, '--mt-e', 2.2) + rect(T[0] - 7, T[1] - 5, 14, 10, 'fill:var(--mt-a)') + rect(C[0] - 5, C[1] - 7, 10, 14, 'fill:var(--mt-d)');
    s += sm([T[0], T[1] + 15], 'truck', { col:'--mt-a' }) + sm([C[0] + 8, C[1]], 'car', { anchor:'start', col:'--mt-d' });
    return svg(340, 214, 'Top view. The truck drives east along the x axis starting 32 km west of an intersection at the origin; the car drives north along the y axis starting at the intersection. At t = ' + t.toFixed(3) + ' h the truck is at x = ' + (-32 + 80 * t).toFixed(1) + ' km and the car at y = ' + (50 * t).toFixed(1) + ' km; the orange segment joining them is ' + Math.hypot(-32 + 80 * t, 50 * t).toFixed(2) + ' km long.', s);
  }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var FF_RULE =
    '<p><b>Free fall</b>: gravity is the only force (air resistance neglected), so near Earth\u2019s surface</p>'
    + EQ(V('a') + ' = −<i>g</i> ' + J + ',\u2003<i>g</i> = 9.80 m/s<sup>2</sup>\u2003(' + J + ' up)')
    + '<ul><li>The same for every mass, whether the object moves <b>up, down or at the top</b>. At the top <i>v<sub>y</sub></i> = 0 but <i>a<sub>y</sub></i> = −9.80 m/s<sup>2</sup>.</li>'
    + '<li>It is constant-acceleration motion: <i>y</i> = <i>y</i><sub>0</sub> + <i>v</i><sub>0<i>y</i></sub><i>t</i> − ½<i>gt</i><sup>2</sup>, <i>v<sub>y</sub></i> = <i>v</i><sub>0<i>y</i></sub> − <i>gt</i>, <i>v<sub>y</sub></i><sup>2</sup> − <i>v</i><sub>0<i>y</i></sub><sup>2</sup> = −2<i>g</i>Δ<i>y</i>.</li>'
    + '<li>An object released from something moving starts with <b>that object\u2019s velocity</b>.</li>'
    + '<li>A quadratic in <i>t</i> has two roots; keep the one that fits the situation.</li></ul>';
  var FF2_RULE =
    EQ(V('r') + '(<i>t</i>) = ' + V('r') + '<sub>0</sub> + ' + V('v') + '<sub>0</sub><i>t</i> − ½<i>gt</i><sup>2</sup> ' + J + '\u2003\u2003' + V('v') + '(<i>t</i>) = ' + V('v') + '<sub>0</sub> − <i>gt</i> ' + J)
    + '<ul><li>Same free fall, with a horizontal velocity component. <b>Horizontal components</b> (<i>x</i>, <i>z</i>) have zero acceleration: their velocities never change.</li>'
    + '<li>The <b>vertical</b> motion alone sets the time in the air; the horizontal motion just runs for that time.</li>'
    + '<li>' + V('v') + '<sub>0</sub> from speed and angle: <i>v</i><sub>0<i>x</i></sub> = <i>v</i><sub>0</sub> cos θ<sub>0</sub>, <i>v</i><sub>0<i>y</i></sub> = <i>v</i><sub>0</sub> sin θ<sub>0</sub>.</li>'
    + '<li>Many textbooks call this <i>projectile motion</i>. It is not new physics: it is ' + V('a') + ' = −<i>g</i> ' + J + ' applied to all three components. No special range formula needed.</li></ul>';
  var TB_RULE =
    '<ol style="padding-left:1.3em"><li>Choose <b>one</b> origin, one set of axes and one clock for both objects.</li>'
    + '<li>Write each object\u2019s position as a function of time: ' + V('r') + '<sub>A</sub>(<i>t</i>), ' + V('r') + '<sub>B</sub>(<i>t</i>). Use each object\u2019s own initial position, velocity and acceleration.</li>'
    + '<li><b>Meeting / catching up</b>: ' + V('r') + '<sub>A</sub>(<i>t</i>) = ' + V('r') + '<sub>B</sub>(<i>t</i>). Solve for <i>t</i>, then put it back into either equation for the place.</li>'
    + '<li><b>Largest gap</b> (on a line): when the two velocities are equal. <b>Closest approach</b> (in 2D): minimize |' + V('r') + '<sub>B</sub> − ' + V('r') + '<sub>A</sub>|, or set <i>d</i>(<i>D</i><sup>2</sup>)/<i>dt</i> = 0.</li></ol>'
    + '<p>Same acceleration (both in free fall): the gap changes at a <b>constant rate</b>, the relative velocity.</p>';

  var TUT = {
    id:'km2', grade:'sf', challenge:true, title:'Kinematics Tutorial 2: Free fall and two-body problems',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'Free fall along a vertical line',
      subtitle:'Free fall is motion with the constant acceleration −g ĵ. Up, down or at the top, the acceleration never changes.',
      instr:INSTR + ' Use g = 9.80 m/s².', ruleTitle:'Free fall', rule:FF_RULE,
      doneMsg:'Vertical free fall is under control. Next: the same free fall with a horizontal velocity component.',
      items:[
      { tab:'Eraser', title:'Tossed up, caught by the floor',
        given:'<p>An eraser is tossed straight up at 5.00 m/s from 1.00 m above the floor (' + J + ' up, origin on the floor).</p>',
        fields:[
          ch('Its acceleration at the top of its path is\u2026', [['g', '−9.80 ĵ m/s²'], ['0', 'zero'], ['up', '+9.80 ĵ m/s²']], 'g', { fb:{ '0':'The velocity is zero at the top, but it is still changing (from up to down): the acceleration is −9.80 ĵ m/s².', up:'Gravity points down: −9.80 ĵ m/s², on the way up, at the top and on the way down.' } }),
          num('Maximum height above the floor:', eH, { unit:'m', traps:[ { v:25 / 19.6, msg:'That is the rise above the release point. Add the 1.00 m starting height.' } ] }),
          num('<i>v<sub>y</sub></i> just before it hits the floor:', eV, { unit:'m/s', traps:[ { v:-eV, msg:'It is moving down: <i>v<sub>y</sub></i> is negative.' }, { v:-Math.sqrt(19.6), msg:'The eraser was tossed up at 5.00 m/s: <i>v<sub>y</sub></i><sup>2</sup> = 5.00² + 2(9.80)(1.00).' } ] }),
          num('Time in the air:', eT, { unit:'s', traps:[ { v:5 / G, msg:'That is the time to reach the top. It still has to fall back down, past the release point, to the floor.' } ] })
        ],
        hint:['<i>v<sub>y</sub></i><sup>2</sup> − <i>v</i><sub>0<i>y</i></sub><sup>2</sup> = −2<i>g</i>Δ<i>y</i>, with Δ<i>y</i> = −1.00 m from release to floor.', 'Time: 0 = 1.00 + 5.00<i>t</i> − 4.90<i>t</i><sup>2</sup>. Keep the positive root.'],
        wrap:'<p>Top at <b>2.28 m</b>; it hits the floor at <i>v<sub>y</sub></i> = −6.68 m/s after <b>1.19 s</b>. One equation covers the whole flight; there is no need to split it at the top.</p>' },
      { tab:'Baseball', title:'Up and back down',
        given:'<p>A baseball is hit straight up and caught at the same height 5.00 s later.</p>',
        fields:[
          num('Initial velocity <i>v</i><sub>0<i>y</i></sub>:', 24.5, { unit:'m/s', traps:[ { v:49, msg:'Δ<i>y</i> = 0 over 5.00 s: 0 = <i>v</i><sub>0<i>y</i></sub>(5.00) − 4.90(5.00)², so <i>v</i><sub>0<i>y</i></sub> = 4.90 × 5.00.' }, { v:12.25, msg:'0 = <i>v</i><sub>0<i>y</i></sub><i>t</i> − ½<i>gt</i><sup>2</sup> gives <i>v</i><sub>0<i>y</i></sub> = ½<i>gt</i> with <i>t</i> = 5.00 s.' } ] }),
          num('Time to reach the top:', 2.5, { unit:'s' }),
          num('Maximum height:', 24.5 * 24.5 / 19.6, { unit:'m' }),
          num('<i>v<sub>y</sub></i> when caught:', -24.5, { unit:'m/s', traps:[ { v:24.5, msg:'Same speed, but moving down: negative.' }, { v:0, msg:'It is caught on the way down, moving at the speed it was launched with.' } ] })
        ],
        hint:'Δ<i>y</i> = 0 over the whole 5.00 s; the top is halfway in time.',
        wrap:'<p><i>v</i><sub>0<i>y</i></sub> = 24.5 m/s, top after 2.50 s at <b>30.6 m</b>, caught at −24.5 m/s: the same speed as at launch, in the opposite direction.</p>' },
      (function(){ var e = explore({ tag:'coin', v0:1, lo:0, hi:+cT.toFixed(2), step:0.02, label:'Explore: drag the time', draw:coinFig,
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(t){ return '<i>y</i> = ' + f3(cy(t), 1) + ' m,\u2003<i>v<sub>y</sub></i> = ' + f3(10 - G * t) + ' m/s'; }, note:'Does the coin go down right away?' });
        return { tab:'Balloon', title:'Released from a rising balloon',
        given:'<p>A coin is released from a hot-air balloon 300 m above the ground while the balloon rises at 10.0 m/s.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          ch('The coin\u2019s initial velocity is\u2026', [['up', '+10.0 ĵ m/s (the balloon\u2019s velocity)'], ['0', 'zero (it is just let go)'], ['dn', '−10.0 ĵ m/s']], 'up', { fb:{ '0':'Released means it is no longer pushed, but it keeps the velocity it had: it was rising with the balloon.', dn:'The balloon, and the coin with it, was moving up.' } }),
          num('Highest point of the coin above the ground:', cH, { unit:'m', traps:[ { v:300, msg:'The coin keeps rising for a while after release.' } ] }),
          num('<i>v<sub>y</sub></i> 4.00 s after release:', 10 - 4 * G, { unit:'m/s', traps:[ { v:-4 * G, msg:'Start from <i>v</i><sub>0<i>y</i></sub> = +10.0 m/s, not zero.' } ] }),
          num('Time to reach the ground:', cT, { unit:'s', traps:[ { v:Math.sqrt(300 / 4.9), msg:'That assumes it starts from rest. Solve 0 = 300 + 10.0<i>t</i> − 4.90<i>t</i><sup>2</sup>.' } ] })
        ],
        hint:'Origin on the ground, ' + J + ' up: <i>y</i>(<i>t</i>) = 300 + 10.0<i>t</i> − 4.90<i>t</i><sup>2</sup>.',
        wrap:'<p>The coin rises to <b>305 m</b>, is moving at −29.2 m/s after 4.00 s, and lands after <b>8.91 s</b> (7.82 s if it had started from rest). Something released from a moving object starts with that object\u2019s velocity.</p>' }; })(),
      { tab:'Last second', title:'The last second of a fall',
        given:'<p>An object is dropped from rest from a roof of height <i>h</i>. During the last 1.00 s of its fall it covers <i>h</i>/3.</p>',
        fields:[
          ch('If <i>T</i> is the total fall time, the object falls 2<i>h</i>/3 in the first <i>T</i> − 1.00 s. So\u2026', [['a', '½g(T − 1)² = (2/3)·½gT²'], ['b', '½g(1.00)² = h/3'], ['c', '½g(T − 1)² = h/3']], 'a', { fb:{ b:'The last second does not start from rest: the object is already moving fast.', c:'In the first <i>T</i> − 1.00 s it covers the <b>first</b> two thirds of <i>h</i>.' } }),
          num('Total fall time <i>T</i>:', lT, { unit:'s', traps:[ { v:1 / (1 + Math.sqrt(2 / 3)), msg:'Take the root with <i>T</i> > 1.00 s: <i>T</i> − 1 = <i>T</i>√(2/3).' } ] }),
          num('Height <i>h</i>:', lH, { unit:'m' })
        ],
        hint:'Take the square root of both sides: <i>T</i> − 1.00 = <i>T</i>√(2/3).',
        wrap:'<p><i>T</i> = 1/(1 − √(2/3)) = <b>5.45 s</b> and <i>h</i> = ½<i>gT</i><sup>2</sup> = <b>146 m</b>. Two equations, one for the whole fall and one for part of it, sharing the unknown <i>T</i>.</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Free fall in 2D and 3D',
      subtitle:'Give a freely falling object a horizontal velocity and nothing new happens: the acceleration is still −g ĵ, so the horizontal components simply stay constant.',
      instr:INSTR + ' Use g = 9.80 m/s².', ruleTitle:'Free fall in vector form', rule:FF2_RULE,
      doneMsg:'You can follow free fall in any direction. Last stage: two objects at once.',
      items:[
      (function(){ var e = explore({ tag:'toss', v0:0.5, lo:0, hi:+pT.toFixed(2), step:0.01, label:'Explore: drag the time', draw:tossFig,
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(t){ return V('r') + ' = ' + vec([px(t), py(t)], 'm') + '<br>' + V('v') + ' = ' + vec([pvx, pvy - G * t], 'm/s'); }, note:'Which velocity component changes, and which never does?' });
        return { tab:'Toss', title:'Tossed upward at an angle',
        given:'<p>An object is tossed from 2.00 m above level ground at 10.0 m/s, 60.0° above the horizontal (origin on the ground below the launch point).</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          ch(V('v') + '<sub>0</sub> =', [['a', '(5.00 î + 8.66 ĵ) m/s'], ['b', '(8.66 î + 5.00 ĵ) m/s'], ['c', '(10.0 î + 10.0 ĵ) m/s']], 'a', { fb:{ b:'60.0° is measured from the horizontal: <i>v</i><sub>0<i>x</i></sub> = 10.0 cos 60.0°, <i>v</i><sub>0<i>y</i></sub> = 10.0 sin 60.0°.', c:'The magnitude 10.0 m/s is shared between the two components.' } }),
          num('Speed at the highest point:', 5, { unit:'m/s', traps:[ { v:0, msg:'At the top only <i>v<sub>y</sub></i> is zero; <i>v<sub>x</sub></i> = 5.00 m/s is still there.' } ] }),
          num('Time in the air:', pT, { unit:'s', traps:[ { v:pT10, msg:'That uses <i>g</i> = 10 m/s². Use 9.80 m/s².' }, { v:2 * pvy / G, msg:'That would be right if it landed at launch height. It lands 2.00 m lower: solve 0 = 2.00 + 8.66<i>t</i> − 4.90<i>t</i><sup>2</sup>.' } ] }),
          num('Horizontal distance where it lands:', pX, { unit:'m' }),
          num('Direction of the velocity at landing (degrees from +<i>x</i>):', pAng, { unit:DEG, traps:[ { v:-pAng, msg:'It is moving down: the angle is below the horizontal (negative).' } ] })
        ],
        hint:['Vertical: 0 = 2.00 + 8.66<i>t</i> − 4.90<i>t</i><sup>2</sup> gives the time. Horizontal: <i>x</i> = 5.00<i>t</i>.', 'At landing, <i>v<sub>y</sub></i> = 8.66 − 9.80<i>t</i> and θ = tan<sup>−1</sup>(<i>v<sub>y</sub></i>/<i>v<sub>x</sub></i>).'],
        wrap:'<p>5.00 m/s at the top; in the air <b>1.97 s</b>; lands <b>9.87 m</b> away with ' + V('v') + ' = (5.00 ' + I + ' − 10.7 ' + J + ') m/s, at −64.9°. (With <i>g</i> ≈ 10 m/s² the time would come out 1.94 s.)</p>' }; })(),
      { tab:'Rifle', title:'Aimed horizontally',
        given:'<p>A rifle is aimed horizontally at the bull\u2019s-eye of a target 250 m away. The bullet leaves at 600 m/s.</p>',
        fields:[
          num('Time to reach the target:', rT, { unit:'s' }),
          num('Distance below the bull\u2019s-eye where it hits:', rD, { unit:'m', traps:[ { v:2 * rD, msg:'Δ<i>y</i> = −½<i>gt</i><sup>2</sup>: do not forget the ½.' }, { v:G * rT, msg:'That is a speed (<i>gt</i>), not a drop.' } ] }),
          ch('A bullet simply dropped from the barrel at the same instant would hit the ground\u2026', [['same', 'at the same time as the fired bullet'], ['first', 'first'], ['later', 'later']], 'same', { fb:{ first:'The vertical motion of both starts with <i>v</i><sub>0<i>y</i></sub> = 0 and the same −<i>g</i> ' + J + ': identical. The horizontal velocity does not change the fall.', later:'The horizontal velocity has no effect on the vertical motion.' } })
        ],
        hint:'Horizontal: <i>t</i> = 250 m/600 m/s. Vertical: Δ<i>y</i> = −½<i>gt</i><sup>2</sup>.',
        wrap:'<p>0.417 s of flight and a drop of <b>0.851 m</b>. The horizontal and vertical motions are independent; only the time links them.</p>' },
      { tab:'Into the stands', title:'Caught higher than it was hit',
        given:'<p>A tennis ball is hit at 30.0 m/s, 45.0° above the horizontal, and caught on its way down by a spectator 10.0 m above the point where it was hit.</p>',
        fields:[
          num('Time when it is caught:', tT, { unit:'s', traps:[ { v:tT1, msg:'That is when it passes 10.0 m on the way <b>up</b>. The spectator catches it on the way down: the larger root.' } ] }),
          cmp('<i>v<sub>y</sub></i> when caught:', tVy, { unit:'m/s', traps:[ { v:-tVy, msg:'On the way down <i>v<sub>y</sub></i> is negative.' } ] }),
          num('Speed when caught:', tS, { unit:'m/s', traps:[ { v:30, msg:'It is 10.0 m higher than where it started, so it is slower than 30.0 m/s.' } ] }),
          num('Direction of the velocity (degrees from +<i>x</i>):', tAng, { unit:DEG, traps:[ { v:-tAng, msg:'Moving down: negative angle.' } ] })
        ],
        hint:'10.0 = 21.2<i>t</i> − 4.90<i>t</i><sup>2</sup> has two roots: going up and coming down.',
        wrap:'<p>Caught at <b>3.79 s</b> (it also passed that height at 0.538 s), with ' + V('v') + ' = (21.2 ' + I + ' − 15.9 ' + J + ') m/s: <b>26.5 m/s</b> at −36.9°.</p>' },
      { tab:'In 3D', title:'Free fall in three dimensions',
        given:'<p>A ball is kicked from the ground at the origin with ' + V('v') + '<sub>0</sub> = (6.00 ' + I + ' + 12.0 ' + J + ' + 4.00 ' + K + ') m/s, where ' + J + ' is up and <i>x</i>, <i>z</i> are horizontal. The ground is level.</p>',
        fields:[
          num('Time in the air:', kT, { unit:'s', traps:[ { v:12 / G, msg:'That is the time to the top. It takes as long to come down.' } ] }),
          cmp('<i>x</i> where it lands:', kX, { unit:'m' }),
          cmp('<i>z</i> where it lands:', kZ, { unit:'m' }),
          num('Distance from the kick to the landing point:', kD, { unit:'m', traps:[ { v:kX + kZ, msg:'Combine the horizontal components with Pythagoras.' } ] }),
          num('Speed just before landing:', 14, { unit:'m/s', traps:[ { v:12, msg:'That is only |<i>v<sub>y</sub></i>|. The <i>x</i> and <i>z</i> components are still there.' } ] })
        ],
        hint:'Only <i>v<sub>y</sub></i> changes. The time comes from <i>y</i> = 12.0<i>t</i> − 4.90<i>t</i><sup>2</sup> = 0; <i>x</i> and <i>z</i> grow linearly during that time.',
        wrap:'<p>In the air <b>2.45 s</b>; lands at (14.7 ' + I + ' + 9.80 ' + K + ') m, <b>17.7 m</b> away, at 14.0 m/s, the launch speed, since only <i>v<sub>y</sub></i> reversed. The “2D” case is just this with one horizontal component equal to zero.</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Two-body problems: meetings and pursuits',
      subtitle:'Two objects, one clock: write the position of each as a function of the same time, then ask when (or where) they are at the same place.',
      instr:INSTR, ruleTitle:'Strategy for two bodies', rule:TB_RULE,
      doneMsg:'',
      items:[
      { tab:'Meeting', title:'Running toward each other',
        given:'<p>Mustapha starts 2.0 mi west of a flagpole running east at a constant 5.0 mi/h. At the same moment Nathan starts 4.0 mi east of the flagpole running west at a constant 3.0 mi/h. Origin at the flagpole, +<i>x</i> east.</p>',
        fig:ex[0].fig, figInit:ex[0].figInit,
        fields:[
          ch('Nathan\u2019s position:', [['a', 'x_N = 4.0 − 3.0t'], ['b', 'x_N = 4.0 + 3.0t'], ['c', 'x_N = −4.0 + 3.0t']], 'a', { fb:{ b:'He runs west, toward −<i>x</i>: his velocity is −3.0 mi/h.', c:'He starts <b>east</b> of the flagpole: <i>x</i><sub>0</sub> = +4.0 mi.' } }),
          num('Time when they meet:', 0.75, { unit:'h', traps:[ { v:3, msg:'When two objects move toward each other the gap closes at the sum of their speeds: 6.0 mi/(5.0 + 3.0) mi/h.' }, { v:1.2, msg:'Set the positions equal: −2.0 + 5.0<i>t</i> = 4.0 − 3.0<i>t</i>.' } ] }),
          cmp('Where they meet (<i>x</i>):', 1.75, { unit:'mi', traps:[ { v:3.75, msg:'That is how far Mustapha ran. His position is −2.0 + 3.75.' } ] })
        ],
        hint:'Set <i>x</i><sub>M</sub>(<i>t</i>) = <i>x</i><sub>N</sub>(<i>t</i>) and solve for <i>t</i>.',
        wrap:'<p>They meet after <b>0.75 h</b> at <b>1.75 mi east</b> of the flagpole (check: 4.0 − 3.0 × 0.75 = 1.75 ✓).</p>' },
      { tab:'Cheetah', title:'Catching up from rest',
        given:'<p>A gazelle runs past a hidden cheetah at a constant 10.0 m/s. At that instant the cheetah starts from rest with a constant acceleration of 4.00 m/s<sup>2</sup>. Origin at the cheetah.</p>',
        fig:ex[1].fig, figInit:ex[1].figInit,
        fields:[
          num('Time for the cheetah to catch the gazelle:', chT, { unit:'s', traps:[ { v:2.5, msg:'At 2.50 s their <b>velocities</b> are equal (that is when the gap is largest). Set the positions equal: 10.0<i>t</i> = 2.00<i>t</i><sup>2</sup>.' }, { v:Math.sqrt(5), msg:'10.0<i>t</i> = ½(4.00)<i>t</i><sup>2</sup> = 2.00<i>t</i><sup>2</sup>, so <i>t</i> = 5.00 s.' } ] }),
          num('Distance from the starting point:', 50, { unit:'m' }),
          num('Cheetah\u2019s speed at that moment:', 20, { unit:'m/s', traps:[ { v:10, msg:'That is the gazelle. The cheetah has <i>v</i> = 4.00<i>t</i>.' } ] }),
          num('Largest gap before the catch:', 12.5, { unit:'m', traps:[ { v:0, msg:'The gap first grows (the cheetah is slower at first), then shrinks. It is largest when the speeds are equal, at 2.50 s.' } ] })
        ],
        hint:['Both start at <i>x</i> = 0 at <i>t</i> = 0: <i>x</i><sub>g</sub> = 10.0<i>t</i>, <i>x</i><sub>c</sub> = 2.00<i>t</i><sup>2</sup>.', 'Gap = 10.0<i>t</i> − 2.00<i>t</i><sup>2</sup>; it is largest where its derivative, 10.0 − 4.00<i>t</i>, is zero.'],
        wrap:'<p>Caught after <b>5.00 s</b>, 50.0 m from the start, with the cheetah at 20.0 m/s. The gap peaks at 12.5 m at 2.50 s, when both run at 10.0 m/s: the largest gap occurs when the velocities match.</p>' },
      { tab:'Runners', title:'Catching up from behind',
        given:'<p>Pablo runs at a constant 3.00 m/s. Jacob is 50.0 m behind him, also at 3.00 m/s, when he starts to accelerate at 0.0500 m/s<sup>2</sup>. Origin at Jacob\u2019s position at that moment.</p>',
        fields:[
          ch('Positions:', [['a', 'x_P = 50.0 + 3.00t,  x_J = 3.00t + 0.0250t²'], ['b', 'x_P = 3.00t,  x_J = 50.0 + 3.00t + 0.0250t²'], ['c', 'x_P = 50.0 + 3.00t,  x_J = 0.0250t²']], 'a', { fb:{ b:'Pablo is ahead, so he starts at +50.0 m; Jacob starts at the origin.', c:'Jacob already moves at 3.00 m/s when he starts accelerating: include 3.00<i>t</i>.' } }),
          num('Time for Jacob to catch Pablo:', jT, { unit:'s', traps:[ { v:Math.sqrt(50 / 0.05), msg:'0.0250<i>t</i><sup>2</sup> = 50.0 (the ½ is in 0.0250).' } ] }),
          num('Distance Jacob covers:', jX, { unit:'m', traps:[ { v:50, msg:'That is only the extra distance. Jacob also covers 3.00<i>t</i>.' } ] }),
          num('Jacob\u2019s speed then:', jV, { unit:'m/s' })
        ],
        hint:'The 3.00<i>t</i> terms cancel when you set the positions equal: only the gap and the acceleration matter.',
        wrap:'<p>Catch at <b>44.7 s</b> after 184 m, with Jacob at 5.24 m/s. The common 3.00 m/s cancels: relative to Pablo, Jacob starts from rest 50.0 m behind with 0.0500 m/s<sup>2</sup>.</p>' },
      { tab:'Two balls', title:'Meeting in mid-air',
        given:'<p>Ball A is thrown straight up from the ground at 20.0 m/s. At the same instant ball B is dropped from rest from 30.0 m directly above. ' + J + ' up, origin on the ground.</p>',
        fig:ex[2].fig, figInit:ex[2].figInit,
        fields:[
          num('Time when they meet:', 1.5, { unit:'s', traps:[ { v:Math.sqrt(30 / 4.9), msg:'Set <i>y</i><sub>A</sub> = <i>y</i><sub>B</sub>: 20.0<i>t</i> − 4.90<i>t</i><sup>2</sup> = 30.0 − 4.90<i>t</i><sup>2</sup>. The gravity terms cancel.' } ] }),
          num('Height where they meet:', 30 - 4.9 * 2.25, { unit:'m' }),
          cmp('<i>v<sub>y</sub></i> of ball A at that moment:', 20 - 14.7, { unit:'m/s', traps:[ { v:-5.3, msg:'Ball A is still rising: positive.' } ] }),
          ch('Seen from ball B, ball A moves\u2026', [['c', 'toward B at a constant 20.0 m/s'], ['a', 'toward B, speeding up at 9.80 m/s²'], ['s', 'toward B, slowing down']], 'c', { fb:{ a:'Both have the same acceleration −<i>g</i> ' + J + ', so their relative acceleration is zero.', s:'The relative acceleration is zero: the relative velocity stays 20.0 m/s.' } })
        ],
        hint:'Both balls are in free fall with the same −<i>g</i> ' + J + '; subtract the two position equations.',
        wrap:'<p>They meet at <b>1.50 s</b> at <b>19.0 m</b>, with A still rising at 5.30 m/s and B falling at 14.7 m/s. Because the accelerations are equal, the gap closes at a steady 20.0 m/s: 30.0 m/20.0 m/s = 1.50 s. (This is why a “monkey and hunter” shot aimed straight at a falling target hits it.)</p>' },
      (function(){ var e = explore({ tag:'ca', v0:0.1, lo:0, hi:0.5, step:0.002, label:'Explore: drag the time', draw:caFig,
          fmt:function(v){ return v.toFixed(3) + ' h'; }, read:function(t){ return 'separation = ' + f3(Math.hypot(-32 + 80 * t, 50 * t), 2) + ' km'; }, note:'Find the time of the shortest orange segment. Is it when the truck reaches the intersection?' });
        return { tab:'Closest approach', title:'Closest approach in 2D',
        given:'<p>A truck drives east at 80.0 km/h; an intersection is 32.0 km ahead of it. At that moment a car leaves the intersection driving north at 50.0 km/h. Origin at the intersection, ' + I + ' east, ' + J + ' north.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          ch('Position of the car relative to the truck, ' + V('r') + '<sub>C</sub> − ' + V('r') + '<sub>T</sub> =', [['a', '(32.0 − 80.0t) î + 50.0t ĵ'], ['b', '(−32.0 + 80.0t) î + 50.0t ĵ'], ['c', '(32.0 + 80.0t) î + 50.0t ĵ']], 'a', { fb:{ b:'That is truck minus car. The car is at 0 ' + I + ' + 50.0<i>t</i> ' + J + ' and the truck at (−32.0 + 80.0<i>t</i>) ' + I + '.', c:'The truck moves toward the intersection, so the î gap shrinks.' } }),
          num('Time of closest approach:', caT, { unit:'h', traps:[ { v:0.4, msg:'That is when the truck reaches the intersection; the car is already 20 km north by then. Minimize <i>D</i><sup>2</sup> = (32.0 − 80.0<i>t</i>)<sup>2</sup> + (50.0<i>t</i>)<sup>2</sup>.' } ] }),
          num('Smallest separation:', caD, { unit:'km', traps:[ { v:32, msg:'That is the separation at <i>t</i> = 0; it first decreases.' } ] })
        ],
        hint:['<i>D</i><sup>2</sup>(<i>t</i>) = (32.0 − 80.0<i>t</i>)<sup>2</sup> + (50.0<i>t</i>)<sup>2</sup>. Set <i>d</i>(<i>D</i><sup>2</sup>)/<i>dt</i> = 0.', '−160(32.0 − 80.0<i>t</i>) + 5000<i>t</i> = 0 gives <i>t</i> = 2560/8900 h.'],
        wrap:'<p>Closest after <b>0.288 h</b> (17.3 min), at <b>17.0 km</b>. The derivative tool from the calculus tutorial finds the minimum; the vector setup is the same as for a meeting, except the vectors never become equal.</p>' }; })()
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
