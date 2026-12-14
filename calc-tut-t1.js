/* =====================================================================
   CALCULUS TUTORIAL 1 — DERIVATIVES IN PHYSICS
   (calc-tut-t1.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: the derivative as a slope (secant to tangent, power rule, reading x-t graphs
            with a clickable point / secant / tangent tool)
   Stage 2: product, quotient and chain rules (oscillator, drag, current peak)
   Stage 3: applications (maximum height, force from potential energy, gradient, differentials)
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
      '.utroot .mttbl td,.utroot .mttbl th{border:1px solid var(--ut-line);padding:2px 7px;text-align:center}' +
      '.utroot .mtpts{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}' +
      '.utroot .mtpts button{min-height:30px;min-width:34px;padding:2px 8px;font-weight:700}' +
      '.utroot .mtpts button[aria-pressed="true"]{background:var(--mt-d);color:#111;border-color:var(--mt-d)}' +
      '.utroot svg .mtpt{cursor:pointer}';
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
  function mn(v){ return String(v).replace('-', '−'); }
  function f3(v, d){ var x = Number(v.toFixed(d === undefined ? 2 : d)); if (x === 0) x = 0; return mn(x.toFixed(d === undefined ? 2 : d)); }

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
    return p;
  }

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
  /* graph of f with the tangent line at x = v, clipped to the plot box */
  function tangentFig(o, v){
    var p = plot(o.box), s = '', y = o.f(v), m = o.df(v), d = (o.box.xmax - o.box.xmin) * 0.22;
    s += p.axes(o.xs, o.ys, o.xl, o.yl) + p.curve(o.f, '--mt-a', 2.2, o.a, o.b);
    s += clipLine(o.box, p, v, y, m, d, '--mt-d', 1.8);
    if (o.extra) s += o.extra(p, v);
    s += dot(p.pt(v, y), 4.5, '--mt-d');
    return svg(340, o.H || 214, o.aria(v), s);
  }
  function clipLine(B, p, v, y, m, d, col, w, dash){
    var xa = v - d, xb = v + d;
    if (Math.abs(m) > 1e-9) { var x1 = v + (B.ymin - y) / m, x2 = v + (B.ymax - y) / m; xa = Math.max(xa, Math.min(x1, x2)); xb = Math.min(xb, Math.max(x1, x2)); }
    xa = Math.max(xa, B.xmin); xb = Math.min(xb, B.xmax);
    return ln(p.pt(xa, y + m * (xa - v)), p.pt(xb, y + m * (xb - v)), col, w, dash);
  }
  var xf = function(t){ return 4.9 * t * t; };
  function secantFig(dt){
    var p = plot({ x0:40, y0:16, w:270, h:170, xmin:0, xmax:3.7, ymin:0, ymax:66 }), s = '', t1 = 2, t2 = 2 + dt, m = (xf(t2) - xf(t1)) / dt;
    s += p.axes([1, 2, 3], [20, 40, 60], 't (s)', 'x (m)') + p.curve(xf, '--mt-a', 2.2, 0, 3.66);
    s += ln(p.pt(1.2, xf(2) - 19.6 * 0.8), p.pt(3.0, xf(2) + 19.6 * 1.0), '--ut-muted', 1.2, '6 4');
    s += ln(p.pt(t1 - 0.5, xf(t1) - m * 0.5), p.pt(t2 + 0.25, xf(t2) + m * 0.25), '--mt-d', 1.8);
    s += dot(p.pt(t1, xf(t1)), 4, '--mt-d') + dot(p.pt(t2, xf(t2)), 4, '--mt-e');
    s += ln(p.pt(t1, xf(t1)), p.pt(t2, xf(t1)), '--mt-e', 1, '3 2') + ln(p.pt(t2, xf(t1)), p.pt(t2, xf(t2)), '--mt-e', 1, '3 2');
    s += sm([p.X(t1) + 2, p.Y(xf(t1)) + 12], 'Δt', { col:'--mt-e', anchor:'start' }) + sm([p.X(t2) + 4, p.Y((xf(t1) + xf(t2)) / 2)], 'Δx', { col:'--mt-e', anchor:'start' });
    s += sm([48, 26], 'red: secant (average v)', { anchor:'start', col:'--mt-d' }) + sm([48, 40], 'dashed: tangent at t = 2.00 s', { anchor:'start' });
    return svg(340, 212, 'Graph of x = 4.90 t squared. A secant line joins the points at t = 2.00 s and t = ' + t2.toFixed(2) + ' s; its slope, the average velocity, is ' + m.toFixed(2) + ' m/s. A dashed tangent line at t = 2.00 s has slope 19.6 m/s. As the time interval shrinks the secant approaches the tangent.', s);
  }

  /* ---- position graph with clickable points and a secant / tangent tool (challenge item) ---- */
  var xp = function(t){ return t * t * t - 6 * t * t + 9 * t + 1; }, vp = function(t){ return 3 * t * t - 12 * t + 9; };
  var PB = { x0:40, y0:16, w:270, h:160, xmin:0, xmax:4.4, ymin:0, ymax:9 }, TMAX = 4.35;
  var PTS = [['A', 0.4, -11, -8], ['B', 1, 0, -14], ['C', 1.5, 10, -8], ['D', 2, 10, -6], ['E', 2.5, 10, -8], ['F', 3, 12, 9], ['G', 4, -12, -4]];
  function dtOf(u){ u = +u; return (u < 0 ? -2 : 2) * Math.pow(Math.abs(u) / 100, 3); }
  function fdt(d){ var a = Math.abs(d); return mn(d.toFixed(a >= 0.1 ? 2 : a >= 0.001 ? 4 : 6)); }
  function fdx(v){ var a = Math.abs(v); if (a === 0 || a >= 0.01) return f3(v, 4); var e = v.toExponential(3).split('e'); return mn(e[0]) + '×10' + sup(+e[1]); }
  function sup(n){ var M = { '-':'⁻', '0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹' }; return String(n).split('').map(function(c){ return M[c] || c; }).join(''); }
  function graphState(k, u){
    var t1 = PTS[k][1], d = dtOf(u), t2 = Math.max(0, Math.min(TMAX, t1 + d));
    return { k:k, t1:t1, x1:xp(t1), t2:t2, x2:xp(t2), dt:t2 - t1, ok:Math.abs(t2 - t1) > 1e-9 };
  }
  function posFig(k, u){
    var p = plot(PB), s = '', g = graphState(k, u);
    s += p.axes([1, 2, 3, 4], [2, 4, 6, 8], 't (s)', 'x (m)') + p.curve(xp, '--mt-a', 2.2, 0, TMAX);
    s += clipLine(PB, p, g.t1, g.x1, vp(g.t1), 1.1, '--ut-muted', 1.3, '6 4');
    if (g.ok) {
      var m = (g.x2 - g.x1) / g.dt, lo = Math.min(g.t1, g.t2), hi = Math.max(g.t1, g.t2), ext = 0.35;
      s += ln(p.pt(g.t1, g.x1), p.pt(g.t2, g.x1), '--mt-e', 1, '3 2') + ln(p.pt(g.t2, g.x1), p.pt(g.t2, g.x2), '--mt-e', 1, '3 2');
      var a = Math.max(PB.xmin, lo - ext), b = Math.min(PB.xmax, hi + ext), ya = g.x1 + m * (a - g.t1), yb = g.x1 + m * (b - g.t1);
      var cl = function(t, y){ if (y > PB.ymax) return [g.t1 + (PB.ymax - g.x1) / m, PB.ymax]; if (y < PB.ymin) return [g.t1 + (PB.ymin - g.x1) / m, PB.ymin]; return [t, y]; };
      var A = cl(a, ya), Bq = cl(b, yb);
      s += ln(p.pt(A[0], A[1]), p.pt(Bq[0], Bq[1]), '--mt-d', 1.8);
    }
    PTS.forEach(function(q, i){
      var pt = p.pt(q[1], xp(q[1])), on = i === k;
      s += '<g class="mtpt" data-k="' + i + '"><circle cx="' + n1(pt[0]) + '" cy="' + n1(pt[1]) + '" r="11" style="fill:transparent"/>'
        + dot(pt, on ? 5.5 : 4, on ? '--mt-d' : '--mt-c') + tx([pt[0] + q[2], pt[1] + q[3]], q[0], { it:false, bold:true, size:13, col:on ? '--mt-d' : '--mt-c' }) + '</g>';
    });
    if (g.ok) s += dot(p.pt(g.t2, g.x2), 4.5, '--mt-e');
    s += sm([PB.x0 + 8, 204], 'red: line through both points (average v)\u2003dashed: tangent', { anchor:'start', size:9.5 });
    return svg(340, 212, 'Position x versus time t. The curve rises from 1 m at t = 0 to a peak of 5 m at t = 1 s, falls to a low of 1 m at t = 3 s, then rises to 5 m at t = 4 s. Labelled points: '
      + PTS.map(function(q){ return q[0] + ' at t = ' + q[1] + ' s'; }).join(', ') + '. Selected point ' + PTS[k][0] + ' with a dashed tangent line'
      + (g.ok ? ', and a red line to a second point at t = ' + g.t2.toFixed(3) + ' s, with slope ' + ((g.x2 - g.x1) / g.dt).toFixed(3) + ' m/s.' : '.'), s);
  }
  function posRead(k, u){
    var g = graphState(k, u), h = 'Point ' + PTS[k][0] + ': (<i>t</i>, <i>x</i>) = (' + g.t1.toFixed(2) + ' s, ' + g.x1.toFixed(3) + ' m)';
    if (!g.ok) return h + '<br>Move the slider away from 0 to place a second point.';
    return h + '<br>Second point: (' + g.t2.toFixed(Math.abs(g.dt) >= 0.1 ? 2 : Math.abs(g.dt) >= 0.001 ? 4 : 6) + ' s, ' + g.x2.toFixed(4) + ' m)'
      + '<br>Average <i>v</i> = Δ<i>x</i>/Δ<i>t</i> = ' + fdx(g.x2 - g.x1) + ' m / ' + fdt(g.dt) + ' s = <b>' + f3((g.x2 - g.x1) / g.dt, 4) + ' m/s</b>';
  }
  var graphTool = {
    fig:function(){
      var i = 'mtG' + q();
      return '<div id="' + i + 'Box">' + posFig(1, 50) + '</div>'
        + '<div class="mtpts" role="group" aria-label="Select a point">' + PTS.map(function(pq, j){ return '<button type="button" class="utbtn" data-k="' + j + '" aria-pressed="' + (j === 1) + '">' + pq[0] + '</button>'; }).join('') + '</div>'
        + '<div class="utfigctl"><label for="' + i + '"><span>Second point: Δ<i>t</i> =</span> <output id="' + i + 'Out">' + fdt(dtOf(50)) + ' s</output></label>'
        + '<input type="range" id="' + i + '" min="-100" max="100" step="1" value="50"></div>'
        + '<div class="mtread" id="' + i + 'Rd">' + posRead(1, 50) + '</div>'
        + '<p class="mtexp">Click a point (or its button) to read its coordinates. The slider is finer near the middle: Δ<i>t</i> can be made very small, on either side. <button type="button" class="utbtn" id="' + i + 'Rst" style="min-height:28px;padding:2px 8px;font-size:.95em;font-style:normal">Reset</button></p>';
    },
    figInit:function(el, api){
      var i = 'mtG' + q(), sl = document.getElementById(i), box = document.getElementById(i + 'Box'), out = document.getElementById(i + 'Out'), rd = document.getElementById(i + 'Rd'), rs = document.getElementById(i + 'Rst'), bar = el.querySelector('.mtpts');
      if (!sl) return;
      var st = api.st; if (st.k === undefined) st.k = 1; if (st.u === undefined) st.u = 50;
      sl.value = st.u;
      function draw(){
        st.u = +sl.value; box.innerHTML = posFig(st.k, st.u); rd.innerHTML = posRead(st.k, st.u);
        var g = graphState(st.k, st.u), d = g.dt; out.innerHTML = fdt(d) + ' s'; sl.setAttribute('aria-valuetext', 'Delta t = ' + U.plain(fdt(d)) + ' seconds');
        bar.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-k') === st.k)); });
      }
      function pick(k){ st.k = k; draw(); var g = graphState(k, st.u); api.say('Point ' + PTS[k][0] + ': t = ' + g.t1.toFixed(2) + ' seconds, x = ' + g.x1.toFixed(3) + ' metres.'); }
      draw();
      sl.addEventListener('input', draw);
      sl.addEventListener('change', function(){ api.say(U.plain(rd.innerHTML.replace(/<br>/g, '. '))); });
      box.addEventListener('click', function(e){ var g = e.target.closest ? e.target.closest('.mtpt') : null; if (g) pick(+g.getAttribute('data-k')); });
      bar.addEventListener('click', function(e){ var b = e.target.closest ? e.target.closest('button') : null; if (b) pick(+b.getAttribute('data-k')); });
      rs.addEventListener('click', function(){ st.k = 1; sl.value = 50; draw(); api.say('Reset: point B, delta t = 0.25 seconds.'); });
    }
  };

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var DER_RULE =
    EQ('<i>f</i> ′(<i>x</i>) = ' + fr('<i>df</i>', '<i>dx</i>') + ' = lim<sub>Δ<i>x</i>→0</sub> ' + fr('<i>f</i>(<i>x</i> + Δ<i>x</i>) − <i>f</i>(<i>x</i>)', 'Δ<i>x</i>'))
    + '<ul><li>The derivative is the <b>slope of the tangent</b>: the instantaneous rate of change.</li>'
    + '<li>Physics: <i>v</i> = <i>dx</i>/<i>dt</i> (slope of <i>x</i>–<i>t</i>), <i>a</i> = <i>dv</i>/<i>dt</i> = <i>d</i><sup>2</sup><i>x</i>/<i>dt</i><sup>2</sup> (how the slope bends).</li>'
    + '<li>Rules: (<i>c</i>)′ = 0,\u2003(<i>x<sup>n</sup></i>)′ = <i>n x</i><sup><i>n</i>−1</sup> for any <i>n</i> (1/<i>x</i> = <i>x</i><sup>−1</sup>, √<i>x</i> = <i>x</i><sup>1/2</sup>),\u2003(<i>cf</i>)′ = <i>cf</i> ′,\u2003(<i>f</i> + <i>g</i>)′ = <i>f</i> ′ + <i>g</i> ′.</li>'
    + '<li>Graph: <i>f</i> ′ > 0 rising, <i>f</i> ′ < 0 falling, <i>f</i> ′ = 0 flat (peak or valley); <i>f</i> ″ > 0 bends up, <i>f</i> ″ < 0 bends down.</li></ul>';
  var RULES2 =
    '<ul><li><b>Product:</b> (<i>fg</i>)′ = <i>f</i> ′<i>g</i> + <i>fg</i> ′</li>'
    + '<li><b>Quotient:</b> (<i>f</i>/<i>g</i>)′ = (<i>f</i> ′<i>g</i> − <i>fg</i> ′)/<i>g</i><sup>2</sup></li>'
    + '<li><b>Chain:</b> <i>d</i>/<i>dt</i> <i>f</i>(<i>u</i>(<i>t</i>)) = <i>f</i> ′(<i>u</i>) · <i>du</i>/<i>dt</i>: derivative of the outside × derivative of the inside.</li>'
    + '<li>(sin <i>u</i>)′ = cos <i>u</i> · <i>u</i>′,\u2003(cos <i>u</i>)′ = −sin <i>u</i> · <i>u</i>′,\u2003(e<sup><i>u</i></sup>)′ = e<sup><i>u</i></sup> · <i>u</i>′,\u2003(ln <i>u</i>)′ = <i>u</i>′/<i>u</i></li>'
    + '<li>These trig results need angles in <b>radians</b> (RAD mode).</li></ul>';
  var APP_RULE =
    '<ul><li><b>Extremes:</b> where <i>f</i> ′ = 0. Then <i>f</i> ″ < 0 → maximum, <i>f</i> ″ > 0 → minimum.</li>'
    + '<li><b>Force from potential energy:</b> <i>F<sub>x</sub></i> = −<i>dU</i>/<i>dx</i>: the force pushes downhill on the <i>U</i> graph. Equilibrium where <i>F</i> = 0; stable if <i>U</i> ″ > 0 (a valley).</li>'
    + '<li><b>Partial derivatives:</b> ∂<i>U</i>/∂<i>x</i> treats every other variable as a constant. <b><i>F</i></b> = −∇<i>U</i> = −(∂<i>U</i>/∂<i>x</i>, ∂<i>U</i>/∂<i>y</i>, ∂<i>U</i>/∂<i>z</i>).</li>'
    + '<li><b>Small changes:</b> Δ<i>f</i> ≈ <i>f</i> ′(<i>x</i>) Δ<i>x</i>. For <i>f</i> = <i>cx<sup>n</sup></i>: Δ<i>f</i>/<i>f</i> ≈ <i>n</i> Δ<i>x</i>/<i>x</i>.</li></ul>';

  /* ---------------- numbers ---------------- */
  var vq = function(t){ return 8 / ((t + 2) * (t + 2)); };
  var Iq = function(t){ return 6 * t * Math.exp(-2 * t); };
  var hq = function(t){ return 7 + 20 * t - 4.9 * t * t; };
  var Uq = function(x){ return 3 * Math.pow(x, 4) - 8 * x * x; }, dUq = function(x){ return 12 * x * x * x - 16 * x; };
  var xeq = Math.sqrt(4 / 3), rS = 2.50, Vs = 4 / 3 * Math.PI * Math.pow(rS, 3), dVs = 4 * Math.PI * rS * rS * 0.02;
  var OSC = { box:{ x0:40, y0:16, w:270, h:170, xmin:0, xmax:3.3, ymin:-0.26, ymax:0.26 }, f:function(t){ return 0.2 * Math.cos(4 * t); }, df:function(t){ return -0.8 * Math.sin(4 * t); },
    xs:[1, 2, 3], ys:[-0.2, 0.2], xl:'t (s)', yl:'x (m)', a:0, b:3.3, aria:function(v){ return 'Graph of x = 0.200 cos(4.00 t) over two periods, with the tangent line at t = ' + v.toFixed(2) + ' s; its slope is the velocity, ' + (-0.8 * Math.sin(4 * v)).toFixed(3) + ' m/s.'; } };
  var HGT = { box:{ x0:40, y0:16, w:270, h:170, xmin:0, xmax:4.6, ymin:0, ymax:31 }, f:hq, df:function(t){ return 20 - 9.8 * t; },
    xs:[1, 2, 3, 4], ys:[10, 20, 30], xl:'t (s)', yl:'h (m)', a:0, b:4.406, aria:function(v){ return 'Graph of the height h = 7 + 20 t − 4.9 t squared, with the tangent line at t = ' + v.toFixed(2) + ' s of slope ' + (20 - 9.8 * v).toFixed(2) + ' m/s. The tangent is horizontal at the top of the curve.'; } };
  var POT = { box:{ x0:24, y0:16, w:290, h:170, xmin:-1.8, xmax:1.8, ymin:-6, ymax:6 }, f:Uq, df:dUq, H:214,
    xs:[-1, 1], ys:[-4, 4], xl:'x (m)', yl:'U (J)', a:-1.76, b:1.76,
    extra:function(p, v){ var F = -dUq(v), L = Math.max(-60, Math.min(60, F * 6)), b = p.pt(v, Uq(v)); b = [b[0], b[1] + (Uq(v) < 0 ? 18 : -18)]; return Math.abs(L) > 2 ? arw(b, [b[0] + L, b[1]], '--mt-b', 2.2) + tx([b[0] + L + (L > 0 ? 4 : -4), b[1] - 8], 'F', { col:'--mt-b', anchor:L > 0 ? 'start' : 'end' }) : ''; },
    aria:function(v){ var F = -dUq(v); return 'Potential energy U = 3 x to the 4th minus 8 x squared: a double well with valleys near x = ±1.15 m and a hump at x = 0. At x = ' + v.toFixed(2) + ' m the tangent has slope ' + dUq(v).toFixed(2) + ' J/m, so the force, minus the slope, is ' + F.toFixed(2) + ' N, pointing ' + (Math.abs(F) < 0.05 ? 'nowhere (equilibrium)' : (F > 0 ? 'to the right' : 'to the left')) + ', downhill.'; } };
  var LET = function(list){ return list.map(function(c){ return [c, c]; }); };

  var TUT = {
    id:'cd1', grade:'sf', challenge:true, title:'Calculus Tutorial 1: Derivatives in physics',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'The derivative as a slope',
      subtitle:'Velocity is the slope of the position graph and acceleration the slope of the velocity graph. A derivative is that slope, found exactly.',
      instr:INSTR, ruleTitle:'The derivative', rule:DER_RULE,
      doneMsg:'You know what a derivative means. Next: the product, quotient and chain rules, for the functions that physics actually uses.',
      items:[
      (function(){ var e = explore({ tag:'sec', v0:1, lo:0.01, hi:1.5, step:0.01, label:'Explore: drag to shrink Δ<i>t</i>', draw:secantFig,
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(v){ return 'average <i>v</i> over [2.00, ' + (2 + v).toFixed(2) + '] s = ' + ((xf(2 + v) - xf(2)) / v).toFixed(3) + ' m/s'; }, note:'What happens to the red line as Δ<i>t</i> → 0?' });
        return { tab:'Secant → tangent', title:'From average to instantaneous velocity',
        given:'<p>A dropped ball falls a distance <span class="utm"><i>x</i>(<i>t</i>) = 4.90<i>t</i><sup>2</sup></span> (m, <i>t</i> in s). Average velocity = Δ<i>x</i>/Δ<i>t</i>.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('Average velocity from 2.00 s to 3.00 s:', xf(3) - xf(2), { unit:'m/s', traps:[ { v:xf(3) / 3, msg:'That is <i>x</i>/<i>t</i>, the average from <i>t</i> = 0. Use the change: [<i>x</i>(3.00) − <i>x</i>(2.00)]/1.00 s.' } ] }),
          num('From 2.00 s to 2.10 s:', (xf(2.1) - xf(2)) / 0.1, { unit:'m/s', traps:[ { v:xf(2.1) - xf(2), msg:'That is Δ<i>x</i>. Divide by Δ<i>t</i> = 0.10 s.' } ] }),
          num('From 2.00 s to 2.01 s:', (xf(2.01) - xf(2)) / 0.01, { unit:'m/s' }),
          num('The instantaneous velocity at 2.00 s, <i>v</i> = <i>dx</i>/<i>dt</i> = 9.80<i>t</i>:', 19.6, { unit:'m/s', traps:[ { v:xf(2) / 2, msg:'That is <i>x</i>/<i>t</i>. The slope of the tangent is the derivative, 9.80<i>t</i>.' }, { v:4.9 * 2, msg:'(<i>t</i><sup>2</sup>)′ = 2<i>t</i>: 4.90 × 2 × 2.00.' } ] })
        ],
        hint:'Average velocity = [<i>x</i>(<i>t</i><sub>2</sub>) − <i>x</i>(<i>t</i><sub>1</sub>)]/(<i>t</i><sub>2</sub> − <i>t</i><sub>1</sub>). Keep all the digits of <i>x</i>: the differences are small.',
        wrap:'<p>24.5, 20.1, 19.65 → <b>19.6 m/s</b>. As Δ<i>t</i> shrinks, the secant slope closes in on the tangent slope. That limit <i>is</i> the derivative; the power rule gets it in one step: (4.90<i>t</i><sup>2</sup>)′ = 9.80<i>t</i>.</p>' }; })(),
      { tab:'Power rule', title:'The power rule',
        given:'<p class="utm">(<i>x<sup>n</sup></i>)′ = <i>n x</i><sup><i>n</i>−1</sup></p>',
        instr:'Find each derivative, then evaluate it at the given point. Three significant figures (exact values such as 60 can be typed as they are).',
        fields:[
          num('<i>f</i>(<i>x</i>) = 5<i>x</i><sup>3</sup>: <i>f</i> ′(2.00) =', 60, { traps:[ { v:40, msg:'The exponent becomes a factor: 5 × 3<i>x</i><sup>2</sup> = 15<i>x</i><sup>2</sup>.' }, { v:120, msg:'Lower the power by one: 15<i>x</i><sup>2</sup>, not 15<i>x</i><sup>3</sup>.' } ] }),
          num('<i>g</i>(<i>x</i>) = <i>x</i><sup>2</sup> + 5<i>x</i><sup>3</sup> − 7<i>x</i><sup>4</sup>: <i>g</i> ′(1.00) =', -11, { traps:[ { v:-1, msg:'That is <i>g</i>(1.00). Differentiate term by term first: 2<i>x</i> + 15<i>x</i><sup>2</sup> − 28<i>x</i><sup>3</sup>.' } ] }),
          num('<i>h</i>(<i>x</i>) = 1/<i>x</i>: <i>h</i> ′(2.00) =', -0.25, { traps:[ { v:0.25, msg:'1/<i>x</i> = <i>x</i><sup>−1</sup>, so the derivative is −<i>x</i><sup>−2</sup>: negative (the curve falls).' }, { v:Math.log(2), msg:'ln <i>x</i> is the anti-derivative of 1/<i>x</i>, not its derivative.' } ] }),
          num('<i>k</i>(<i>x</i>) = √<i>x</i>: <i>k</i> ′(4.00) =', 0.25, { traps:[ { v:1, msg:'√<i>x</i> = <i>x</i><sup>1/2</sup>: (<i>x</i><sup>1/2</sup>)′ = ½<i>x</i><sup>−1/2</sup> = 1/(2√<i>x</i>).' }, { v:4, msg:'½<i>x</i><sup>−1/2</sup> at <i>x</i> = 4.00: ½ × ½.' } ] })
        ],
        hint:['Rewrite roots and fractions as powers first: 1/<i>x</i> = <i>x</i><sup>−1</sup>, √<i>x</i> = <i>x</i><sup>1/2</sup>.', 'Differentiate, <i>then</i> substitute the number.'],
        wrap:'<p>60, −11, −0.250, 0.250. The one rule (<i>x<sup>n</sup></i>)′ = <i>nx</i><sup><i>n</i>−1</sup> covers negative and fractional powers too, which is how you will differentiate 1/<i>r</i> and 1/<i>r</i><sup>2</sup> in gravity and electricity.</p>' },
      { tab:'Reading graphs', title:'Velocity and acceleration from a position graph',
        given:'<p>The graph shows the position of an object moving along the <i>x</i> axis. Click a lettered point to read its coordinates. The slider places a second point a time Δ<i>t</i> away; the red line through the two points has slope Δ<i>x</i>/Δ<i>t</i>, the average velocity. The dashed line is the tangent at the selected point.</p>',
        fig:graphTool.fig, figInit:graphTool.figInit,
        fields:[
          ch('Momentarily at rest at its highest position:', LET(['A', 'B', 'D', 'F', 'G']), 'B', { fb:{ F:'F is also momentarily at rest (flat tangent), but it is the <i>lowest</i> position.', A:'At A the curve is still rising: <i>v</i> > 0.', D:'At D the curve is falling steeply: <i>v</i> < 0.', G:'At G the curve is rising steeply: <i>v</i> > 0.' } }),
          ch('Moving in the −<i>x</i> direction:', LET(['A', 'E', 'G']), 'E', { miss:'<i>v</i> < 0 where the curve goes down as <i>t</i> increases.' }),
          ch('At A, the acceleration is\u2026', [['p', 'positive'], ['z', 'zero'], ['n', 'negative']], 'n', { fb:{ p:'The curve bends downward (concave down) at A: the slope is decreasing, so <i>a</i> < 0 even though <i>v</i> > 0.', z:'The slope is changing at A (it decreases toward zero at B).' } }),
          ch('At D, the acceleration is\u2026', [['p', 'positive'], ['z', 'zero'], ['n', 'negative']], 'z', { fb:{ p:'Use the tool to compare the slopes at C, D and E: the velocity is most negative at D. It stops decreasing and starts increasing there, so <i>a</i> = <i>dv</i>/<i>dt</i> = 0.', n:'Use the tool to compare the slopes at C, D and E: the velocity is most negative at D. It stops decreasing and starts increasing there, so <i>a</i> = <i>dv</i>/<i>dt</i> = 0.' } }),
          num('Velocity at C:', vp(1.5), { unit:'m/s', traps:[ { v:xp(1.5) / 1.5, msg:'That is <i>x</i>/<i>t</i>. The velocity is the slope of the tangent: shrink Δ<i>t</i> toward 0.' }, { v:-2.75, msg:'That is an average over a wide interval. Shrink Δ<i>t</i> toward 0 until the red line lies on the dashed tangent.' }, { v:xp(1.5), msg:'That is the position at C, not the slope.' } ] }),
          num('Velocity at G:', vp(4), { unit:'m/s', traps:[ { v:5, msg:'That is the position at G. The velocity is the slope of the tangent.' }, { v:1.25, msg:'That is <i>x</i>/<i>t</i>. The velocity is the slope of the tangent: shrink Δ<i>t</i> toward 0.' } ] }),
          num('Average velocity from B to F:', -2, { unit:'m/s', traps:[ { v:2, msg:'The object ends lower than it started: Δ<i>x</i> = <i>x</i><sub>F</sub> − <i>x</i><sub>B</sub> is negative.' }, { v:0, msg:'The object is at rest at both B and F, but the average velocity is Δ<i>x</i>/Δ<i>t</i>, not the average of the two velocities.' }, { v:3, msg:'That is the average of the two positions. Average velocity = Δ<i>x</i>/Δ<i>t</i>.' }, { v:-4, msg:'That is Δ<i>x</i>. Divide by Δ<i>t</i> = 2.00 s.' } ] })
        ],
        hint:['Slope → sign of <i>v</i>. Bending (concavity) → sign of <i>a</i>: bending up means <i>a</i> > 0, bending down means <i>a</i> < 0. Where the bending switches, compare the slopes on either side.', 'For a velocity, select the point and move the slider close to the middle: as Δ<i>t</i> → 0 the average velocity settles on the slope of the tangent. For an average, read both points’ coordinates and compute Δ<i>x</i>/Δ<i>t</i>.'],
        wrap:'<p>B (<i>v</i> = 0, top; F is the bottom), E (<i>v</i> < 0), <i>a</i> < 0 at A, <i>a</i> = 0 at D: the slopes at C, D and E are −2.25, −3.00 and −2.25 m/s, so the velocity is most negative at D and stops decreasing there. <b><i>v</i><sub>C</sub> = −2.25 m/s</b>, <b><i>v</i><sub>G</sub> = 9.00 m/s</b>, and the average from B to F is (1.00 m − 5.00 m)/(2.00 s) = <b>−2.00 m/s</b>, even though the object is at rest at both B and F. (The curve is <i>x</i> = <i>t</i><sup>3</sup> − 6<i>t</i><sup>2</sup> + 9<i>t</i> + 1, so <i>v</i> = 3<i>t</i><sup>2</sup> − 12<i>t</i> + 9 and <i>a</i> = 6<i>t</i> − 12.)</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Product, quotient and chain rules',
      subtitle:'Oscillations, damping and growth combine simple functions. Three rules take care of all the combinations.',
      instr:INSTR, ruleTitle:'Combining derivatives', rule:RULES2,
      doneMsg:'You can differentiate the functions physics uses. Last stage: putting derivatives to work.',
      items:[
      (function(){ var e = explore({ tag:'osc', v0:0.5, lo:0, hi:3.2, step:0.02, label:'Explore: drag the time', draw:function(v){ return tangentFig(OSC, v); },
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(v){ return '<i>x</i> = ' + f3(0.2 * Math.cos(4 * v), 3) + ' m,\u2003slope <i>v</i> = ' + f3(-0.8 * Math.sin(4 * v), 3) + ' m/s'; }, note:'Where is the slope largest? Where is it zero?' });
        return { tab:'Oscillator', title:'The chain rule: an oscillating cart',
        given:'<p class="utm"><i>x</i>(<i>t</i>) = 0.200 cos(4.00<i>t</i>)\u2003(m, <i>t</i> in s, angle in rad)</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          ch('<i>v</i>(<i>t</i>) =', [['a', '−0.800 sin(4.00t)'], ['b', '−0.200 sin(4.00t)'], ['c', '0.800 sin(4.00t)']], 'a', { fb:{ b:'Chain rule: multiply by the derivative of the inside, 4.00.', c:'(cos <i>u</i>)′ = −sin <i>u</i>: keep the minus sign.' } }),
          num('<i>v</i>(0.500 s) =', -0.8 * Math.sin(2), { unit:'m/s', traps:[ { v:-0.2 * Math.sin(2), msg:'Missing the chain-rule factor 4.00.' }, { v:-0.8 * Math.sin(2 * R), msg:RADMODE } ] }),
          num('<i>a</i>(0.500 s) =', -3.2 * Math.cos(2), { unit:'m/s<sup>2</sup>', traps:[ { v:3.2 * Math.cos(2), msg:'(sin <i>u</i>)′ = +cos <i>u</i>, and the −0.800 in front stays: <i>a</i> = −3.20 cos(4.00<i>t</i>).' }, { v:-0.8 * Math.cos(2), msg:'The chain rule gives another factor of 4.00.' } ] }),
          num('The ratio <i>a</i>(<i>t</i>)/<i>x</i>(<i>t</i>) (the same at every time):', -16, { unit:'s<sup>−2</sup>', traps:[ { v:16, msg:'<i>a</i> and <i>x</i> always have opposite signs.' }, { v:-4, msg:'Two derivatives, two factors of 4.00.' } ] })
        ],
        hint:'Each derivative of cos(4.00<i>t</i>) or sin(4.00<i>t</i>) brings out a factor 4.00 (chain rule), and the function switches between sin and cos.',
        wrap:'<p><i>v</i>(0.500) = <b>−0.727 m/s</b>, <i>a</i>(0.500) = 1.33 m/s<sup>2</sup>, and <i>a</i> = −16.0 <i>x</i> = −<i>ω</i><sup>2</sup><i>x</i> with <i>ω</i> = 4.00 rad/s. That relation is the definition of simple harmonic motion.</p>' }; })(),
      { tab:'Drag', title:'Exponentials: slowing down in a fluid',
        given:'<p>A boat coasts with its engine off: <span class="utm"><i>v</i>(<i>t</i>) = 20.0 e<sup>−<i>t</i>/5.00</sup></span> (m/s, <i>t</i> in s).</p>',
        fields:[
          num('<i>a</i>(0) =', -4, { unit:'m/s<sup>2</sup>', traps:[ { v:4, msg:'(e<sup>−<i>t</i>/5</sup>)′ = −(1/5.00) e<sup>−<i>t</i>/5</sup>: the boat slows, so <i>a</i> < 0.' }, { v:-20, msg:'Chain rule: the inside −<i>t</i>/5.00 has derivative −1/5.00.' }, { v:-100, msg:'Divide by 5.00, do not multiply.' } ] }),
          num('<i>a</i>(5.00 s) =', -4 * Math.exp(-1), { unit:'m/s<sup>2</sup>', traps:[ { v:-4 * Math.exp(-5), msg:'The exponent is −<i>t</i>/5.00 = −1 at <i>t</i> = 5.00 s.' } ] }),
          ch('So the acceleration is\u2026', [['a', 'a = −v / 5.00 s: proportional to the speed'], ['b', 'a constant'], ['c', 'a = −v² / 5.00']], 'a', { fb:{ b:'It shrinks as the boat slows: compare <i>a</i>(0) and <i>a</i>(5.00).', c:'<i>a</i> = −(20.0/5.00) e<sup>−<i>t</i>/5</sup> = −<i>v</i>/5.00, linear in <i>v</i>.' } })
        ],
        hint:'(e<sup><i>kt</i></sup>)′ = <i>k</i> e<sup><i>kt</i></sup> with <i>k</i> = −1/5.00 s<sup>−1</sup>.',
        wrap:'<p><i>a</i>(0) = <b>−4.00 m/s<sup>2</sup></b>, <i>a</i>(5.00) = −1.47 m/s<sup>2</sup>. An exponential is its own derivative up to a factor: that is why drag proportional to <i>v</i> produces exponential slowing.</p>' },
      { tab:'Product rule', title:'The product rule and a maximum',
        given:'<p>The current in a circuit after a switch is closed: <span class="utm"><i>I</i>(<i>t</i>) = 6.00 <i>t</i> e<sup>−2.00<i>t</i></sup></span> (A, <i>t</i> in s).</p>',
        fields:[
          ch('<i>dI</i>/<i>dt</i> =', [['a', '6.00 e^(−2.00t) (1 − 2.00t)'], ['b', '−12.0 t e^(−2.00t)'], ['c', '6.00 e^(−2.00t)']], 'a', { fb:{ b:'That differentiates only the exponential. Product rule: (<i>t</i>)′ e<sup>−2<i>t</i></sup> + <i>t</i> (e<sup>−2<i>t</i></sup>)′.', c:'That differentiates only the <i>t</i>. Product rule: both parts.' } }),
          num('<i>dI</i>/<i>dt</i> at <i>t</i> = 0.250 s:', 6 * Math.exp(-0.5) * 0.5, { unit:'A/s', traps:[ { v:-12 * 0.25 * Math.exp(-0.5), msg:'Use the full product rule.' } ] }),
          num('Time of the maximum current (<i>dI</i>/<i>dt</i> = 0):', 0.5, { unit:'s', traps:[ { v:2, msg:'1 − 2.00<i>t</i> = 0 gives <i>t</i> = 1/2.00.' } ] }),
          num('Maximum current:', Iq(0.5), { unit:'A' })
        ],
        hint:'e<sup>−2.00<i>t</i></sup> is never zero, so <i>dI</i>/<i>dt</i> = 0 only where 1 − 2.00<i>t</i> = 0.',
        wrap:'<p><i>dI</i>/<i>dt</i> = 1.82 A/s at 0.250 s; the current peaks at <b>0.500 s</b> at <b>1.10 A</b>, then decays. Setting a derivative to zero is how you find every peak, and the product rule is usually needed to get that derivative.</p>' },
      { tab:'Quotient rule', title:'The quotient rule',
        given:'<p>A cart’s position: <span class="utm"><i>x</i>(<i>t</i>) = 4.00<i>t</i>/(<i>t</i> + 2.00)</span> (m, <i>t</i> in s).</p>',
        fields:[
          num('<i>v</i>(0) =', 2, { unit:'m/s', traps:[ { v:4, msg:'The derivative of a quotient is not the quotient of the derivatives (4.00/1). Use (<i>f</i> ′<i>g</i> − <i>fg</i> ′)/<i>g</i><sup>2</sup>.' } ] }),
          num('<i>v</i>(2.00 s) =', vq(2), { unit:'m/s', traps:[ { v:8 / 4, msg:'Square the denominator: (<i>t</i> + 2.00)<sup>2</sup> = 16.0.' } ] }),
          num('After a very long time, the cart approaches the position:', 4, { unit:'m', traps:[ { v:0, msg:'The <i>velocity</i> goes to zero; the position approaches 4.00<i>t</i>/<i>t</i> = 4.00 m.' } ] })
        ],
        hint:'<i>f</i> = 4.00<i>t</i>, <i>g</i> = <i>t</i> + 2.00: <i>v</i> = [4.00(<i>t</i> + 2.00) − 4.00<i>t</i>]/(<i>t</i> + 2.00)<sup>2</sup> = 8.00/(<i>t</i> + 2.00)<sup>2</sup>.',
        wrap:'<p><i>v</i> = 8.00/(<i>t</i> + 2.00)<sup>2</sup>: <b>2.00 m/s</b> at the start, 0.500 m/s at 2.00 s, and the cart creeps toward <i>x</i> = 4.00 m without ever reaching it.</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Putting derivatives to work',
      subtitle:'Maximum height, force from potential energy, stability, and the size of an uncertainty: all are derivatives.',
      instr:INSTR, ruleTitle:'Applications', rule:APP_RULE,
      doneMsg:'',
      items:[
      (function(){ var e = explore({ tag:'top', v0:1, lo:0, hi:4.4, step:0.02, label:'Explore: drag the time', draw:function(v){ return tangentFig(HGT, v); },
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(v){ return 'slope <i>dh</i>/<i>dt</i> = ' + f3(20 - 9.8 * v) + ' m/s'; }, note:'Find the time where the tangent is flat.' });
        return { tab:'Highest point', title:'Maximum height',
        given:'<p class="utm"><i>h</i>(<i>t</i>) = 7.00 + 20.0<i>t</i> − 4.90<i>t</i><sup>2</sup>\u2003(m, <i>t</i> in s)</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('Time of the maximum (<i>dh</i>/<i>dt</i> = 0):', 20 / 9.8, { unit:'s', traps:[ { v:20 / 4.9, msg:'<i>dh</i>/<i>dt</i> = 20.0 − 9.80<i>t</i> (the 2 from the power rule).' } ] }),
          num('Maximum height:', hq(20 / 9.8), { unit:'m', traps:[ { v:hq(20 / 9.8) - 7, msg:'Do not forget the 7.00 m starting height.' } ] }),
          num('<i>d</i><sup>2</sup><i>h</i>/<i>dt</i><sup>2</sup> =', -9.8, { unit:'m/s<sup>2</sup>' }),
          ch('So the critical point is a\u2026', [['max', 'maximum'], ['min', 'minimum']], 'max', { fb:{ min:'A negative second derivative means the curve bends down: a peak.' } })
        ],
        hint:'Set the derivative to zero and solve for <i>t</i>, then put that <i>t</i> back into <i>h</i>(<i>t</i>).',
        wrap:'<p><i>t</i> = 2.04 s, <b><i>h</i><sub>max</sub> = 27.4 m</b>, and <i>h</i> ″ = −<i>g</i>: the acceleration. At the top the velocity is zero but the acceleration is still −9.80 m/s<sup>2</sup>.</p>' }; })(),
      (function(){ var e = explore({ tag:'pot', v0:0.5, lo:-1.7, hi:1.7, step:0.01, label:'Explore: drag the position', draw:function(v){ return tangentFig(POT, v); },
          fmt:function(v){ return v.toFixed(2) + ' m'; }, read:function(v){ return '<i>U</i> = ' + f3(Uq(v)) + ' J,\u2003<i>F</i> = −<i>dU</i>/<i>dx</i> = ' + f3(-dUq(v)) + ' N'; }, note:'The green arrow is the force: it always points downhill.' });
        return { tab:'Force from U', title:'Force from potential energy',
        given:'<p class="utm"><i>U</i>(<i>x</i>) = 3.00<i>x</i><sup>4</sup> − 8.00<i>x</i><sup>2</sup>\u2003(J, <i>x</i> in m)</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('<i>F</i>(0.500 m) = −<i>dU</i>/<i>dx</i> =', -dUq(0.5), { unit:'N', traps:[ { v:dUq(0.5), msg:'<i>F</i> = <b>−</b><i>dU</i>/<i>dx</i>: the force points downhill.' }, { v:Uq(0.5), msg:'That is <i>U</i>. The force is minus its slope.' } ] }),
          num('Equilibrium position with <i>x</i> > 0:', xeq, { unit:'m', traps:[ { v:4 / 3, msg:'12.0<i>x</i><sup>2</sup> = 16.0 gives <i>x</i><sup>2</sup> = 4/3; take the square root.' } ] }),
          num('<i>U</i> ″ at that position:', 36 * xeq * xeq - 16, { unit:'J/m<sup>2</sup>' }),
          ch('The equilibrium at <i>x</i> = 0 is\u2026', [['u', 'unstable'], ['s', 'stable']], 'u', { fb:{ s:'<i>U</i> ″(0) = −16.0 < 0: a hilltop. Nudge it and the force pushes it farther away.' } })
        ],
        hint:'<i>dU</i>/<i>dx</i> = 12.0<i>x</i><sup>3</sup> − 16.0<i>x</i>; <i>U</i> ″ = 36.0<i>x</i><sup>2</sup> − 16.0.',
        wrap:'<p><i>F</i>(0.500) = <b>+6.50 N</b> (pushes right, downhill toward the valley). Equilibria: <i>x</i> = 0 (hilltop, unstable) and ±1.15 m (valleys, <i>U</i> ″ = 32.0 > 0, stable). Reading forces off an energy graph is a skill you will use for springs, molecules and orbits.</p>' }; })(),
      { tab:'Gradient', title:'Partial derivatives and the gradient',
        given:'<p class="utm"><i>U</i>(<i>x</i>, <i>y</i>) = 2.00<i>x</i><sup>2</sup> + 3.00<i>xy</i>\u2003(J, <i>x</i> and <i>y</i> in m), at the point (1.00 m, 2.00 m)</p>',
        fields:[
          num('∂<i>U</i>/∂<i>x</i> = 4.00<i>x</i> + 3.00<i>y</i> =', 10, { unit:'J/m', traps:[ { v:4, msg:'Treat <i>y</i> as a constant, not as zero: ∂(3.00<i>xy</i>)/∂<i>x</i> = 3.00<i>y</i>.' } ] }),
          num('∂<i>U</i>/∂<i>y</i> =', 3, { unit:'J/m', traps:[ { v:6, msg:'∂(3.00<i>xy</i>)/∂<i>y</i> = 3.00<i>x</i>, and 2.00<i>x</i><sup>2</sup> has no <i>y</i>.' } ] }),
          num('<i>F<sub>x</sub></i> =', -10, { unit:'N', traps:[ { v:10, msg:'<b><i>F</i></b> = −∇<i>U</i>.' } ] }),
          num('<i>F<sub>y</sub></i> =', -3, { unit:'N', traps:[ { v:3, msg:'<b><i>F</i></b> = −∇<i>U</i>.' } ] }),
          num('|<b><i>F</i></b>| =', Math.sqrt(109), { unit:'N', traps:[ { v:13, msg:'Combine components with Pythagoras, not by adding.' } ] })
        ],
        hint:'For ∂/∂<i>x</i>, pretend <i>y</i> is a fixed number like 2.00; for ∂/∂<i>y</i>, pretend <i>x</i> is fixed.',
        wrap:'<p>∇<i>U</i> = (10.0, 3.00) J/m, so <b><i>F</i></b> = (−10.0, −3.00) N, <b>10.4 N</b>, pointing in the direction in which <i>U</i> decreases fastest.</p>' },
      { tab:'Small changes', title:'Differentials and uncertainty',
        given:'<p>The radius of a ball bearing is measured as <span class="utm"><i>r</i> = 2.50 ± 0.0200 cm</span>. <span class="utm"><i>V</i> = (4/3)π<i>r</i><sup>3</sup></span>.</p>',
        fields:[
          num('<i>V</i> =', Vs, { unit:'cm<sup>3</sup>' }),
          num('Uncertainty in <i>V</i>: <i>dV</i> = 4π<i>r</i><sup>2</sup> <i>dr</i> =', dVs, { unit:'cm<sup>3</sup>', traps:[ { v:4 / 3 * Math.PI * Math.pow(0.02, 3), msg:'Not the volume of a 0.0200 cm sphere: differentiate, <i>dV</i> = (<i>dV</i>/<i>dr</i>) <i>dr</i>.' } ] }),
          num('Percent uncertainty in <i>V</i>:', dVs / Vs * 100, { unit:'%', traps:[ { v:0.02 / 2.5 * 100, msg:'That is the percent uncertainty in <i>r</i>. For <i>r</i><sup>3</sup> it is three times larger.' } ] })
        ],
        hint:'Relative uncertainty: <i>dV</i>/<i>V</i> = 3 <i>dr</i>/<i>r</i> (power rule).',
        wrap:'<p><i>V</i> = 65.5 ± 1.6 cm<sup>3</sup>: <b>2.40%</b>, three times the 0.800% in <i>r</i>. This is the power rule for uncertainties from the uncertainty tutorials, and the reason a radius must be measured more carefully than anything it is cubed into.</p>' }
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
