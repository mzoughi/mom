/* =====================================================================
   KINEMATICS TUTORIAL 4 — RELATIVE MOTION
   (kin-tut-t4.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: relative velocity along a line (train, overtaking, wind, river current)
   Stage 2: relative velocity in 2D (crossing a river, aiming upstream, plane in a crosswind, rain on a car)
   Stage 3: choosing the frame (car vs truck, closest approach in the truck frame, pickup throw, accelerating frame)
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
  var ovT = 0.100 / 20.0 * 3600, wind = 9 - 6000 / 1200, gullT = 6000 / (9 + wind);
  var bW = 160, bV = 2.00, bU = 1.50, crV = Math.sqrt(bV * bV + bU * bU), crT = bW / bV, crD = bU * crT, crAng = Math.atan(bU / bV) / R;
  var upAng = Math.asin(bU / bV) / R, upV = Math.sqrt(bV * bV - bU * bU), upT = bW / upV;
  var wx = -90 * Math.cos(45 * R), plH = Math.asin(-wx / 300) / R, plV = 300 * Math.cos(plH * R) + wx;
  var rnV = Math.sqrt(22 * 22 + 4.5 * 4.5), rnA = Math.atan(22 / 4.5) / R;
  var ctV = Math.sqrt(80 * 80 + 70 * 70), ctA = Math.atan(70 / 80) / R;
  var rv2 = 80 * 80 + 50 * 50, caT = 32 * 80 / rv2, caD = 32 * 50 / Math.sqrt(rv2);

  /* =====================================================================
     FIGURES
     ===================================================================== */
  function boatAt(p, ang){ var a = ang, f = P(p, a, 11), b1 = P(P(p, a + 180, 9), a + 90, 5), b2 = P(P(p, a + 180, 9), a - 90, 5); return poly([f, b1, b2], 'fill:var(--mt-e);stroke:#5b3c00;stroke-width:1'); }
  function riverFig(phi){
    var top = 40, bot = 180, k = (bot - top) / bW, x0 = 90, s = '';
    s += rect(0, top, 340, bot - top, 'fill:var(--ut-info);fill-opacity:.14;stroke:none');
    s += rect(0, top - 10, 340, 10, 'fill:#7a9a5a') + rect(0, bot, 340, 10, 'fill:#7a9a5a');
    for (var i = 0; i < 3; i++) s += arw([20 + i * 110, top + 30 + i * 35], [70 + i * 110, top + 30 + i * 35], '--mt-a', 1.2);
    s += sm([300, top + 12], 'current 1.50 m/s', {});
    var hx = -Math.sin(phi * R), hy = Math.cos(phi * R), gx = bU + bV * hx, gy = bV * hy, t = bW / gy, d = gx * t;
    var S = [x0, bot], E = [x0 + d * k, top];
    s += ln(S, [x0, top], '--ut-muted', 1, '3 3');
    s += ln(S, [Math.max(-20, Math.min(360, E[0])), top], '--mt-d', 2, '6 4');
    var sc = 26, A = S, h = [A[0] + hx * bV * sc, A[1] - hy * bV * sc], g = [A[0] + gx * sc, A[1] - gy * sc];
    s += arw(A, h, '--mt-e', 2.2) + arw(h, g, '--mt-a', 2.2) + arw(A, g, '--mt-d', 2.4);
    s += boatAt(S, 90 + phi);
    s += sm([8, 212], 'orange: boat/water   blue: water/shore   red: boat/shore', { anchor:'start', size:9 });
    var lab = d >= 0 ? f3(d, 0) + ' m downstream' : f3(-d, 0) + ' m upstream';
    if (E[0] > 10 && E[0] < 330) s += dot(E, 4, '--mt-d') + sm([E[0], top - 16], lab, { size:10, col:'--ut-text' });
    else s += sm([170, top - 16], 'lands ' + lab, { size:10, col:'--ut-text' });
    return svg(340, 220, 'Top view of a 160 m wide river flowing to the right at 1.50 m/s. A boat starts on the near (bottom) bank, heading ' + Math.abs(phi).toFixed(0) + ' degrees ' + (phi >= 0 ? 'upstream' : 'downstream') + ' of straight across at 2.00 m/s relative to the water. The vector triangle shows boat-relative-to-water plus water-relative-to-shore equals boat-relative-to-shore. It lands ' + lab + ' of the point directly across.', s);
  }
  function planeFig(){
    var O = [150, 200], s = '', sc = 0.56;
    s += sm([20, 20], 'N', { size:12, col:'--ut-text' }) + arw([20, 50], [20, 28], '--ut-text', 1.2);
    var h = P(O, 90 - plH, 300 * sc), w = [h[0] + wx * sc, h[1] - wx * sc];
    s += arw(O, h, '--mt-e', 2.4) + arw(h, w, '--mt-a', 2.4) + arw(O, w, '--mt-d', 2.6);
    s += tx(P(P(O, 90 - plH, 130 * sc), 0, 14), SV('v') + SB('PA') + ' (heading)', { anchor:'start', col:'--mt-e', size:13 });
    s += tx([(h[0] + w[0]) / 2, Math.min(h[1], w[1]) - 12], SV('v') + SB('AG') + ' (wind)', { col:'--mt-a', size:13 });
    s += tx([O[0] - 8, (O[1] + w[1]) / 2], SV('v') + SB('PG') + ' (ground)', { anchor:'end', col:'--mt-d', size:13 });
    s += arc(O, 46, 90 - plH, 90, '', {}) + tx(P(O, 90 - plH / 2, 58), 'θ', { col:'--mt-e', size:13 });
    return svg(340, 212, 'Velocity triangle for the airplane: the plane relative to the air points a little east of north; the wind (air relative to the ground) points toward the southwest; their sum, the plane relative to the ground, points due north. The heading angle theta is between north and the plane-relative-to-air vector.', s);
  }
  function relFig(t){
    var p = { X:function(x){ return 40 + (x + 4) * 7.4; }, Y:function(y){ return 184 - (y + 2) * 7.4; } }, s = '';
    var O = [p.X(0), p.Y(0)];
    s += arw([p.X(-4), O[1]], [p.X(36), O[1]], '--ut-muted', 1.1) + arw([O[0], p.Y(-2)], [O[0], p.Y(22)], '--ut-muted', 1.1);
    s += tx([p.X(36), O[1] + 12], 'x′ (km)', { anchor:'end', size:12 }) + tx([O[0] + 6, p.Y(22) + 4], 'y′ (km)', { anchor:'start', size:12 });
    s += rect(O[0] - 7, O[1] - 5, 14, 10, 'fill:var(--mt-a)') + sm([O[0], O[1] + 15], 'truck (at rest here)', { col:'--mt-a' });
    s += ln([p.X(32), p.Y(0)], [p.X(32 - 80 * 0.45), p.Y(50 * 0.45)], '--mt-d', 1.2, '5 4');
    var foot = [32 - 80 * caT, 50 * caT];
    s += ln(O, [p.X(foot[0]), p.Y(foot[1])], '--mt-e', 1, '2 3');
    var C = [p.X(32 - 80 * t), p.Y(50 * t)];
    s += ln(O, C, '--mt-e', 2.2) + rect(C[0] - 5, C[1] - 7, 10, 14, 'fill:var(--mt-d)') + sm([C[0] + 9, C[1] - 6], 'car', { anchor:'start', col:'--mt-d' });
    s += arw([p.X(30), p.Y(4)], [p.X(30) - 80 * 0.12 * 7.4 / 4, p.Y(4) - 50 * 0.12 * 7.4 / 4], '--mt-d', 2) + tx([p.X(30) + 4, p.Y(6)], SV('v') + SB('CT'), { anchor:'start', col:'--mt-d', size:12 });
    return svg(340, 200, 'The truck\u2019s frame of reference: the truck is at rest at the origin. The car starts 32 km east of it and moves along a straight dashed line with velocity (−80, 50) km/h relative to the truck. At t = ' + t.toFixed(3) + ' h the separation, the orange segment, is ' + Math.hypot(32 - 80 * t, 50 * t).toFixed(2) + ' km. The dotted line from the truck meets the car\u2019s path at a right angle at the closest point.', s);
  }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var R1 =
    '<p>A velocity is always measured <b>relative to</b> something. ' + V('v') + '<sub>AB</sub> means “velocity of A relative to B” (what B sees A doing).</p>'
    + EQ(V('v') + '<sub>AC</sub> = ' + V('v') + '<sub>AB</sub> + ' + V('v') + '<sub>BC</sub>\u2003\u2003' + V('v') + '<sub>BA</sub> = −' + V('v') + '<sub>AB</sub>')
    + '<ul><li><b>Chain rule for subscripts:</b> the inner subscripts match and “cancel”: AB + BC → AC. Longer chains work too: AB + BC + CD → AD.</li>'
    + '<li>Reversing the order of the subscripts reverses the vector.</li>'
    + '<li>Velocity of B relative to A: ' + V('v') + '<sub>BA</sub> = ' + V('v') + '<sub>BG</sub> − ' + V('v') + '<sub>AG</sub> (both measured from the ground G).</li>'
    + '<li>Along a line, write each velocity as a signed component and add.</li></ul>';
  var R2 =
    '<p>The same chain, now with vectors: add components, not magnitudes.</p>'
    + EQ(V('v') + '<sub>boat, shore</sub> = ' + V('v') + '<sub>boat, water</sub> + ' + V('v') + '<sub>water, shore</sub>')
    + '<ul><li>Draw the vector triangle tip to tail; the result closes the triangle.</li>'
    + '<li><b>Heading</b> (where the boat or plane points) is the direction of ' + V('v') + '<sub>boat, water</sub> or ' + V('v') + '<sub>plane, air</sub>; the actual path follows the velocity relative to the ground.</li>'
    + '<li>Crossing time = width ÷ (velocity component across the river). Only the across component matters for the time.</li>'
    + '<li>“Wind <b>from</b> the northeast” blows <b>toward</b> the southwest.</li></ul>';
  var R3 =
    '<ul><li><b>Choose the frame that makes the problem easy.</b> In the frame of one object, that object is at rest and the other moves with the relative velocity.</li>'
    + '<li>Positions: ' + V('r') + '<sub>PA</sub> = ' + V('r') + '<sub>PB</sub> + ' + V('r') + '<sub>BA</sub>. Differentiating once gives the velocity chain; differentiating twice gives</li></ul>'
    + EQ(V('a') + '<sub>PA</sub> = ' + V('a') + '<sub>PB</sub> + ' + V('a') + '<sub>BA</sub>')
    + '<ul><li>If frame B moves at <b>constant velocity</b> relative to A (' + V('a') + '<sub>BA</sub> = 0), both observers measure the <b>same acceleration</b>. These are inertial frames: the physics looks the same in both.</li>'
    + '<li>An accelerating frame sees an extra −' + V('a') + '<sub>BA</sub> on everything.</li></ul>';

  var TUT = {
    id:'km4', grade:'sf', challenge:true, title:'Kinematics Tutorial 4: Relative motion',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'Velocities relative to different observers',
      subtitle:'Every velocity is measured by someone. Chaining the subscripts converts a velocity from one observer to another.',
      instr:INSTR, ruleTitle:'Relative velocity', rule:R1,
      doneMsg:'You can translate velocities between observers along a line. Next: the same rule in two dimensions.',
      items:[
      { tab:'On a train', title:'Walking on a moving train',
        given:'<p>A train moves east at 10.0 m/s relative to the Earth. A passenger walks toward the back of the train at 2.00 m/s relative to the train. East = +<i>x</i>. P: passenger, T: train, E: Earth.</p>',
        fields:[
          ch(V('v') + '<sub>PE</sub> =', [['a', 'v_PT + v_TE'], ['b', 'v_PT − v_TE'], ['c', 'v_TP + v_TE']], 'a', { fb:{ b:'The inner subscripts must match: PT + TE → PE.', c:'TP + TE does not chain (P and T are in the wrong order).' } }),
          cmp('<i>v</i><sub>PE,<i>x</i></sub>:', 8, { unit:'m/s', traps:[ { v:12, msg:'The passenger walks toward the <b>back</b>: <i>v</i><sub>PT</sub> = −2.00 m/s.' }, { v:-8, msg:'The train carries the passenger east at 10.0 m/s; walking back only reduces that.' } ] }),
          cmp('<i>v</i><sub>TP,<i>x</i></sub> (the train as seen by the passenger):', 2, { unit:'m/s', traps:[ { v:-2, msg:'Reversing the subscripts reverses the vector: <i>v</i><sub>TP</sub> = −<i>v</i><sub>PT</sub> = +2.00 m/s.' } ] }),
          cmp('<i>v</i><sub>EP,<i>x</i></sub> (the Earth as seen by the passenger):', -8, { unit:'m/s', traps:[ { v:8, msg:'' + V('v') + '<sub>EP</sub> = −' + V('v') + '<sub>PE</sub>.' } ] })
        ],
        hint:'Write ' + V('v') + '<sub>PE</sub> = ' + V('v') + '<sub>PT</sub> + ' + V('v') + '<sub>TE</sub> with signs: <i>v</i><sub>PT</sub> = −2.00 m/s.',
        wrap:'<p>The passenger moves at <b>+8.00 m/s</b> relative to the Earth. To her, the train floor slides forward at 2.00 m/s and the ground rushes backward at 8.00 m/s. All of these are correct, each for its own observer.</p>' },
      { tab:'Overtaking', title:'Overtaking on the highway',
        given:'<p>Car A in the left lane drives at 60.0 km/h; car B in the right lane at 40.0 km/h, same direction. A\u2019s front bumper is 100 m behind B\u2019s.</p>',
        fields:[
          num('Velocity of A relative to B:', 20, { unit:'km/h', traps:[ { v:100, msg:'Same direction: subtract, ' + V('v') + '<sub>AB</sub> = ' + V('v') + '<sub>AG</sub> − ' + V('v') + '<sub>BG</sub>.' } ] }),
          num('Time for A to pull alongside B:', ovT, { unit:'s', traps:[ { v:0.1 / 20, msg:'That is in hours. Convert to seconds.' }, { v:0.1 / 60 * 3600, msg:'Use the relative speed, 20.0 km/h: in B\u2019s frame, B is at rest and A closes 100 m at 20.0 km/h.' } ] }),
          num('Distance A travels along the road meanwhile:', 60 / 3.6 * ovT, { unit:'m', traps:[ { v:100, msg:'That is the distance in B\u2019s frame. Along the road A moves at 60.0 km/h for 18.0 s.' } ] })
        ],
        hint:'In B\u2019s frame B is parked and A approaches at 20.0 km/h = 5.56 m/s.',
        wrap:'<p><b>18.0 s</b>, during which A covers 300 m of road but only 100 m relative to B. Compare with the two-body method of Kinematics 2: setting <i>x</i><sub>A</sub> = <i>x</i><sub>B</sub> gives the same 18.0 s; the relative frame just gets there in one line.</p>' },
      { tab:'Into the wind', title:'Flying with and against the wind',
        given:'<p>A seagull flies at 9.00 m/s relative to the air. Flying straight into an oncoming wind, it takes 20.0 min to cover 6.00 km of ground.</p>',
        fields:[
          num('Its ground speed into the wind:', 5, { unit:'m/s', traps:[ { v:0.3, msg:'Convert: 6000 m in 1200 s.' } ] }),
          num('Wind speed:', wind, { unit:'m/s', traps:[ { v:14, msg:'Against the wind the ground speed is <i>smaller</i> than the air speed: 9.00 − <i>v</i><sub>wind</sub> = 5.00.' } ] }),
          num('Time to fly the 6.00 km back with the wind:', gullT, { unit:'s', traps:[ { v:1200, msg:'With the wind its ground speed is 9.00 + 4.00 = 13.0 m/s.' }, { v:6000 / 9, msg:'Add the wind: ground speed = 13.0 m/s.' } ] })
        ],
        hint:'' + V('v') + '<sub>gull, ground</sub> = ' + V('v') + '<sub>gull, air</sub> + ' + V('v') + '<sub>air, ground</sub>, with signs along the line.',
        wrap:'<p>Wind = <b>4.00 m/s</b>; the return takes 462 s = 7.69 min, so the round trip (27.7 min) is longer than in still air (22.2 min): the wind costs more on the way out than it gives back.</p>' },
      { tab:'Two boats', title:'Finding the current',
        given:'<p>Two speedboats move at the same speed relative to the water, in opposite directions along a river. Someone on the bank measures 4.0 m/s for one and 5.0 m/s for the other.</p>',
        fields:[
          num('Speed of each boat relative to the water:', 4.5, { unit:'m/s', traps:[ { v:9, msg:'(<i>u</i> + <i>w</i>) + (<i>u</i> − <i>w</i>) = 2<i>u</i>: divide by 2.' } ] }),
          num('Speed of the current:', 0.5, { unit:'m/s', traps:[ { v:1, msg:'(<i>u</i> + <i>w</i>) − (<i>u</i> − <i>w</i>) = 2<i>w</i>: divide by 2.' } ] })
        ],
        hint:'Downstream: <i>u</i> + <i>w</i> = 5.0; upstream: <i>u</i> − <i>w</i> = 4.0.',
        wrap:'<p><b>4.5 m/s</b> relative to the water and a <b>0.50 m/s</b> current. Two equations, two unknowns, built from the velocity chain.</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Relative velocity in two dimensions',
      subtitle:'Boats in currents, planes in wind and rain seen from a car: the velocity chain with vectors.',
      instr:INSTR, ruleTitle:'Vector chain', rule:R2,
      doneMsg:'You can add relative velocities as vectors. Last stage: choosing a frame to make a problem easier.',
      items:[
      { tab:'Straight across', title:'Heading straight across a river',
        given:'<p>A river 160 m wide flows at 1.50 m/s (' + I + ', downstream). A boat heads straight across (' + J + ') at 2.00 m/s relative to the water.</p>',
        fig:function(){ return riverFig(0); },
        fields:[
          ch(V('v') + '<sub>boat, shore</sub> =', [['a', '(1.50 î + 2.00 ĵ) m/s'], ['b', '2.00 ĵ m/s'], ['c', '(−1.50 î + 2.00 ĵ) m/s']], 'a', { fb:{ b:'The water carries the boat downstream as it crosses.', c:'The current carries the boat <b>down</b>stream, +' + I + '.' } }),
          num('Speed relative to the shore:', crV, { unit:'m/s', traps:[ { v:3.5, msg:'Perpendicular components: √(1.50² + 2.00²).' } ] }),
          num('Crossing time:', crT, { unit:'s', traps:[ { v:bW / crV, msg:'The time depends only on the across component, 2.00 m/s; the path is longer but the drift does not help or hurt the crossing.' } ] }),
          num('Distance downstream where it lands:', crD, { unit:'m' })
        ],
        hint:'Across: 160 m at 2.00 m/s. During that time the water carries it at 1.50 m/s.',
        wrap:'<p>' + V('v') + ' = (1.50 ' + I + ' + 2.00 ' + J + ') m/s, <b>2.50 m/s</b>, 36.9° downstream of straight across; it lands <b>120 m downstream</b> after 80.0 s.</p>' },
      (function(){ var e = explore({ tag:'riv', v0:30, lo:-40, hi:75, step:0.5, label:'Explore: heading upstream of straight across', draw:riverFig,
          fmt:function(v){ return v.toFixed(1) + '°'; }, read:function(p){ var gx = bU - bV * Math.sin(p * R), gy = bV * Math.cos(p * R), t = bW / gy; return 'crossing time ' + f3(t, 1) + ' s,\u2003lands ' + (gx * t >= 0 ? f3(gx * t, 0) + ' m downstream' : f3(-gx * t, 0) + ' m upstream'); }, note:'Find the heading that lands the boat straight across. Is it the fastest crossing?' });
        return { tab:'Aim upstream', title:'Landing directly across',
        given:'<p>Same river and boat. Now the boat should land <b>directly across</b> from where it starts.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          ch('For that, ' + V('v') + '<sub>boat, shore</sub> must point\u2026', [['a', 'straight across: its î component is zero'], ['b', 'upstream'], ['c', 'along the heading']], 'a', { fb:{ b:'The <i>heading</i> points upstream; the resulting velocity relative to the shore points straight across.', c:'The heading is ' + V('v') + '<sub>boat, water</sub>, not ' + V('v') + '<sub>boat, shore</sub>.' } }),
          num('Heading angle, upstream of straight across:', upAng, { unit:DEG, traps:[ { v:Math.atan(0.75) / R, msg:'The 2.00 m/s is the hypotenuse here (the boat\u2019s full speed relative to the water): sin φ = 1.50/2.00.' }, { v:90 - upAng, msg:'That is measured from the bank. From straight across: sin φ = 1.50/2.00.' } ] }),
          num('Speed relative to the shore:', upV, { unit:'m/s', traps:[ { v:crV, msg:'Now the components subtract: √(2.00² − 1.50²).' } ] }),
          num('Crossing time:', upT, { unit:'s' })
        ],
        hint:'The upstream part of the boat\u2019s velocity relative to the water must cancel the current: 2.00 sin φ = 1.50.',
        wrap:'<p>Head <b>48.6°</b> upstream; the boat moves straight across at 1.32 m/s and takes <b>121 s</b>, slower than the 80.0 s of heading straight across. With the slider: landing straight across costs time.</p>' }; })(),
      { tab:'Wind', title:'Flying north in a crosswind',
        given:'<p>A plane flies at 300 km/h relative to the air and must travel due north. The wind blows at 90.0 km/h <b>from</b> the northeast. ' + I + ' east, ' + J + ' north.</p>',
        fig:function(){ return planeFig(); },
        fields:[
          cmp('<i>x</i> component of the wind velocity, <i>v</i><sub>AG,<i>x</i></sub>:', wx, { unit:'km/h', traps:[ { v:-wx, msg:'Wind <b>from</b> the northeast blows <b>toward</b> the southwest: negative <i>x</i> and <i>y</i> components.' } ] }),
          num('Heading θ, east of north:', plH, { unit:DEG, traps:[ { v:Math.atan(-wx / 300) / R, msg:'300 km/h is the hypotenuse of the plane\u2019s triangle: sin θ = 63.6/300.' } ] }),
          num('Ground speed:', plV, { unit:'km/h', traps:[ { v:300 * Math.cos(plH * R), msg:'Also add the north component of the wind, −63.6 km/h.' }, { v:300 - 90, msg:'Add components, not magnitudes.' } ] })
        ],
        hint:['Components of the wind: 90.0(−cos 45° ' + I + ' − sin 45° ' + J + ').', 'East: 300 sin θ − 63.6 = 0. North: 300 cos θ − 63.6.'],
        wrap:'<p>Head <b>12.2° east of north</b>; ground speed <b>230 km/h</b>. The pilot points into the crosswind, and the headwind part slows the trip.</p>' },
      { tab:'Rain', title:'Rain seen from a moving car',
        given:'<p>Rain falls straight down at 4.50 m/s relative to the ground. A car drives at 22.0 m/s (' + I + '). R: rain, C: car, G: ground.</p>',
        fields:[
          ch(V('v') + '<sub>RC</sub> =', [['a', 'v_RG − v_CG'], ['b', 'v_RG + v_CG'], ['c', 'v_CG − v_RG']], 'a', { fb:{ b:'RG + GC → RC, and ' + V('v') + '<sub>GC</sub> = −' + V('v') + '<sub>CG</sub>.', c:'That is the car relative to the rain.' } }),
          cmp('<i>v</i><sub>RC,<i>x</i></sub>:', -22, { unit:'m/s', traps:[ { v:22, msg:'To the driver the rain comes from the front, moving backward: −22.0 m/s.' } ] }),
          num('Speed of the rain relative to the car:', rnV, { unit:'m/s' }),
          num('Angle of the rain streaks from the vertical:', rnA, { unit:DEG, traps:[ { v:90 - rnA, msg:'That is from the horizontal. From the vertical: tan<sup>−1</sup>(22.0/4.50).' } ] })
        ],
        hint:'' + V('v') + '<sub>RC</sub> = (0 ' + I + ' − 4.50 ' + J + ') − 22.0 ' + I + '.',
        wrap:'<p>' + V('v') + '<sub>RC</sub> = (−22.0 ' + I + ' − 4.50 ' + J + ') m/s: <b>22.5 m/s</b> at 78.4° from the vertical, which is why rain streaks run almost horizontally across a side window at highway speed.</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Choosing the frame',
      subtitle:'Sitting on one of the moving objects often turns a two-body problem into a one-body problem. And observers moving at constant velocity agree on accelerations.',
      instr:INSTR, ruleTitle:'Frames as a tool', rule:R3,
      doneMsg:'',
      items:[
      { tab:'Car vs truck', title:'What the truck driver sees',
        given:'<p>A truck drives south at 70.0 km/h; a car drives east at 80.0 km/h, both toward the same intersection. ' + I + ' east, ' + J + ' north.</p>',
        fields:[
          cmp('<i>v</i><sub>CT,<i>x</i></sub>:', 80, { unit:'km/h' }),
          cmp('<i>v</i><sub>CT,<i>y</i></sub>:', 70, { unit:'km/h', traps:[ { v:-70, msg:'' + V('v') + '<sub>CT</sub> = ' + V('v') + '<sub>CG</sub> − ' + V('v') + '<sub>TG</sub> = 80.0 ' + I + ' − (−70.0 ' + J + ').' } ] }),
          num('|' + V('v') + '<sub>CT</sub>|:', ctV, { unit:'km/h', traps:[ { v:150, msg:'Perpendicular velocities: use Pythagoras.' }, { v:10, msg:'Perpendicular velocities: use Pythagoras, not subtraction.' } ] }),
          num('Direction, north of east:', ctA, { unit:DEG })
        ],
        hint:'Relative to the truck: subtract the truck\u2019s velocity, component by component.',
        wrap:'<p>The truck driver sees the car moving at <b>106 km/h</b>, 41.2° north of east, even though the car only drives east: the truck\u2019s southward motion shows up as a northward drift of everything else.</p>' },
      (function(){ var e = explore({ tag:'ca', v0:0.1, lo:0, hi:0.45, step:0.002, label:'Explore: drag the time', draw:relFig,
          fmt:function(v){ return v.toFixed(3) + ' h'; }, read:function(t){ return 'separation = ' + f3(Math.hypot(32 - 80 * t, 50 * t), 2) + ' km'; }, note:'In this frame the car moves on a straight line; closest approach is where the orange segment is perpendicular to that line.' });
        return { tab:'Closest approach', title:'Closest approach, from the truck\u2019s frame',
        given:'<p>Kinematics 2 again: a truck drives east at 80.0 km/h, 32.0 km before an intersection, when a car leaves the intersection driving north at 50.0 km/h. Now sit in the truck.</p>', fig:e.fig, figInit:e.figInit,
        fields:[
          ch('In the truck\u2019s frame the car starts at\u2026', [['a', '32.0 km east of the truck, moving with (−80.0 î + 50.0 ĵ) km/h'], ['b', 'the origin, moving with 50.0 ĵ km/h'], ['c', '32.0 km east, moving with (80.0 î + 50.0 ĵ) km/h']], 'a', { fb:{ b:'Origin on the truck: the car starts 32.0 km east of it.', c:'Subtract the truck\u2019s velocity: 50.0 ' + J + ' − 80.0 ' + I + '.' } }),
          num('Relative speed:', Math.sqrt(rv2), { unit:'km/h' }),
          num('Time of closest approach:', caT, { unit:'h' }),
          num('Closest distance:', caD, { unit:'km', traps:[ { v:32, msg:'That is the initial distance. In the truck\u2019s frame the car passes by on a straight line; find its distance from the truck.' } ] })
        ],
        hint:['The car moves on a straight line in this frame. The closest point is where its relative position is perpendicular to ' + V('v') + '<sub>CT</sub>.', 'Distance = 32.0 × sin(angle between the line and the x′ axis) = 32.0 × 50.0/94.3.'],
        wrap:'<p>Closest after <b>0.288 h</b> at <b>17.0 km</b>: the same answers as minimizing <i>D</i><sup>2</sup>(<i>t</i>) in Kinematics 2, found with geometry instead of calculus because, in the right frame, one object sits still and the other moves in a straight line.</p>' }; })(),
      { tab:'Pickup', title:'Thrown from a moving pickup',
        given:'<p>A pickup truck drives at 15.0 m/s (' + I + '). A person in the back throws a ball straight backward at 15.0 m/s relative to the truck.</p>',
        fields:[
          cmp('Horizontal velocity of the ball relative to the road:', 0, { unit:'m/s', atol:0.001, traps:[ { v:-15, atol:0.01, msg:'Add the truck\u2019s velocity: −15.0 + 15.0.' }, { v:30, atol:0.01, msg:'Backward relative to the truck is −15.0 m/s: (−15.0) + 15.0.' } ] }),
          ch('Someone standing on the roadside sees the ball\u2026', [['down', 'fall straight down'], ['back', 'fly backward in an arc'], ['fwd', 'move forward in an arc']], 'down', { fb:{ back:'Relative to the road its horizontal velocity is zero.', fwd:'Relative to the road its horizontal velocity is zero.' } }),
          ch('The thrower sees the ball\u2026', [['back', 'move backward, falling in an arc'], ['down', 'fall straight down'], ['fwd', 'move forward']], 'back', { fb:{ down:'Relative to the thrower the ball has −15.0 m/s horizontally.', fwd:'Relative to the thrower the ball moves backward at 15.0 m/s.' } }),
          ch('Do the two observers measure the same acceleration for the ball?', [['same', 'yes: −g ĵ for both'], ['diff', 'no']], 'same', { fb:{ diff:'The truck moves at constant velocity, so ' + V('a') + '<sub>truck, road</sub> = 0 and the accelerations agree.' } })
        ],
        hint:'' + V('v') + '<sub>ball, road</sub> = ' + V('v') + '<sub>ball, truck</sub> + ' + V('v') + '<sub>truck, road</sub>.',
        wrap:'<p>The roadside observer sees the ball <b>drop straight down</b>; the thrower sees it fly backward in a parabola. Different paths, same acceleration −<i>g</i> ' + J + ': observers moving at constant velocity agree on accelerations.</p>' },
      { tab:'Accelerating frame', title:'When the frame itself accelerates',
        given:'<p>Frame S′ moves relative to frame S with velocity <span class="utm">' + V('v') + '<sub>S′S</sub> = (1.0 ' + I + ' + 2.0 ' + J + ' + 3.0 ' + K + ')<i>t</i></span> m/s (<i>t</i> in s). A particle sits at rest in S.</p>',
        fields:[
          ch('Is S′ an inertial frame (constant velocity relative to S)?', [['no', 'no: its velocity changes with t'], ['yes', 'yes']], 'no', { fb:{ yes:'' + V('v') + '<sub>S′S</sub> grows with <i>t</i>: S′ accelerates at (1.0 ' + I + ' + 2.0 ' + J + ' + 3.0 ' + K + ') m/s<sup>2</sup>.' } }),
          cmp('<i>z</i> component of the particle\u2019s acceleration measured in S′:', -3, { unit:'m/s<sup>2</sup>', traps:[ { v:3, msg:'' + V('a') + '<sub>PS′</sub> = ' + V('a') + '<sub>PS</sub> + ' + V('a') + '<sub>SS′</sub> = 0 − ' + V('a') + '<sub>S′S</sub>.' }, { v:0, atol:0.01, msg:'The frame accelerates, so the accelerations no longer agree.' } ] }),
          num('Magnitude of that acceleration in S′:', Math.sqrt(14), { unit:'m/s<sup>2</sup>', traps:[ { v:6, msg:'√(1.0² + 2.0² + 3.0²), not 1.0 + 2.0 + 3.0.' } ] })
        ],
        hint:'Differentiate the velocity chain: ' + V('a') + '<sub>PS′</sub> = ' + V('a') + '<sub>PS</sub> − ' + V('a') + '<sub>S′S</sub>.',
        wrap:'<p>A particle at rest in S appears to accelerate at (−1.0 ' + I + ' − 2.0 ' + J + ' − 3.0 ' + K + ') m/s<sup>2</sup>, <b>3.74 m/s<sup>2</sup></b>, to an observer in S′, with nothing pushing it. That is why Newton\u2019s laws, coming next, are stated for inertial frames.</p>' }
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
