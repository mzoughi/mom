/* =====================================================================
   KINEMATICS TUTORIAL 3 — CURVED PATHS AND ROTATION
   (kin-tut-t3.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: curved paths (parallel vs perpendicular acceleration, concepts, circle in unit vectors, centripetal)
   Stage 2: rotation with the same concepts (theta(t) derivatives, right-hand rule, constant alpha up and down, integrating alpha(t))
   Stage 3: linking rotation to points (two bugs, tangential + centripetal, varying speed on a circle, braking in a curve)
   Each stage offers a one-try challenge; sliders explore, answers use the given values.
   Debugging: set window.utDebug = true before the scripts load (see unc-tut-core.js).
   ===================================================================== */
(function(){
'use strict';
  var U = window.UTCore; if (!U) return;
  var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
  function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
  function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
  function cmp(label, ans, o){ return num(label, ans, o); }
  function q(){ return thisq; }
  var R = Math.PI / 180, DEG = '°', G = 9.80, TAU = 2 * Math.PI;
  var INSTR = 'Work through the boxes in order. Give at least three significant figures: your answer and the correct answer are both rounded to three significant figures and compared, and a difference of 1 in the third digit is accepted to allow for rounding in earlier steps. Signs matter: a component along −<i>x</i> is negative.';
  var DEGMODE = 'Your calculator is in <b>radian</b> mode. Switch it to <b>degree</b> mode (DEG) and recompute.';
  var RADMODE = 'Your calculator is in <b>degree</b> mode. Here the angle is in radians: switch to <b>radian</b> mode (RAD) and recompute.';
  var I = '<b>î</b>', J = '<b>ĵ</b>', K = '<b>k̂</b>';
  function V(s){ return '<b><i>' + s + '</i></b>'; }
  function SV(s){ return '<tspan font-weight="700">' + s + '</tspan>'; }
  function vec(c, u){ var t = [], n = [I, J, K]; c.forEach(function(x, k){ if (x === null) return; var s = Number(x.toPrecision(3)).toString().replace('-', '−'); t.push((t.length ? (x >= 0 ? '+ ' : '− ') : '') + (t.length ? s.replace('−', '') : s) + ' ' + n[k]); }); return '(' + t.join(' ') + ')' + (u ? ' ' + u : ''); }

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
  function arc(c, r, a1, a2, lab, o){
    o = o || {};
    if (Math.abs(a2 - a1) < 0.01) return '';
    var lo = Math.min(a1, a2), hi = Math.max(a1, a2), p1 = P(c, lo, r), p2 = P(c, hi, r), big = (hi - lo) > 180 ? 1 : 0, col = o.col || '--mt-e';
    var s = '<path d="M' + n1(p1[0]) + ' ' + n1(p1[1]) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + n1(p2[0]) + ' ' + n1(p2[1]) + '" style="fill:none;stroke:var(' + col + ');stroke-width:' + (o.w || 1.5) + '"/>';
    if (lab) s += tx(P(c, (lo + hi) / 2, r + (o.off || 11)), lab, { col:col, size:o.size || 13 });
    return s;
  }
  function circ(c, r, style){ return '<circle cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="' + n1(r) + '" style="' + style + '"/>'; }
  function dot(p, r, col){ return circ(p, r || 3, 'fill:var(' + (col || '--ut-text') + ')'); }
  function pline(pts, col, w, dash){ return '<polyline points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="fill:none;stroke:var(' + (col || '--ut-text') + ');stroke-width:' + (w || 1.6) + (dash ? ';stroke-dasharray:' + dash : '') + ';stroke-linejoin:round"/>'; }
  function poly(pts, style){ return '<polygon points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="' + style + '"/>'; }
  function rect(x, y, w, h, style){ return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" style="' + style + '"/>'; }
  function mn(v){ return String(v).replace('-', '−'); }
  function f3(v, d){ d = d === undefined ? 2 : d; var x = Number(v.toFixed(d)); if (x === 0) x = 0; return mn(x.toFixed(d)); }
  /* arrow from p along screen-direction (dx, dy) of length L */
  function arrL(p, ang, L, col, w){ return arw(p, P(p, ang, L), col, w); }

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
  function SB(s){ return '<tspan baseline-shift="sub" font-size="9">' + s + '</tspan>'; }

  /* =====================================================================
     NUMBERS
     ===================================================================== */
  /* stage 1 */
  var aMag = Math.sqrt(5), aPar = 0.4, aPerp = Math.sqrt(5 - 0.16), phi0 = -Math.acos(aPar / aMag) / R;
  var cR = 2.00, cW = 3.00, cT = 0.500, cAng = cW * cT;
  var jetR = 134.1 * 134.1 / G, fanW = 360 * TAU / 60, fanA = 0.100 * fanW * fanW, runV = 200 / 23.2, runA = runV * runV / 30;
  /* stage 2 */
  var th = function(t){ return 5 + 10 * t + 2 * t * t * t; }, om = function(t){ return 10 + 6 * t * t; };
  var dW = 450 * TAU / 60, dA = dW / 2.5, dTh = 0.5 * dW * 2.5;
  var cfW = 3600 * TAU / 60, cfTh = 50 * TAU, cfA = -cfW * cfW / (2 * cfTh), cfT = 2 * cfTh / cfW;
  /* stage 3 */
  var bW = TAU, wA = (10 * Math.PI - 4) / 2, wR = 0.100;
  var wOm = function(t){ return 2 + wA * t; }, wTh = function(t){ return 2 * t + 0.5 * wA * t * t; };
  var w6 = wOm(0.6), wAt = wR * wA, wAc = wR * w6 * w6, wAtot = Math.sqrt(wAt * wAt + wAc * wAc), wAng = Math.atan(wAt / wAc) / R;
  var sV = 4 - 6 / 4, sAc = sV * sV / 2, sAt = 12 / 8, sA = Math.sqrt(sAc * sAc + sAt * sAt), sAng = Math.atan(sAc / sAt) / R;
  var kV = 60 / 3.6, kAc = kV * kV / 150, kAt = -9 / 3.6, kA = Math.sqrt(kAc * kAc + kAt * kAt), kAng = 180 - Math.atan(kAc / -kAt) / R;

  /* =====================================================================
     FIGURES
     ===================================================================== */
  /* acceleration at angle phi (deg, + = counterclockwise) from the velocity */
  function paFig(phi){
    var O = [110, 118], s = '', L = 130, A = 38 * aMag, c = Math.cos(phi * R), sn = Math.sin(phi * R);
    var par = A * c, perp = A * sn, tip = P(O, phi, A);
    /* a hint of the path: an arc bending toward the perpendicular part */
    var k = perp / 4000, pts = [];
    for (var i = -12; i <= 30; i++){ var x = i * 6; pts.push([O[0] + x, O[1] - k * x * x]); }
    s += pline(pts, '--ut-muted', 1.2, '5 4') + sm([O[0] - 66, O[1] + (perp >= 0 ? 16 : -12)], 'path', {});
    s += arrL(O, 0, L, '--mt-a', 2.6) + tx(P(O, 0, L + 10), SV('v'), { anchor:'start', col:'--mt-a' });
    s += ln(tip, P(O, 0, par), '--ut-muted', 1, '3 3') + ln(tip, P(O, 90 * (perp >= 0 ? 1 : -1), Math.abs(perp)), '--ut-muted', 1, '3 3');
    if (Math.abs(par) > 3) s += arrL(O, par >= 0 ? 0 : 180, Math.abs(par), '--mt-b', 3.4) + tx(P(P(O, par >= 0 ? 0 : 180, Math.abs(par) / 2), perp >= 0 ? -90 : 90, 13), SV('a') + SB('∥'), { col:'--mt-b', size:12 });
    if (Math.abs(perp) > 3) s += arrL(O, perp >= 0 ? 90 : -90, Math.abs(perp), '--mt-c', 3.4) + tx(P(P(O, perp >= 0 ? 90 : -90, Math.abs(perp) / 2), par >= 0 ? 180 : 0, 9), SV('a') + SB('⊥'), { col:'--mt-c', size:12, anchor:par >= 0 ? 'end' : 'start' });
    s += arw(O, tip, '--mt-d', 2.2) + tx(P(O, phi, A + 12), SV('a'), { col:'--mt-d' });
    s += arc(O, 22, Math.min(0, phi), Math.max(0, phi), '', {}) + tx(P(O, phi / 2, 34), 'φ', { col:'--mt-e', size:13 }) + dot(O, 4);
    var spd = Math.abs(par) < 3 ? 'speed not changing' : (par > 0 ? 'speeding up' : 'slowing down'), turn = Math.abs(perp) < 3 ? 'going straight' : (perp > 0 ? 'turning left (counterclockwise)' : 'turning right (clockwise)');
    s += sm([8, 12], spd + ', ' + turn, { anchor:'start', size:11, col:'--ut-text' });
    return svg(340, 222, 'Velocity v points to the right. The acceleration a makes angle phi = ' + phi.toFixed(0) + ' degrees with v. Its component along v, a parallel, is ' + (aMag * c).toFixed(2) + ' m/s squared and its component perpendicular to v is ' + (aMag * Math.abs(sn)).toFixed(2) + '. The object is ' + spd + ' and ' + turn + '. A dashed path bends toward the perpendicular component.', s);
  }
  function circFig(t){
    var C = [150, 112], r = 80, a = cW * t / R, Pp = P(C, a, r), s = '';
    s += arw([C[0] - r - 24, C[1]], [C[0] + r + 34, C[1]], '--ut-muted', 1.1) + arw([C[0], C[1] + r + 16], [C[0], C[1] - r - 18], '--ut-muted', 1.1);
    s += tx([C[0] + r + 32, C[1] + 12], 'x', { anchor:'end', size:13 }) + tx([C[0] + 9, C[1] - r - 14], 'y', { anchor:'start', size:13 });
    s += circ(C, r, 'fill:none;stroke:var(--ut-text);stroke-width:1.3');
    s += arw(C, Pp, '--mt-c', 1.8) + tx(P(P(C, a, r * 0.4), a - 90, 12), SV('r'), { col:'--mt-c' });
    s += arw(Pp, P(Pp, a + 90, 56), '--mt-a', 2.4) + tx(P(Pp, a + 90, 68), SV('v'), { col:'--mt-a' });
    s += arw(Pp, P(Pp, a + 180, 48), '--mt-d', 2.4) + tx(P(P(Pp, a + 180, 38), a + 90, 12), SV('a'), { col:'--mt-d' });
    s += arc(C, 20, 0, ((a % 360) + 360) % 360, 'ωt', { off:10 }) + dot(Pp, 4.5, '--mt-e') + dot(C, 2.5);
    return svg(300, 224, 'A particle moves counterclockwise on a circle of radius 2.00 m at 3.00 rad/s. At t = ' + t.toFixed(2) + ' s its position vector r makes angle ' + ((cW * t / R) % 360).toFixed(0) + ' degrees with the x axis. The velocity v is tangent to the circle and the acceleration a points from the particle to the centre, opposite to r.', s);
  }
  function wheelFig(o){
    o = o || {};
    var C = [150, 124], r = 78, s = '', d = o.dir || 1;
    s += circ(C, r + 6, 'fill:#3a3f46;stroke:#1d2126;stroke-width:2') + circ(C, r - 4, 'fill:var(--ut-inset);stroke:#9aa3ad;stroke-width:3');
    for (var k = 0; k < 16; k++) s += ln(C, P(C, k * 22.5, r - 6), '--ut-muted', 0.8);
    s += dot(C, 7);
    var a1 = d > 0 ? 105 : 75, a2 = d > 0 ? 160 : 20, p2 = P(C, a2, r + 18);
    s += arc(C, r + 18, Math.min(a1, a2), Math.max(a1, a2), '', { col:'--ut-text', w:1.6 });
    s += arw(P(C, a2 - 6 * d, r + 18), p2, '--ut-text', 1.6);
    [['A', 90], ['B', 0], ['C', 270], ['D', 180]].forEach(function(l){ s += tx(P(C, l[1], r + 34), l[0], { it:false, size:13 }); });
    return svg(300, 252, 'A wheel in the plane of the page with points A at the top, B on the right, C at the bottom and D on the left. A curved arrow near the top shows the wheel turning ' + (d > 0 ? 'counterclockwise (from A toward D)' : 'clockwise') + ' as you look at it.', s);
  }
  function accWheel(t){
    var C = [150, 112], r = 84, s = '', ang = wTh(t) / R + 0, Pp = P(C, ang, r), w = wOm(t), at = wR * wA, ac = wR * w * w, tot = Math.sqrt(at * at + ac * ac), Lm = 74;
    var Lt = Lm * at / tot, Lc = Lm * ac / tot;
    s += circ(C, r, 'fill:none;stroke:var(--ut-text);stroke-width:1.6') + dot(C, 3) + ln(C, Pp, '--ut-muted', 1, '4 3');
    if (Lt > 2) s += arw(Pp, P(Pp, ang + 90, Lt), '--mt-b', 2.4);
    s += tx(P(Pp, ang + 90, Lt + 13), SV('a') + SB('t'), { col:'--mt-b', size:12 });
    if (Lc > 2) s += arw(Pp, P(Pp, ang + 180, Lc), '--mt-c', 2.4);
    s += tx(P(P(Pp, ang + 180, Lc * 0.6), ang - 90, 12), SV('a') + SB('c'), { col:'--mt-c', size:12 });
    var tip = [Pp[0] + (P(Pp, ang + 90, Lt)[0] - Pp[0]) + (P(Pp, ang + 180, Lc)[0] - Pp[0]), Pp[1] + (P(Pp, ang + 90, Lt)[1] - Pp[1]) + (P(Pp, ang + 180, Lc)[1] - Pp[1])];
    s += arw(Pp, tip, '--mt-d', 2.6) + dot(Pp, 4.5, '--mt-e');
    s += sm([8, 214], 'arrow lengths are scaled so that the total is always the same length', { anchor:'start', size:9.5 });
    return svg(300, 222, 'A point on the rim of a wheel turning counterclockwise with constant angular acceleration. At t = ' + t.toFixed(2) + ' s the tangential acceleration is ' + at.toFixed(2) + ' m/s squared along the rim and the centripetal acceleration is ' + ac.toFixed(2) + ' m/s squared toward the centre. The total acceleration, drawn in red, lies between them, ' + (Math.atan(at / ac) / R).toFixed(1) + ' degrees from the centripetal direction.', s);
  }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var PP_RULE =
    '<p>Split the acceleration into a part <b>along</b> the velocity and a part <b>perpendicular</b> to it:</p>'
    + EQ(V('a') + ' = ' + V('a') + '<sub>∥</sub> + ' + V('a') + '<sub>⊥</sub>,\u2003<i>a</i><sub>∥</sub> = ' + fr(V('a') + '·' + V('v'), '<i>v</i>') + ' = ' + fr('<i>d</i>|' + V('v') + '|', '<i>dt</i>'))
    + '<ul><li><b>' + V('a') + '<sub>∥</sub> changes the magnitude</b> of ' + V('v') + ' (the speed): speeding up if it points along ' + V('v') + ', slowing down if opposite.</li>'
    + '<li><b>' + V('a') + '<sub>⊥</sub> can only change the direction</b> of ' + V('v') + ': the path bends toward ' + V('a') + '<sub>⊥</sub>.</li>'
    + '<li>Moving in a <b>circle</b> of radius <i>r</i>: <i>a</i><sub>⊥</sub> points to the centre (centripetal), <i>a</i><sub>c</sub> = <i>v</i><sup>2</sup>/<i>r</i>. A curved path always means an acceleration, even at constant speed.</li>'
    + '<li>Uniform circular motion, ' + V('r') + ' = <i>A</i> cos <i>ωt</i> ' + I + ' + <i>A</i> sin <i>ωt</i> ' + J + ', gives ' + V('a') + ' = −<i>ω</i><sup>2</sup>' + V('r') + ' (radians!).</li></ul>';
  var ROT_RULE =
    '<p>Rotation about a fixed axis uses <b>the same definitions</b> as motion along a line:</p>'
    + '<table class="mttbl"><tr><th></th><th>linear</th><th>rotational</th></tr>'
    + '<tr><td>position</td><td><i>x</i> (m)</td><td><i>θ</i> (rad)</td></tr>'
    + '<tr><td>velocity</td><td><i>v</i> = <i>dx</i>/<i>dt</i></td><td><i>ω</i> = <i>dθ</i>/<i>dt</i> (rad/s)</td></tr>'
    + '<tr><td>acceleration</td><td><i>a</i> = <i>dv</i>/<i>dt</i></td><td><i>α</i> = <i>dω</i>/<i>dt</i> (rad/s²)</td></tr>'
    + '<tr><td colspan="3">constant acceleration</td></tr>'
    + '<tr><td></td><td><i>v</i> = <i>v</i><sub>0</sub> + <i>at</i></td><td><i>ω</i> = <i>ω</i><sub>0</sub> + <i>αt</i></td></tr>'
    + '<tr><td></td><td><i>x</i> = <i>x</i><sub>0</sub> + <i>v</i><sub>0</sub><i>t</i> + ½<i>at</i>²</td><td><i>θ</i> = <i>θ</i><sub>0</sub> + <i>ω</i><sub>0</sub><i>t</i> + ½<i>αt</i>²</td></tr>'
    + '<tr><td></td><td><i>v</i>² − <i>v</i><sub>0</sub>² = 2<i>a</i>Δ<i>x</i></td><td><i>ω</i>² − <i>ω</i><sub>0</sub>² = 2<i>α</i>Δ<i>θ</i></td></tr></table>'
    + '<ul><li>1 rev = 2π rad; rpm × 2π/60 → rad/s.</li>'
    + '<li><b>Direction:</b> right-hand rule. Curl the fingers with the rotation; the thumb gives ' + V('ω') + '. ' + V('α') + ' is parallel to ' + V('ω') + ' when spinning up, opposite when slowing down (same as ' + V('a') + ' and ' + V('v') + ' on a line).</li></ul>';
  var LINK_RULE =
    '<p>For a point at distance <i>r</i> from the axis:</p>'
    + EQ('<i>s</i> = <i>rθ</i>\u2003\u2003<i>v</i> = <i>rω</i>\u2003\u2003<i>a</i><sub>t</sub> = <i>rα</i>\u2003\u2003<i>a</i><sub>c</sub> = ' + fr('<i>v</i><sup>2</sup>', '<i>r</i>') + ' = <i>rω</i><sup>2</sup>')
    + '<ul><li><b>Tangential</b> acceleration <i>a</i><sub>t</sub> = <i>d</i>|' + V('v') + '|/<i>dt</i> is the parallel part: it changes the speed.</li>'
    + '<li><b>Centripetal</b> acceleration <i>a</i><sub>c</sub> is the perpendicular part: it changes the direction and is present whenever <i>ω</i> ≠ 0.</li>'
    + '<li>They are perpendicular: |' + V('a') + '| = √(<i>a</i><sub>t</sub><sup>2</sup> + <i>a</i><sub>c</sub><sup>2</sup>).</li>'
    + '<li>All points of a rigid body share <i>θ</i>, <i>ω</i> and <i>α</i>; their <i>v</i>, <i>a</i><sub>t</sub> and <i>a</i><sub>c</sub> grow with <i>r</i>. Angles must be in radians.</li></ul>';

  var TUT = {
    id:'km3', grade:'sf', challenge:true, title:'Kinematics Tutorial 3: Curved paths and rotation',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'Curved paths: parallel and perpendicular acceleration',
      subtitle:'The part of the acceleration along the velocity changes the speed; the part perpendicular to it changes only the direction. Circular motion is the cleanest example.',
      instr:INSTR, ruleTitle:'Splitting the acceleration', rule:PP_RULE,
      doneMsg:'You can read any acceleration as “speed change + direction change”. Next: describing rotation with the same ideas as linear motion.',
      items:[
      (function(){ var e = explore({ tag:'pa', v0:+phi0.toFixed(1), lo:-180, hi:180, step:0.5, label:'Explore: drag the angle φ between ' + V('a') + ' and ' + V('v'), draw:paFig,
          fmt:function(v){ return v.toFixed(1) + '°'; }, read:function(v){ return '<i>a</i><sub>∥</sub> = ' + f3(aMag * Math.cos(v * R)) + ' m/s²,\u2003<i>a</i><sub>⊥</sub> = ' + f3(aMag * Math.abs(Math.sin(v * R))) + ' m/s²'; }, note:'At what angle does the speed stop changing? When does the path stop bending?' });
        return { tab:'Split a', title:'Speeding up, slowing down, turning',
        given:'<p>At one instant a particle has</p><p class="utm">' + V('v') + ' = (3.00 ' + I + ' + 4.00 ' + J + ') m/s,\u2003' + V('a') + ' = (2.00 ' + I + ' − 1.00 ' + J + ') m/s<sup>2</sup></p><p>The figure turns the picture so that ' + V('v') + ' points to the right.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('Speed <i>v</i>:', 5, { unit:'m/s', traps:[ { v:7, msg:'√(3.00² + 4.00²), not 3.00 + 4.00.' } ] }),
          num(V('a') + '·' + V('v') + ' =', 2, { unit:'m<sup>2</sup>/s<sup>3</sup>', traps:[ { v:10, msg:'Multiply matching components and add: (2.00)(3.00) + (−1.00)(4.00).' } ] }),
          num('<i>a</i><sub>∥</sub> = ' + V('a') + '·' + V('v') + '/<i>v</i>:', aPar, { unit:'m/s<sup>2</sup>', traps:[ { v:2, msg:'Divide by the speed, 5.00 m/s: <i>a</i><sub>∥</sub> = ' + V('a') + '·' + V('v') + '/<i>v</i>.' } ] }),
          num('<i>a</i><sub>⊥</sub> = √(<i>a</i><sup>2</sup> − <i>a</i><sub>∥</sub><sup>2</sup>):', aPerp, { unit:'m/s<sup>2</sup>', traps:[ { v:aMag, msg:'That is the whole |' + V('a') + '|. Remove the parallel part.' } ] }),
          ch('At this instant the particle is\u2026', [['up', 'speeding up and turning'], ['dn', 'slowing down and turning'], ['st', 'speeding up in a straight line']], 'up', { fb:{ dn:'<i>a</i><sub>∥</sub> = +0.400 m/s² is along ' + V('v') + ': the speed increases.', st:'<i>a</i><sub>⊥</sub> = 2.20 m/s² is not zero: the direction is changing.' } })
        ],
        hint:'The dot product picks out the part of ' + V('a') + ' along ' + V('v') + ': <i>a</i><sub>∥</sub> = (<i>a<sub>x</sub>v<sub>x</sub></i> + <i>a<sub>y</sub>v<sub>y</sub></i>)/<i>v</i>.',
        wrap:'<p><i>a</i><sub>∥</sub> = <b>0.400 m/s<sup>2</sup></b> (speed increasing by 0.400 m/s each second) and <i>a</i><sub>⊥</sub> = <b>2.20 m/s<sup>2</sup></b> (turning clockwise, toward ' + V('a') + '<sub>⊥</sub>). Most of this acceleration goes into turning, very little into speeding up.</p>' }; })(),
      { tab:'Concepts', title:'Which part is doing what?',
        given:'<p>Use the two roles: ' + V('a') + '<sub>∥</sub> changes the speed, ' + V('a') + '<sub>⊥</sub> changes the direction.</p>',
        fields:[
          ch('A car goes around a circular track at a constant 25 m/s. Its acceleration is\u2026', [['perp', 'perpendicular to v, toward the centre'], ['zero', 'zero, since the speed is constant'], ['par', 'along v']], 'perp', { fb:{ zero:'The direction of ' + V('v') + ' keeps changing, so ' + V('v') + ' is changing: there is an acceleration.', par:'A parallel part would change the speed, which stays at 25 m/s.' } }),
          ch('At the top of its path, a ball in free fall (see Kinematics 2) has ' + V('a') + ' = −<i>g</i> ' + J + '. There, its speed is\u2026', [['min', 'momentarily not changing: it is the smallest speed'], ['zero', 'zero'], ['max', 'at its largest']], 'min', { fb:{ zero:'Only <i>v<sub>y</sub></i> is zero at the top; <i>v<sub>x</sub></i> is still there.', max:'Before the top ' + V('a') + ' has a part opposite ' + V('v') + ' (slowing), after the top a part along ' + V('v') + ' (speeding up). At the top it is purely perpendicular: the minimum speed.' } }),
          ch('A car brakes while going around a curve. Its acceleration points\u2026', [['bi', 'backward (opposite v) and toward the centre of the curve'], ['b', 'straight backward'], ['i', 'straight toward the centre']], 'bi', { fb:{ b:'Then the car would go straight. It is also turning, so there is a perpendicular part.', i:'Then the speed would stay constant. Braking needs a part opposite ' + V('v') + '.' } }),
          ch('Can a perpendicular acceleration, acting by itself, change the speed?', [['no', 'no: it changes only the direction'], ['yes', 'yes, if it is large enough']], 'no', { fb:{ yes:'However large, a perpendicular part has ' + V('a') + '·' + V('v') + ' = 0: <i>d</i>|' + V('v') + '|/<i>dt</i> = 0. A large one turns the velocity faster, that is all.' } })
        ],
        hint:'Ask two separate questions: is the speed changing (parallel part)? Is the direction changing (perpendicular part)?',
        wrap:'<p>Constant speed in a circle: purely perpendicular. Top of a free-fall path: purely perpendicular, so the speed is momentarily at its minimum. Braking in a curve: both. <b>Parallel → magnitude, perpendicular → direction</b>, for every kind of motion.</p>' },
      (function(){ var e = explore({ tag:'cir', v0:cT, lo:0, hi:2.1, step:0.01, label:'Explore: drag the time', draw:circFig,
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(t){ return V('r') + ' = ' + vec([cR * Math.cos(cW * t), cR * Math.sin(cW * t)], 'm') + '<br>' + V('v') + ' = ' + vec([-cR * cW * Math.sin(cW * t), cR * cW * Math.cos(cW * t)], 'm/s'); }, note:'Is ' + V('a') + ' ever anything but opposite to ' + V('r') + '?' });
        return { tab:'Circle', title:'Uniform circular motion with unit vectors',
        given:'<p class="utm">' + V('r') + '(<i>t</i>) = 2.00 cos(3.00<i>t</i>) ' + I + ' + 2.00 sin(3.00<i>t</i>) ' + J + '\u2003(m, <i>t</i> in s, angles in rad)</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          cmp('<i>x</i>(0.500 s):', cR * Math.cos(cAng), { unit:'m', traps:[ { v:cR * Math.cos(cAng * R), msg:RADMODE } ] }),
          cmp('<i>v<sub>x</sub></i>(0.500 s) = <i>dx</i>/<i>dt</i>:', -cR * cW * Math.sin(cAng), { unit:'m/s', traps:[ { v:-cR * Math.sin(cAng), msg:'Chain rule: the derivative of cos(3.00<i>t</i>) brings out a factor 3.00.' }, { v:cR * cW * Math.sin(cAng), msg:'(cos <i>u</i>)′ = −sin <i>u</i>: keep the minus sign.' } ] }),
          num('Speed (any time):', cR * cW, { unit:'m/s', traps:[ { v:cR, msg:'That is the radius. <i>v</i> = <i>Aω</i>.' } ] }),
          num('|' + V('a') + '| (any time):', cR * cW * cW, { unit:'m/s<sup>2</sup>', traps:[ { v:cR * cW, msg:'That is the speed. Differentiate once more: <i>Aω</i><sup>2</sup>.' } ] }),
          ch(V('a') + '(<i>t</i>) =', [['m', '−ω² r: toward the centre'], ['p', '+ω² r: away from the centre'], ['t', 'along v']], 'm', { fb:{ p:'Two derivatives of cos and sin bring back the same functions with a minus sign.', t:'The speed is constant, so there is no part along ' + V('v') + '.' } })
        ],
        hint:'Differentiate each component: ' + V('v') + ' = −<i>Aω</i> sin(<i>ωt</i>) ' + I + ' + <i>Aω</i> cos(<i>ωt</i>) ' + J + '. Once more for ' + V('a') + '.',
        wrap:'<p><i>x</i> = 0.141 m, <i>v<sub>x</sub></i> = −5.98 m/s, <b>speed 6.00 m/s</b> and <b>|' + V('a') + '| = 18.0 m/s<sup>2</sup> = <i>v</i><sup>2</sup>/<i>r</i></b> toward the centre at every instant. The period is 2π/<i>ω</i> = 2.09 s. The same derivative rules as Kinematics 1, nothing new.</p>' }; })(),
      { tab:'Centripetal', title:'Centripetal acceleration in practice',
        given:'<p class="utm"><i>a</i><sub>c</sub> = <i>v</i><sup>2</sup>/<i>r</i> = <i>rω</i><sup>2</sup>,\u2003<i>g</i> = 9.80 m/s<sup>2</sup></p>',
        fields:[
          num('A jet flying at 134.1 m/s turns so that its centripetal acceleration is 1<i>g</i>. Radius of the turn:', jetR, { unit:'m', traps:[ { v:134.1 / G, msg:'<i>r</i> = <i>v</i><sup>2</sup>/<i>a</i><sub>c</sub>: square the speed.' } ] }),
          num('A fan turns at 360 rev/min. Angular speed in rad/s:', fanW, { unit:'rad/s', traps:[ { v:6, msg:'That is rev/s. Each revolution is 2π rad.' } ] }),
          num('Centripetal acceleration of a point 10.0 cm from its axis:', fanA, { unit:'m/s<sup>2</sup>', traps:[ { v:10 * fanW * fanW, msg:'Use <i>r</i> = 0.100 m (SI units).' }, { v:0.1 * 36, msg:'Use <i>ω</i> in rad/s, not rev/s.' } ] }),
          num('A sprinter runs 200 m in 23.2 s at constant speed; the curve has radius 30.0 m. Her <i>a</i><sub>c</sub> on the curve:', runA, { unit:'m/s<sup>2</sup>' })
        ],
        hint:'Convert to SI and to rad/s first. Then <i>a</i><sub>c</sub> = <i>v</i><sup>2</sup>/<i>r</i> or <i>rω</i><sup>2</sup>.',
        wrap:'<p><i>r</i> = <b>1.84 km</b> for 1<i>g</i>; the fan point has 142 m/s<sup>2</sup> (about 14<i>g</i>); the sprinter 2.48 m/s<sup>2</sup>. Tighter curves and higher speeds both raise <i>a</i><sub>c</sub>, the speed much faster (squared).</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Rotation: the same concepts with angles',
      subtitle:'Angular position, angular velocity and angular acceleration are defined exactly like position, velocity and acceleration, with θ in place of x.',
      instr:INSTR + ' Angles in radians unless asked otherwise.', ruleTitle:'Linear ↔ rotational', rule:ROT_RULE,
      doneMsg:'Rotation is just motion with angles. Last stage: connecting the rotation to the motion of each point.',
      items:[
      { tab:'θ(t)', title:'Derivatives of the angular position',
        given:'<p>A point on a wheel has angular position</p>' + EQ('<i>θ</i>(<i>t</i>) = 5.0 + 10.0<i>t</i> + 2.0<i>t</i><sup>3</sup>\u2003(rad, <i>t</i> in s)'),
        fields:[
          num('<i>θ</i>(3.0 s):', th(3), { unit:'rad' }),
          num('<i>ω</i>(3.0 s) = <i>dθ</i>/<i>dt</i>:', om(3), { unit:'rad/s', traps:[ { v:th(3) / 3, msg:'That is <i>θ</i>/<i>t</i>. Differentiate: <i>ω</i> = 10.0 + 6.0<i>t</i><sup>2</sup>.' } ] }),
          num('<i>α</i>(3.0 s) = <i>dω</i>/<i>dt</i>:', 36, { unit:'rad/s<sup>2</sup>' }),
          num('Average angular velocity from 0 to 3.0 s:', (th(3) - th(0)) / 3, { unit:'rad/s', traps:[ { v:(om(0) + om(3)) / 2, msg:'(<i>ω</i><sub>0</sub> + <i>ω</i>)/2 only works for constant <i>α</i>. Use Δ<i>θ</i>/Δ<i>t</i>, as for Δ<i>x</i>/Δ<i>t</i>.' }, { v:th(3) / 3, msg:'Use Δ<i>θ</i>: subtract <i>θ</i>(0) = 5.0 rad.' } ] })
        ],
        hint:'Exactly like <i>x</i>(<i>t</i>) in Kinematics 1: <i>ω</i> = <i>dθ</i>/<i>dt</i>, <i>α</i> = <i>dω</i>/<i>dt</i>; averages are differences divided by Δ<i>t</i>.',
        wrap:'<p><i>θ</i> = 89 rad, <b><i>ω</i> = 64 rad/s</b>, <i>α</i> = 36 rad/s<sup>2</sup>, and the average <i>ω</i> is 28 rad/s. Swap <i>θ</i> → <i>x</i>, <i>ω</i> → <i>v</i>, <i>α</i> → <i>a</i>, and this is a problem you have already solved.</p>' },
      { tab:'Directions', title:'Directions with the right-hand rule',
        given:'<p>The wheel is in the plane of the page, turning as the arrow shows.</p>',
        fig:function(){ return wheelFig({ dir:1 }); },
        fields:[
          ch('Direction of ' + V('ω') + ':', [['out', 'out of the page'], ['in', 'into the page'], ['A', 'toward A'], ['D', 'toward D']], 'out', { fb:{ 'in':'Curl the fingers of your <b>right</b> hand counterclockwise (A → D): the thumb points toward you.', A:'' + V('ω') + ' lies along the axis, perpendicular to the wheel, not in its plane.', D:'' + V('ω') + ' lies along the axis, perpendicular to the wheel, not in its plane.' } }),
          ch('The wheel speeds up. Direction of ' + V('α') + ':', [['out', 'out of the page'], ['in', 'into the page']], 'out', { fb:{ 'in':'Speeding up: ' + V('α') + ' is parallel to ' + V('ω') + ', like ' + V('a') + ' along ' + V('v') + '.' } }),
          ch('The wheel slows down instead. Direction of ' + V('α') + ':', [['in', 'into the page'], ['out', 'out of the page']], 'in', { fb:{ out:'Slowing down: ' + V('α') + ' is opposite ' + V('ω') + '.' } }),
          ch('The second hand of a wall clock (you face the clock). Its ' + V('ω') + ' points\u2026', [['in', 'into the wall'], ['out', 'out of the wall, toward you'], ['z', 'nowhere: ω is constant']], 'in', { fb:{ out:'The second hand turns clockwise as you see it; the right-hand rule puts the thumb into the wall.', z:'Constant ' + V('ω') + ' still has a direction; it is ' + V('α') + ' that is zero.' } })
        ],
        hint:'Fingers curl with the rotation, thumb gives ' + V('ω') + '. Then compare ' + V('α') + ' with ' + V('ω') + ' exactly as you compared ' + V('a') + ' with ' + V('v') + '.',
        wrap:'<p>' + V('ω') + ' out of the page; ' + V('α') + ' out (spinning up) or in (slowing); the clock\u2019s second hand points into the wall, with ' + V('α') + ' = 0. Same rule as on a line: <b>parallel speeds up, opposite slows down</b>.</p>' },
      { tab:'Spin up', title:'Constant angular acceleration: spinning up',
        given:'<p>A disk starts from rest and reaches 450 rev/min in 2.50 s with constant angular acceleration.</p>',
        fields:[
          num('Final <i>ω</i> in rad/s:', dW, { unit:'rad/s', traps:[ { v:450 / 60, msg:'That is rev/s. Multiply by 2π rad/rev.' }, { v:450 * TAU, msg:'Divide by 60 s/min too.' } ] }),
          num('<i>α</i>:', dA, { unit:'rad/s<sup>2</sup>' }),
          num('Angle turned while speeding up:', dTh, { unit:'rad', traps:[ { v:dW * 2.5, msg:'It did not turn at the final <i>ω</i> the whole time: Δ<i>θ</i> = ½<i>αt</i><sup>2</sup> (or the average <i>ω</i> × <i>t</i>).' } ] }),
          num('In revolutions:', dTh / TAU, { unit:'rev', traps:[ { v:dTh, msg:'Divide the radians by 2π.' } ] })
        ],
        hint:'Same as a car starting from rest: <i>ω</i> = <i>αt</i>, Δ<i>θ</i> = ½<i>αt</i><sup>2</sup> = ½<i>ωt</i>.',
        wrap:'<p><i>ω</i> = 47.1 rad/s, <b><i>α</i> = 18.8 rad/s<sup>2</sup></b>, Δ<i>θ</i> = 58.9 rad = <b>9.38 rev</b>.</p>' },
      { tab:'Spin down', title:'Constant angular acceleration: stopping',
        given:'<p>A centrifuge spinning at 3600 rev/min is switched off and turns 50.0 revolutions before it stops. Take the rotation direction as positive.</p>',
        fields:[
          num('<i>ω</i><sub>0</sub> in rad/s:', cfW, { unit:'rad/s' }),
          num('Δ<i>θ</i> in rad:', cfTh, { unit:'rad' }),
          num('<i>α</i> (from <i>ω</i><sup>2</sup> − <i>ω</i><sub>0</sub><sup>2</sup> = 2<i>α</i>Δ<i>θ</i>):', cfA, { unit:'rad/s<sup>2</sup>', traps:[ { v:-cfA, msg:'It is slowing down: <i>α</i> is opposite <i>ω</i>, so negative.' }, { v:-cfW * cfW / cfTh, msg:'Do not forget the 2: <i>α</i> = −<i>ω</i><sub>0</sub><sup>2</sup>/(2Δ<i>θ</i>).' } ] }),
          num('Time to stop:', cfT, { unit:'s', traps:[ { v:cfTh / cfW, msg:'It slows down, so its average <i>ω</i> is <i>ω</i><sub>0</sub>/2: <i>t</i> = 2Δ<i>θ</i>/<i>ω</i><sub>0</sub>.' } ] })
        ],
        hint:'The “no-time” equation <i>ω</i><sup>2</sup> − <i>ω</i><sub>0</sub><sup>2</sup> = 2<i>α</i>Δ<i>θ</i> is the rotational twin of <i>v</i><sup>2</sup> − <i>v</i><sub>0</sub><sup>2</sup> = 2<i>a</i>Δ<i>x</i>.',
        wrap:'<p><i>ω</i><sub>0</sub> = 377 rad/s, Δ<i>θ</i> = 314 rad, <b><i>α</i> = −226 rad/s<sup>2</sup></b> (= −1.30 × 10<sup>5</sup> rev/min<sup>2</sup>), stopping in 1.67 s. The minus sign is the information that it is slowing down.</p>' },
      { tab:'Integrate', title:'A changing angular acceleration',
        given:'<p>A body starts from rest at <i>θ</i> = 0 with <span class="utm"><i>α</i>(<i>t</i>) = 2.0 − 3.0<i>t</i></span> (rad/s<sup>2</sup>, <i>t</i> in s).</p>',
        fields:[
          ch('<i>ω</i>(<i>t</i>) =', [['a', '2.0t − 1.5t²'], ['b', '−3.0'], ['c', '2.0 − 3.0t²']], 'a', { fb:{ b:'That is <i>dα</i>/<i>dt</i>. Integrate instead.', c:'∫3.0<i>t dt</i> = 1.5<i>t</i><sup>2</sup>, and ∫2.0 <i>dt</i> = 2.0<i>t</i>.' } }),
          num('<i>ω</i>(10 s):', 20 - 150, { unit:'rad/s', traps:[ { v:2 - 30, msg:'That is <i>α</i>(10). Use <i>ω</i>(<i>t</i>).' } ] }),
          num('<i>θ</i>(10 s):', 100 - 500, { unit:'rad', traps:[ { v:0.5 * (2 - 30) * 100, msg:'½<i>αt</i><sup>2</sup> is only for constant <i>α</i>. Integrate <i>ω</i>: <i>θ</i> = <i>t</i><sup>2</sup> − 0.5<i>t</i><sup>3</sup>.' } ] }),
          num('Time when it momentarily stops turning (<i>t</i> > 0):', 4 / 3, { unit:'s' })
        ],
        hint:'Same as Kinematics 1, Stage 3: integrate <i>α</i> to get <i>ω</i>, integrate <i>ω</i> to get <i>θ</i>, using the initial values for the constants.',
        wrap:'<p><i>ω</i> = 2.0<i>t</i> − 1.5<i>t</i><sup>2</sup>, so <i>ω</i>(10) = <b>−130 rad/s</b> and <i>θ</i>(10) = <b>−400 rad</b>: it turned forward until 1.33 s, then reversed. The constant-<i>α</i> formulas would be wrong here; integration always works.</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Linking rotation to the motion of a point',
      subtitle:'Every point of a turning object moves on a circle. Its tangential acceleration changes its speed; its centripetal acceleration changes its direction.',
      instr:INSTR, ruleTitle:'From rotation to points', rule:LINK_RULE,
      doneMsg:'',
      items:[
      { tab:'Two bugs', title:'Same rotation, different motion',
        given:'<p>A merry-go-round makes one revolution per second. A ladybug sits 2.00 m from the axis; a gentleman bug sits halfway between her and the axis.</p>',
        fields:[
          ch('Compared with the ladybug, the gentleman bug\u2019s <i>ω</i> is\u2026', [['same', 'the same'], ['half', 'half'], ['double', 'double']], 'same', { fb:{ half:'Both turn through one revolution in the same second: same <i>ω</i>.', double:'Both turn through one revolution in the same second: same <i>ω</i>.' } }),
          num('<i>ω</i>:', bW, { unit:'rad/s', traps:[ { v:1, msg:'That is rev/s. Multiply by 2π.' } ] }),
          num('Ladybug\u2019s speed:', 2 * bW, { unit:'m/s' }),
          num('Gentleman bug\u2019s speed:', bW, { unit:'m/s' }),
          num('Ladybug\u2019s centripetal acceleration:', 2 * bW * bW, { unit:'m/s<sup>2</sup>' }),
          num('Gentleman bug\u2019s centripetal acceleration:', bW * bW, { unit:'m/s<sup>2</sup>', traps:[ { v:2 * bW * bW / 4, msg:'With the same <i>ω</i>, <i>a</i><sub>c</sub> = <i>rω</i><sup>2</sup> is proportional to <i>r</i> (it halves, it is not ¼).' } ] })
        ],
        hint:'<i>ω</i> is shared. <i>v</i> = <i>rω</i>, <i>a</i><sub>c</sub> = <i>rω</i><sup>2</sup>. Is there a tangential acceleration?',
        wrap:'<p>Both have <i>ω</i> = 6.28 rad/s and <i>α</i> = 0 (so <i>a</i><sub>t</sub> = 0); speeds 12.6 and 6.28 m/s; <i>a</i><sub>c</sub> = 79.0 and 39.5 m/s<sup>2</sup>. One rotation, many different linear motions.</p>' },
      (function(){ var e = explore({ tag:'wh', v0:0.6, lo:0, hi:2, step:0.01, label:'Explore: drag the time', draw:accWheel,
          fmt:function(v){ return v.toFixed(2) + ' s'; }, read:function(t){ var w = wOm(t); return '<i>ω</i> = ' + f3(w) + ' rad/s,\u2003<i>a</i><sub>t</sub> = ' + f3(wR * wA) + ' m/s²,\u2003<i>a</i><sub>c</sub> = ' + f3(wR * w * w) + ' m/s²'; }, note:'Watch the total acceleration swing toward the centre as the wheel speeds up.' });
        return { tab:'Total a', title:'Tangential plus centripetal',
        given:'<p>A wheel of diameter 20.0 cm turns with constant <i>α</i>. At <i>t</i> = 0, <i>ω</i> = 2.00 rad/s; in the next 2.00 s it turns 5.00 revolutions.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          num('<i>α</i>:', wA, { unit:'rad/s<sup>2</sup>', traps:[ { v:(10 * Math.PI) / 2, msg:'Subtract <i>ω</i><sub>0</sub><i>t</i> = 4.00 rad first: Δ<i>θ</i> = <i>ω</i><sub>0</sub><i>t</i> + ½<i>αt</i><sup>2</sup>.' }, { v:(5 - 4) / 2, msg:'Convert 5.00 rev to radians: 10π rad.' } ] }),
          num('<i>a</i><sub>t</sub> of a rim point:', wAt, { unit:'m/s<sup>2</sup>', traps:[ { v:0.2 * wA, msg:'Use the radius, 0.100 m, not the diameter.' } ] }),
          num('<i>ω</i>(0.600 s):', w6, { unit:'rad/s' }),
          num('<i>a</i><sub>c</sub> of a rim point at 0.600 s:', wAc, { unit:'m/s<sup>2</sup>' }),
          num('|' + V('a') + '| at 0.600 s:', wAtot, { unit:'m/s<sup>2</sup>', traps:[ { v:wAt + wAc, msg:'The two parts are perpendicular: √(<i>a</i><sub>t</sub><sup>2</sup> + <i>a</i><sub>c</sub><sup>2</sup>).' } ] }),
          num('Angle between ' + V('a') + ' and the direction toward the centre:', wAng, { unit:DEG, traps:[ { v:90 - wAng, msg:'That is the angle from the tangent. Measured from the centripetal direction: tan<sup>−1</sup>(<i>a</i><sub>t</sub>/<i>a</i><sub>c</sub>).' } ] })
        ],
        hint:['5.00 rev = 10π rad = (2.00)(2.00) + ½<i>α</i>(2.00)<sup>2</sup>.', '<i>a</i><sub>t</sub> = <i>rα</i> is constant; <i>a</i><sub>c</sub> = <i>rω</i><sup>2</sup> grows as <i>ω</i> grows.'],
        wrap:'<p><i>α</i> = 13.7 rad/s<sup>2</sup>, <i>a</i><sub>t</sub> = 1.37 m/s<sup>2</sup>, <i>ω</i> = 10.2 rad/s, <i>a</i><sub>c</sub> = 10.5 m/s<sup>2</sup>, so <b>|' + V('a') + '| = 10.5 m/s<sup>2</sup></b>, only 7.5° from the centre. Even while speeding up, a spinning point\u2019s acceleration is mostly centripetal.</p>' }; })(),
      { tab:'Varying speed', title:'Speed changing on a circle',
        given:'<p>A particle moves on a circle of radius 2.0 m with speed <span class="utm"><i>v</i>(<i>t</i>) = 4.0 − 6.0/<i>t</i><sup>2</sup></span> (m/s, <i>t</i> in s, valid for 1.5 s ≤ <i>t</i> ≤ 4.0 s).</p>',
        fields:[
          num('<i>v</i>(2.0 s):', sV, { unit:'m/s' }),
          num('<i>a</i><sub>c</sub> at 2.0 s:', sAc, { unit:'m/s<sup>2</sup>' }),
          num('<i>a</i><sub>t</sub> = <i>dv</i>/<i>dt</i> at 2.0 s:', sAt, { unit:'m/s<sup>2</sup>', traps:[ { v:-sAt, msg:'<i>d</i>(−6.0<i>t</i><sup>−2</sup>)/<i>dt</i> = +12<i>t</i><sup>−3</sup>: positive, the particle is speeding up.' }, { v:sV / 2, msg:'That is <i>v</i>/<i>t</i>. Differentiate <i>v</i>(<i>t</i>).' } ] }),
          num('|' + V('a') + '|:', sA, { unit:'m/s<sup>2</sup>' }),
          num('Angle of ' + V('a') + ' from the tangent (forward direction):', sAng, { unit:DEG })
        ],
        hint:'<i>a</i><sub>c</sub> = <i>v</i><sup>2</sup>/<i>r</i> uses the speed at that instant; <i>a</i><sub>t</sub> is the derivative of the speed.',
        wrap:'<p><i>v</i> = 2.5 m/s, <i>a</i><sub>c</sub> = 3.13 m/s<sup>2</sup>, <i>a</i><sub>t</sub> = 1.50 m/s<sup>2</sup>, so <b>|' + V('a') + '| = 3.47 m/s<sup>2</sup></b> at 64.4° from the forward tangent, leaning toward the centre.</p>' },
      { tab:'Braking curve', title:'Braking in a curve',
        given:'<p>A car brakes while driving around a curve of radius 150 m. Its speed decreases by 9.0 km/h every second. Consider the instant its speed is 60.0 km/h.</p>',
        fields:[
          num('Speed in m/s:', kV, { unit:'m/s' }),
          num('<i>a</i><sub>c</sub>:', kAc, { unit:'m/s<sup>2</sup>', traps:[ { v:60 * 60 / 150, msg:'Convert to m/s first.' } ] }),
          num('<i>a</i><sub>t</sub> (positive = forward):', kAt, { unit:'m/s<sup>2</sup>', traps:[ { v:-kAt, msg:'The car is slowing: <i>a</i><sub>t</sub> is opposite the velocity, negative.' }, { v:-9, msg:'9.0 km/h per second = 2.50 m/s per second.' } ] }),
          num('|' + V('a') + '|:', kA, { unit:'m/s<sup>2</sup>' }),
          num('Angle between ' + V('a') + ' and ' + V('v') + ':', kAng, { unit:DEG, traps:[ { v:180 - kAng, msg:'' + V('a') + ' has a part <b>opposite</b> ' + V('v') + ', so the angle is more than 90°.' } ] })
        ],
        hint:'Draw ' + V('v') + ' forward, ' + V('a') + '<sub>t</sub> backward, ' + V('a') + '<sub>c</sub> toward the centre. The angle from ' + V('v') + ' is 180° − tan<sup>−1</sup>(<i>a</i><sub>c</sub>/|<i>a</i><sub>t</sub>|).',
        wrap:'<p><i>a</i><sub>c</sub> = 1.85 m/s<sup>2</sup>, <i>a</i><sub>t</sub> = −2.50 m/s<sup>2</sup>: <b>|' + V('a') + '| = 3.11 m/s<sup>2</sup></b> at 143.5° from ' + V('v') + '. More than 90° means slowing down; not 180° means turning. One vector, two jobs.</p>' }
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
