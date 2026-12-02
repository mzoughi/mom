/* =====================================================================
   TRIG TUTORIAL — RIGHT TRIANGLES, ANGLES AND HEIGHTS IN PHYSICS
   (trig-tut-t1.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: the right-triangle toolkit (naming sides, sides, angles, heights)
   Stage 2: finding angles (incline axes, tilted axes, dome, circular track)
            each figure has a slider to explore how the angles change with θ
   Stage 3: heights in physics problems (pendulum, ball on a dome,
            cart pulled up a slope by a hanging pulley and weight)
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore; if (!U) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function q(){ return thisq; }
var R = Math.PI / 180, DEG = '\u00B0', M = 'm';
var INSTR = 'Work through the boxes in order. Give at least three significant figures: your answer and the correct answer are both rounded to three significant figures and compared, and a difference of 1 in the third digit is accepted to allow for rounding in earlier steps.';
var AINSTR = 'Type each angle in degrees (no \u00B0 sign needed), to three significant figures, for example 36.9. A whole number such as 43 is fine when the angle is exact.';
var DEGMODE = 'Your calculator is in <b>radian</b> mode. Switch it to <b>degree</b> mode (DEG) and recompute.';

/* ---------- colors (scoped to .utroot) ---------- */
(function(){
  if (document.getElementById('tgFigStyle')) return;
  var s = document.createElement('style'); s.id = 'tgFigStyle';
  s.textContent =
    '.utroot{--tg-ax:#8cc8f0;--tg-v:#77d6a0;--tg-h:#c9a2f5;--tg-up:#f39a90;--tg-arc:#f2b84b;--tg-tan:#f07fc8}' +
    '.utroot.utlm{--tg-ax:#1f5f99;--tg-v:#1f7a46;--tg-h:#6a3fb0;--tg-up:#b3261e;--tg-arc:#9a5b00;--tg-tan:#a3236f}' +
    '.utroot.uthc{--tg-ax:#7fdfff;--tg-v:#00ff7f;--tg-h:#ff9cff;--tg-up:#ff6b6b;--tg-arc:#ffff00;--tg-tan:#ff77dd}' +
    '.utroot.utcb{--tg-ax:#56b4e9;--tg-v:#009e73;--tg-h:#cc79a7;--tg-up:#d55e00;--tg-arc:#e69f00;--tg-tan:#f0e442}' +
    '.utroot.utcb.utlm{--tg-ax:#0072b2;--tg-v:#00745a;--tg-h:#a6467f;--tg-up:#b04a00;--tg-arc:#a86b00;--tg-tan:#7a6a00}' +
    '.utroot .tgkey{font-size:.86em;margin-top:4px}.utroot .tgkey li{margin:2px 0}' +
    '.utroot .tgexp{font-size:.8em;color:var(--ut-muted);font-style:italic}';
  document.head.appendChild(s);
})();

/* =====================================================================
   SVG PRIMITIVES  (angles in degrees, measured counter-clockwise from +x,
   with y pointing UP as in physics; converted to screen coordinates here)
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
  var bx = b[0] - hl * c, by = b[1] - hl * s;
  return ln(a, [bx, by], col, w) + '<polygon points="' + n1(b[0]) + ',' + n1(b[1]) + ' ' + n1(bx + hw * s) + ',' + n1(by - hw * c) + ' ' + n1(bx - hw * s) + ',' + n1(by + hw * c) + '" style="fill:var(' + col + ')"/>';
}
function ray(c, a, len, col, w, dash){ return ln(c, P(c, a, len), col, w, dash); }
function rayA(c, a, len, col, w){ return arw(c, P(c, a, len), col, w); }
/* arc from direction a1 to a2 (a2 > a1, counter-clockwise), with optional label */
function arc(c, r, a1, a2, lab, o){
  o = o || {};
  var p1 = P(c, a1, r), p2 = P(c, a2, r), big = (a2 - a1) > 180 ? 1 : 0, col = o.col || '--tg-arc';
  var s = '<path d="M' + n1(p1[0]) + ' ' + n1(p1[1]) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + n1(p2[0]) + ' ' + n1(p2[1]) + '" style="fill:none;stroke:var(' + col + ');stroke-width:1.5"/>';
  if (lab) s += tx(P(c, (a1 + a2) / 2, r + (o.off || 11)), lab, { col:col, size:o.size || 15 });
  return s;
}
function rbox(c, a, s){
  var p1 = P(c, a, s), p2 = P(p1, a + 90, s), p3 = P(c, a + 90, s);
  return '<polyline points="' + [p1, p2, p3].map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="fill:none;stroke:var(--ut-muted);stroke-width:1"/>';
}
function dim(a, b, lab, off, o){
  o = o || {};
  var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  var s = arw([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], a, '--ut-muted', 1) + arw([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, '--ut-muted', 1);
  if (lab) s += tx([(a[0] + b[0]) / 2 + nx * (off || 12), (a[1] + b[1]) / 2 + ny * (off || 12)], lab, { size:o.size || 13, col:o.col || '--ut-text', it:o.it });
  return s;
}
function ground(x, y, w){ return '<rect class="utsvwood" x="' + x + '" y="' + y + '" width="' + w + '" height="7"/>'; }
function dot(p, r, col){ return '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + (r || 3) + '" style="fill:var(' + (col || '--ut-text') + ')"/>'; }
function poly(pts, cls, style){ return '<polygon class="' + (cls || '') + '" points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '"' + (style ? ' style="' + style + '"' : '') + '/>'; }
function key(rows){ return '<ul class="tgkey">' + rows.map(function(r){ return '<li>' + r + '</li>'; }).join('') + '</ul>'; }

/* =====================================================================
   STAGE 1 FIGURES
   ===================================================================== */
function triFig(o){
  o = o || {};
  var A = [40, 178], B = [292, 178], C = [292, 48], t = Math.atan2(130, 252) / R, s = '';
  s += poly([A, B, C], '', 'fill:var(--ut-info);fill-opacity:.10;stroke:var(--ut-text);stroke-width:1.6');
  s += rbox(B, 90, 12);
  s += arc(A, 40, 0, t, o.th || '\u03B8', { off:14 });
  if (o.phi !== false) s += arc(C, 30, 180 + t, 270, o.phi || '\u03C6', { off:12 });
  s += tx([B[0] + 14, (B[1] + C[1]) / 2], o.a || 'a', { anchor:'start' });
  s += tx([(A[0] + B[0]) / 2, B[1] + 16], o.b || 'b');
  s += tx([(A[0] + C[0]) / 2 - 10, (A[1] + C[1]) / 2 - 16], o.c || 'c');
  s += sm([A[0] - 4, A[1] + 14], 'A', { anchor:'end', size:11 }) + sm([B[0] + 6, B[1] + 12], 'B', { anchor:'start', size:11 }) + sm([C[0] + 6, C[1] - 4], 'C', { anchor:'start', size:11 });
  return svg(340, 200, o.aria || 'Right triangle ABC with the right angle at B. Side a is vertical (BC), side b is horizontal (AB), side c is the hypotenuse (AC). Angle theta is at A, angle phi at C.', s);
}
function rampFig(){
  var A = [30, 182], B = [300, 182], t = 22, C = [300, 182 - 270 * Math.tan(t * R)], s = '';
  s += poly([A, B, C], 'utsvwood');
  s += arc(A, 46, 0, t, '22.0\u00B0', { off:22, size:12 });
  s += ln(C, [C[0], C[1] - 26], '--ut-muted', 1, '4 3') ;
  s += arc(C, 30, 180 + t, 270, '68.0\u00B0', { off:22, size:12 });
  s += tx([(A[0] + C[0]) / 2 - 8, (A[1] + C[1]) / 2 - 16], 'd = 4.50 m', { size:13 });
  s += dim([B[0] + 18, B[1]], [C[0] + 18, C[1]], 'h', 12);
  s += dim([A[0], B[1] + 14], [B[0], B[1] + 14], '', 0) + sm([165, 206], 'horizontal distance', {});
  s += rbox(B, 90, 10);
  return svg(340, 214, 'A ramp 4.50 m long rises at 22.0 degrees above the horizontal. At the top, the ramp makes 68.0 degrees with the vertical. The height h and the horizontal distance are unknown.', s);
}
function treeFig(){
  var gy = 186, eye = [52, 152], top = [292, 28], s = '';
  s += ground(8, gy, 324);
  s += '<circle cx="52" cy="' + (eye[1] - 8) + '" r="7" style="fill:none;stroke:var(--ut-text);stroke-width:1.4"/>';
  s += ln([52, eye[1] - 1], [52, 172]) + ln([52, 172], [44, gy]) + ln([52, 172], [60, gy]) + ln([40, 160], [64, 160]);
  s += '<rect x="286" y="110" width="12" height="' + (gy - 110) + '" style="fill:#8a6a40"/>';
  s += '<ellipse cx="292" cy="72" rx="34" ry="46" style="fill:var(--tg-v);fill-opacity:.5;stroke:var(--tg-v)"/>';
  s += ln(eye, top, '--tg-arc', 1.4, '6 4');
  s += ln(eye, [292, eye[1]], '--ut-muted', 1, '4 3');
  s += arc(eye, 48, 0, Math.atan2(eye[1] - top[1], top[0] - eye[0]) / R, '32.0\u00B0', { off:22, size:12 });
  s += dim([52, gy + 14], [292, gy + 14], '15.0 m', 10, { it:false, size:12 });
  s += dim([22, gy], [22, eye[1]], '', 0) + sm([8, 138], '1.60 m', { anchor:'start' });
  s += dim([330, gy], [330, top[1]], '', 0) + tx([326, 110], 'H', { anchor:'end', size:13 });
  return svg(340, 214, 'A person stands 15.0 m from a tree. Their eyes are 1.60 m above the ground. The line of sight to the top of the tree is 32.0 degrees above the horizontal. The height H of the tree is unknown.', s);
}

/* =====================================================================
   STAGE 2 FIGURES  (each is a function of θ, for the explore slider)
   ===================================================================== */
var AX = '--tg-ax', VV = '--tg-v', HH = '--tg-h';
function fig1(t){
  var Pp = [205, 94], gy = 206, sd = (gy - Pp[1]) / Math.sin(t * R), A = [Pp[0] - sd * Math.cos(t * R), gy], s = '';
  s += ln([6, gy], [334, gy]) + ln([40, Pp[1]], [334, Pp[1]]);
  s += ln(A, Pp, AX, 2) + rayA(Pp, t, 125, AX, 2) + tx(P(Pp, t, 136), 'x', { col:AX });
  s += rayA(Pp, t + 90, 92, AX, 2) + tx(P(Pp, t + 90, 104), 'y', { col:AX }) + ray(Pp, t - 90, 82, AX, 1.4);
  s += rayA(Pp, 270, 78, VV, 2);
  s += arc(A, 30, 0, t, '\u03B8') + arc(Pp, 40, 0, t, '\u03B3') + arc(Pp, 30, 180 + t, 270, '\u03B2') + arc(Pp, 50, 270, 270 + t, '\u03B1');
  return svg(340, 214, 'An incline rises at angle theta from a horizontal floor. Its surface is the x axis. The y axis is perpendicular to it. At a point on the incline: a horizontal line, the gravity arrow pointing straight down, and the negative y direction pointing down and to the right. Angle gamma is between the horizontal (right) and the x axis; beta between the incline (down-slope) and the gravity arrow; alpha between the gravity arrow and the negative y direction.', s);
}
function fig2(t){
  var O = [178, 112], s = '', B = P(O, 180 + t, 104);
  s += rayA(O, 90, 92, VV, 2) + rayA(O, 270, 92, VV, 2) + rayA(O, 0, 130, HH, 2) + rayA(O, 180, 130, HH, 2);
  s += rayA(O, t, 136, AX, 2) + tx(P(O, t, 147), 'x', { col:AX }) + ln(O, B, AX, 1.4);
  s += rayA(O, 90 + t, 92, AX, 2) + tx(P(O, 90 + t, 104), 'y', { col:AX }) + ray(O, 270 + t, 84, AX, 1.4);
  s += ln(B, [B[0] + 44, B[1]], '--ut-text', 1.2) + arc(B, 26, 0, t, '\u03B8');
  s += arc(O, 34, 90, 90 + t, '\u03B2') + arc(O, 52, 90 + t, 180, '\u03B4') + arc(O, 30, 180 + t, 270, '\u03B3') + arc(O, 46, 270, 270 + t, '\u03B1');
  return svg(340, 224, 'Tilted x and y axes through an origin, with the x axis at angle theta above the horizontal (marked on a short horizontal line below the origin). Vertical arrows point up and down, horizontal arrows point left and right. Beta is between up and the y axis; delta between the y axis and left; gamma between the negative x direction and down; alpha between down and the negative y direction.', s);
}
function fig3(t){
  var C = [170, 206], r = 118, Pp = P(C, t, r), s = '';
  s += ln([20, C[1]], [320, C[1]]);
  s += '<path d="M' + (C[0] - r) + ' ' + C[1] + ' A' + r + ' ' + r + ' 0 0 1 ' + (C[0] + r) + ' ' + C[1] + '" style="fill:none;stroke:var(--ut-text);stroke-width:2"/>';
  s += ln(C, Pp, '--ut-text', 1.2) + arc(C, 30, 0, t, '\u03B8') + dot(C, 2.5);
  s += rayA(Pp, t, 62, AX, 2) + tx(P(Pp, t, 73), 'x', { col:AX });
  s += rayA(Pp, t + 90, 104, AX, 2) + tx(P(Pp, t + 90, 115), 'y', { col:AX }) + ray(Pp, t - 90, 76, AX, 1.4);
  s += rayA(Pp, 90, 62, '--tg-up', 2) + rayA(Pp, 270, 58, VV, 2);
  s += ln(Pp, [Pp[0] + 66, Pp[1]], '--ut-muted', 1, '4 3');
  s += rbox(Pp, t + 90, 9);
  s += arc(Pp, 30, t, 90, '\u03B3') + arc(Pp, 26, t + 180, 270, '\u03B2', { off:10 }) + arc(Pp, 40, 270, 270 + t, '\u03B1') + arc(Pp, 56, 270 + t, 360, '\u03C6');
  return svg(340, 216, 'A semicircular dome. A radius drawn from the centre at angle theta above the floor reaches a point on the surface. There the x axis points outward along the radius and the y axis lies along the tangent. Arrows point straight up and straight down; a dashed horizontal line points right. Gamma is between the x axis and up; beta between the inward radius and down; alpha between down and the negative y direction (tangent, down-slope); phi between the down-slope tangent and the horizontal.', s);
}
function fig4(t){
  var O = [58, 30], r = 166, Pp = P(O, -t, r), s = '';
  var b0 = P(O, -90, r), b1 = P(O, -6, r);
  s += ln([14, O[1] + r], [318, O[1] + r]);
  s += '<path d="M' + n1(b0[0]) + ' ' + n1(b0[1]) + ' A' + r + ' ' + r + ' 0 0 0 ' + n1(b1[0]) + ' ' + n1(b1[1]) + '" style="fill:none;stroke:var(--ut-text);stroke-width:2.4"/>';
  s += dot(O, 3) + tx([O[0] - 8, O[1] - 6], 'O', { anchor:'end', size:13 }) + ln(O, [O[0] + 52, O[1]], '--ut-text', 1.2);
  s += ln(O, Pp, '--ut-muted', 1, '5 4') + arc(O, 34, -t, 0, '\u03B8');
  s += arw(Pp, P(Pp, 180 - t, 72), '--tg-up', 2) + ray(Pp, -t, 58, '--tg-up', 1.4, '5 3');
  s += ray(Pp, 90 - t, 72, '--tg-tan', 1.8) + ray(Pp, 270 - t, 62, '--tg-tan', 1.8);
  s += rayA(Pp, 270, 58, VV, 2) + rayA(Pp, 0, 62, HH, 2);
  s += arc(Pp, 38, 270, 360 - t, '\u03B1') + arc(Pp, 26, -t, 0, '\u03B2', { off:10 }) + arc(Pp, 48, 0, 90 - t, '\u03C6');
  return svg(340, 206, 'A curved track: a circular arc with centre O above and to the left. The radius from O to a point on the track makes angle theta below the horizontal at O. At the point: a red arrow toward O (normal force) with its line continued outward, the tangent line to the track, a gravity arrow straight down and a horizontal arrow to the right. Alpha is between down and the outward radial line; beta between the horizontal and the outward radial line; phi between the horizontal and the tangent (up-slope).', s);
}
/* fig + slider; answers always use the given θ */
function explore(drawFn, t0, lo, hi, tag){
  return {
    fig:function(){
      var id = 'tgX' + tag + q();
      return '<div id="' + id + 'Box">' + drawFn(t0) + '</div>'
        + '<div class="utfigctl"><label for="' + id + '">Explore: drag to change \u03B8 <output id="' + id + 'Out">' + t0.toFixed(1) + '\u00B0</output></label>'
        + '<input type="range" id="' + id + '" min="' + lo + '" max="' + hi + '" step="0.5" value="' + t0 + '" aria-valuetext="' + t0.toFixed(1) + ' degrees"></div>'
        + '<p class="tgexp">Which angles shrink with \u03B8, and which grow? Your answers use the given \u03B8 = ' + t0.toFixed(1) + '\u00B0. <button type="button" class="utbtn" id="' + id + 'Rst" style="min-height:28px;padding:2px 8px;font-size:.95em;font-style:normal">Reset</button></p>';
    },
    figInit:function(el, api){
      var id = 'tgX' + tag + q(), sl = document.getElementById(id), box = document.getElementById(id + 'Box'), out = document.getElementById(id + 'Out'), rs = document.getElementById(id + 'Rst');
      if (!sl) return;
      if (api.st.t !== undefined) sl.value = api.st.t;
      function draw(){ var t = +sl.value; api.st.t = t; box.innerHTML = drawFn(t); out.textContent = t.toFixed(1) + '\u00B0'; sl.setAttribute('aria-valuetext', t.toFixed(1) + ' degrees'); }
      draw();
      sl.addEventListener('input', draw);
      sl.addEventListener('change', function(){ api.say('Theta is now ' + (+sl.value).toFixed(1) + ' degrees. Watch which angles change the same way.'); });
      rs.addEventListener('click', function(){ sl.value = t0; draw(); api.say('Theta reset to the given ' + t0.toFixed(1) + ' degrees.'); });
    }
  };
}

/* =====================================================================
   STAGE 3 FIGURES
   ===================================================================== */
function pendFig(){
  var piv = [150, 26], L = 156, t = 35, bob = P(piv, 270 + t, L), low = [piv[0], piv[1] + L], foot = [piv[0], bob[1]], s = '';
  s += '<rect class="utsvwood" x="70" y="12" width="160" height="10"/>' + dot(piv, 3.5);
  s += ln(piv, [piv[0], low[1] + 14], '--ut-muted', 1, '4 4');
  s += '<circle cx="' + low[0] + '" cy="' + low[1] + '" r="13" style="fill:var(--ut-info);fill-opacity:.12;stroke:var(--ut-info);stroke-dasharray:4 3"/>';
  s += ln(piv, bob, '--ut-text', 2) + '<circle cx="' + n1(bob[0]) + '" cy="' + n1(bob[1]) + '" r="13" class="utsvobj"/>';
  s += poly([piv, foot, bob], '', 'fill:var(--tg-arc);fill-opacity:.15;stroke:none') + ln(bob, foot, '--tg-arc', 1.2, '5 3') + rbox(foot, 0, 8);
  s += arc(piv, 42, 270, 270 + t, '35.0\u00B0', { off:22, size:12 });
  s += tx([(piv[0] + bob[0]) / 2 + 14, (piv[1] + bob[1]) / 2 - 6], 'L', { anchor:'start' });
  s += dim([piv[0] - 26, piv[1]], [piv[0] - 26, foot[1]], 'a', 12);
  s += dim([piv[0] - 26, foot[1]], [piv[0] - 26, low[1]], 'h', 12);
  s += ln(low, [piv[0] - 34, low[1]], '--ut-muted', 1, '3 3');
  s += sm([low[0] + 20, low[1] + 4], 'lowest position', { anchor:'start' });
  return svg(320, 206, 'A pendulum of length L, from the pivot to the centre of the bob, is pulled 35.0 degrees from the vertical. A dashed horizontal line from the bob meets the vertical line under the pivot, forming a right triangle. Distance a is from the pivot down to the level of the bob; h is from the level of the bob down to its lowest position.', s);
}
function domeFig(){
  var C = [170, 200], R0 = 112, rb = 22, t = 30, s = '';
  s += ground(8, C[1], 324);
  s += '<path d="M' + (C[0] - R0) + ' ' + C[1] + ' A' + R0 + ' ' + R0 + ' 0 0 1 ' + (C[0] + R0) + ' ' + C[1] + '" style="fill:none;stroke:var(--ut-info);stroke-width:7;stroke-opacity:.45"/>';
  var c0 = [C[0], C[1] - R0 - rb], c1 = P(C, 90 - t, R0 + rb);
  s += '<circle cx="' + c0[0] + '" cy="' + c0[1] + '" r="' + rb + '" style="fill:var(--ut-info);fill-opacity:.15;stroke:var(--ut-info);stroke-dasharray:4 3"/>';
  s += '<circle cx="' + n1(c1[0]) + '" cy="' + n1(c1[1]) + '" r="' + rb + '" class="utsvobj"/>';
  s += dot(C, 3) + dot(c0, 2.5) + dot(c1, 2.5);
  s += ln(C, c0, '--ut-text', 1, '5 4') + ln(C, c1, '--ut-text', 1, '5 4');
  s += arc(C, 36, 90 - t, 90, '\u03B8', { off:10 });
  s += tx([C[0] - 10, C[1] - R0 / 2], 'R', { anchor:'end' });
  s += tx(P(c1, 90 - t + 60, rb + 10), 'r', {});
  s += ln(c1, [302, c1[1]], '--ut-muted', 1, '3 3');
  s += dim([300, C[1]], [300, c1[1]], 'y', 12);
  s += sm([C[0], C[1] + 16], 'centre of the dome', {});
  return svg(340, 222, 'A dome: a half circle of radius R (to its outer surface) whose centre is on the ground. A ball of radius r sits on top, and again further along where the line from the dome centre to the ball centre makes angle theta with the vertical. The height y of the ball centre above the ground is marked.', s);
}
function cartFig(){
  var K = [222, 92], sl = 25, dn = [-Math.cos(sl * R), Math.sin(sl * R)], up = [Math.cos(sl * R), -Math.sin(sl * R)], s = '';
  function on(d){ return [K[0] + dn[0] * d, K[1] + dn[1] * d]; }
  var end = on(236);
  s += poly([K, end, [end[0], 236], [K[0], 236]], 'utsvwood');
  s += ln([K[0], K[1]], [K[0], 236], '--ut-text', 1.6);
  s += ln([150, 12], [334, 12], '--ut-text', 3);
  /* angle between slope and vertical wall */
  s += arc(K, 36, 180 + sl, 270, '\u03B8', { off:12 });
  /* post and fixed pulley */
  var Pp = [258, 50];
  s += ln(K, [Pp[0] - 4, Pp[1] + 6], '--ut-muted', 5);
  s += '<circle cx="' + Pp[0] + '" cy="' + Pp[1] + '" r="9" class="utsvmetal"/>' + dot(Pp, 2);
  /* cart: base point at distance 112 down the slope; ghost after moving d up */
  function cart(d, ghost){
    var b = on(d), o = '<g transform="translate(' + n1(b[0]) + ' ' + n1(b[1]) + ') rotate(' + (-sl) + ')">';
    if (ghost) o += '<rect x="-24" y="-28" width="48" height="20" rx="2" style="fill:none;stroke:var(--ut-info);stroke-dasharray:4 3"/><circle cx="-13" cy="-5" r="5" style="fill:none;stroke:var(--ut-muted);stroke-dasharray:3 2"/><circle cx="13" cy="-5" r="5" style="fill:none;stroke:var(--ut-muted);stroke-dasharray:3 2"/></g>';
    else o += '<rect x="-24" y="-28" width="48" height="20" rx="2" class="utsvobj"/><circle cx="-13" cy="-5" r="5" class="utsvmetal"/><circle cx="13" cy="-5" r="5" class="utsvmetal"/></g>';
    return o;
  }
  s += cart(150, false) + cart(70, true);
  var att = on(150); att = [att[0] + 24 * up[0] + 18 * Math.sin(sl * R) * -1, att[1] + 24 * up[1] - 18 * Math.cos(sl * R)];
  s += ln(att, [Pp[0] - 6, Pp[1] - 7], '--tg-arc', 1.3);
  s += tx([att[0] - 30, att[1] - 18], 'C', { size:14 });
  /* moving pulley and weight */
  var Mp = [276, 150];
  s += ln([Pp[0] + 9, Pp[1]], [Mp[0] - 18, Mp[1]], '--tg-arc', 1.3) + ln([Mp[0] + 18, 12], [Mp[0] + 18, Mp[1]], '--tg-arc', 1.3);
  s += '<circle cx="' + Mp[0] + '" cy="' + Mp[1] + '" r="18" class="utsvmetal"/>' + dot(Mp, 2.5);
  s += ln([Mp[0], Mp[1]], [Mp[0], 180], '--ut-text', 2);
  s += '<rect x="' + (Mp[0] - 22) + '" y="180" width="44" height="38" class="utsvobj" style="fill:var(--tg-arc);fill-opacity:.35;stroke:var(--tg-arc)"/>';
  s += tx([Mp[0], 200], 'W', { size:14 });
  /* d along the slope, below the surface */
  var n = [Math.sin(sl * R), Math.cos(sl * R)], a = on(150), b = on(70);
  s += dim([a[0] + n[0] * 16, a[1] + n[1] * 16], [b[0] + n[0] * 16, b[1] + n[1] * 16], 'd', 12);
  s += sm([8, 16], 'rope from C is parallel to the slope', { anchor:'start' }) + sm([8, 30], 'dashed cart: after moving d', { anchor:'start' });
  return svg(340, 240, 'A cart C on a slope is pulled up the slope by a rope. The slope meets a vertical wall at the top, and the angle between the slope and the wall is theta. The rope runs parallel to the slope to a fixed pulley on a post, down to a movable pulley, and back up to the ceiling. The weight W hangs from the movable pulley. A faded cart shows the cart after it has moved a distance d up the slope.', s);
}

/* =====================================================================
   RULE CARDS
   ===================================================================== */
var TRI_RULE =
  '<p>In a right triangle, for the angle \u03B8 you are using:</p>'
  + EQ('sin \u03B8 = ' + fr('opposite', 'hypotenuse') + '\u2003cos \u03B8 = ' + fr('adjacent', 'hypotenuse') + '\u2003tan \u03B8 = ' + fr('opposite', 'adjacent'))
  + '<ul><li><b>Hypotenuse:</b> the longest side, across from the right angle.</li>'
  + '<li><b>Opposite</b> and <b>adjacent</b> depend on which angle you use: the adjacent side touches the angle; the opposite side does not.</li>'
  + '<li>Finding a side: opposite = hyp \u00D7 sin \u03B8, adjacent = hyp \u00D7 cos \u03B8.</li>'
  + '<li>Finding an angle: \u03B8 = tan<sup>\u22121</sup>(opp/adj), sin<sup>\u22121</sup>(opp/hyp) or cos<sup>\u22121</sup>(adj/hyp).</li>'
  + '<li>The two acute angles add to 90\u00B0. Check sides with a\u00B2 + b\u00B2 = c\u00B2.</li></ul>'
  + '<p><b>Calculator in DEG mode!</b> sin 30 should give 0.5.</p>';
var ANG_RULE =
  '<ul><li><b>Straight line:</b> angles on one side add to 180\u00B0. <b>Triangle:</b> its three angles add to 180\u00B0. <b>Right angle</b> = 90\u00B0.</li>'
  + '<li><b>Parallel lines</b> cut by another line make equal corresponding (and alternate) angles.</li>'
  + '<li><b>Rotated pair:</b> if both sides of one angle are perpendicular to the two sides of another, the angles are equal (or add to 180\u00B0).</li>'
  + '<li><b>Circles:</b> the tangent is perpendicular to the radius at the point of contact.</li></ul>'
  + '<p><b>The \u03B8 \u2192 0 test.</b> Imagine \u03B8 shrinking to zero (use the slider). An angle that shrinks to 0 too equals <b>\u03B8</b>. An angle that grows toward 90\u00B0 equals <b>90\u00B0 \u2212 \u03B8</b>. Then check the other end, \u03B8 \u2192 90\u00B0.</p>';
var HT_RULE =
  '<p><b>Strategy for a height.</b></p><ol style="padding-left:1.3em">'
  + '<li>Find the fixed point the length is measured from (pivot, centre of a circle, end of a slope).</li>'
  + '<li>Draw a right triangle whose <b>hypotenuse is the length you know</b> (string, radius, distance along the slope) and with one side <b>vertical</b>.</li>'
  + '<li>Locate \u03B8. If \u03B8 is measured from the <b>vertical</b>, the vertical side is adjacent: hyp \u00D7 cos \u03B8. From the <b>horizontal</b>: hyp \u00D7 sin \u03B8.</li>'
  + '<li>A height <b>change</b> is a difference of two vertical distances, often (full length) \u2212 (vertical side).</li></ol>'
  + '<p>For an object\u2019s <b>centre</b> (a ball on a curved surface), the centre lies on the radial line: its distance from the centre of the curve is <i>R</i> + <i>r</i>.</p>'
  + '<p>A <b>movable pulley</b> hanging on two strands moves half as far as the rope pulled over the fixed pulley.</p>';

/* ---------------- numbers ---------------- */
var T1 = 47.0, T2 = 33.5, T3 = 58.0, T4 = 28.0, AT = 0.15;
function ang(prompt, ans, traps){ return num(prompt, ans, { unit:DEG, atol:AT, traps:(traps || []).map(function(t){ return { v:t[0], atol:AT, msg:t[1] }; }) }); }
function TH(t){ return 'This equals \u03B8 = ' + t + '\u00B0? Use the \u03B8 \u2192 0 test: as \u03B8 shrinks, does this angle shrink too, or grow toward 90\u00B0?'; }
function CO(t){ return 'That is 90\u00B0 \u2212 \u03B8. Use the \u03B8 \u2192 0 test: as \u03B8 shrinks, this angle shrinks too.'; }
function SUP(){ return 'That is 180\u00B0 minus the answer: you measured the angle on the other side of the line. Look at which two arrows the arc joins.'; }
var pA = 1.2 * Math.cos(35 * R), pH = 1.2 - pA, pH15 = 1.2 * (1 - Math.cos(15 * R));
var dY = 0.75 * Math.cos(30 * R), cRise = 1.5 * Math.cos(65 * R);

var TUT = {
  id:'tg1', grade:'sf', challenge:true, title:'Trig Tutorial: Right triangles, angles and heights',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'The right-triangle toolkit',
    subtitle:'Sine, cosine and tangent connect the angles of a right triangle to its sides. Every height in a physics problem comes from these three ratios.',
    instr:INSTR, ruleTitle:'SOH CAH TOA', rule:TRI_RULE,
    doneMsg:'You have the toolkit. Next: finding angles in the kind of diagrams you see in physics problems.',
    items:[
    { tab:'Name the sides', title:'Opposite, adjacent, hypotenuse',
      given:'<p>Right triangle <i>ABC</i>, right angle at <i>B</i>. Angle \u03B8 is at <i>A</i> and angle \u03C6 is at <i>C</i>.</p>',
      fig:function(){ return triFig(); },
      fields:[
        ch('The hypotenuse is side\u2026', [['a','a'],['b','b'],['c','c']], 'c', { fb:{ a:'The hypotenuse is across from the right angle (at <i>B</i>).', b:'The hypotenuse is across from the right angle (at <i>B</i>).' } }),
        ch('The side <b>opposite</b> \u03B8 is\u2026', [['a','a'],['b','b'],['c','c']], 'a', { fb:{ b:'Side <i>b</i> touches \u03B8: it is the adjacent side.', c:'The hypotenuse is never called opposite or adjacent.' } }),
        ch('The side <b>adjacent</b> to \u03B8 is\u2026', [['a','a'],['b','b'],['c','c']], 'b', { fb:{ a:'Side <i>a</i> does not touch \u03B8: it is the opposite side.', c:'The hypotenuse touches \u03B8 too, but it is not called adjacent.' } }),
        ch('The side <b>opposite</b> \u03C6 is\u2026', [['a','a'],['b','b'],['c','c']], 'b', { fb:{ a:'Side <i>a</i> touches \u03C6 (at <i>C</i>): for \u03C6 it is the <i>adjacent</i> side. Opposite and adjacent swap when you change angles.', c:'The hypotenuse is never opposite.' } }),
        ch('So sin \u03C6 equals\u2026', [['b','b/c, which is cos \u03B8'],['a','a/c, which is sin \u03B8'],['ba','b/a']], 'b', { fb:{ a:'For \u03C6, the opposite side is <i>b</i>.', ba:'Sine uses the hypotenuse: opposite/hypotenuse.' } }),
        num('\u03B8 and \u03C6 always add up to:', 90, { unit:DEG, atol:0.01, traps:[ { v:180, atol:0.01, msg:'All <i>three</i> angles add to 180\u00B0, and one of them is 90\u00B0.' } ] })
      ],
      hint:'Stand at the angle. The side you are touching (other than the hypotenuse) is adjacent; the side across the triangle is opposite.',
      wrap:'<p>Because \u03B8 + \u03C6 = 90\u00B0, the side opposite one angle is adjacent to the other: <b>sin \u03C6 = cos \u03B8</b>. That is why \u201Cfrom the vertical\u201D and \u201Cfrom the horizontal\u201D swap sine and cosine.</p>' },

    { tab:'Find sides', title:'Sides from the hypotenuse and an angle',
      given:'<p class="utm"><i>c</i> = 5.00 m,\u2003\u03B8 = 35.0\u00B0</p>',
      fig:function(){ return triFig({ c:'5.00 m', th:'35.0\u00B0', phi:false, a:'a = ?', b:'b = ?' }); },
      fields:[
        num('Side <i>a</i> (opposite \u03B8):', 5 * Math.sin(35 * R), { unit:M, traps:[
          { v:5 * Math.cos(35 * R), msg:'That is the adjacent side. Opposite uses sine: <i>a</i> = <i>c</i> sin \u03B8.' },
          { v:5 * Math.sin(35), msg:DEGMODE }, { v:-5 * Math.sin(35), msg:DEGMODE } ] }),
        num('Side <i>b</i> (adjacent to \u03B8):', 5 * Math.cos(35 * R), { unit:M, traps:[
          { v:5 * Math.sin(35 * R), msg:'That is the opposite side. Adjacent uses cosine: <i>b</i> = <i>c</i> cos \u03B8.' },
          { v:5 * Math.cos(35), msg:DEGMODE }, { v:-5 * Math.cos(35), msg:DEGMODE } ] }),
        num('Check: \u221A(<i>a</i>\u00B2 + <i>b</i>\u00B2) =', 5, { unit:M, traps:[ { v:5 * Math.sin(35 * R) + 5 * Math.cos(35 * R), msg:'Square each side, add, then take the square root. Do not add the sides.' } ] })
      ],
      hint:'opposite = hyp \u00D7 sin \u03B8, adjacent = hyp \u00D7 cos \u03B8.',
      wrap:'<p><i>a</i> = 5.00 sin 35.0\u00B0 = <b>2.87 m</b>, <i>b</i> = 5.00 cos 35.0\u00B0 = <b>4.10 m</b>, and \u221A(2.87\u00B2 + 4.10\u00B2) = 5.00 m. Each leg is shorter than the hypotenuse, always.</p>' },

    { tab:'Find angles', title:'Angles from two sides',
      given:'<p class="utm"><i>a</i> = 3.00 m (opposite \u03B8),\u2003<i>b</i> = 4.00 m (adjacent to \u03B8)</p>',
      fig:function(){ return triFig({ a:'3.00 m', b:'4.00 m', c:'c = ?', th:'\u03B8 = ?', phi:'\u03C6 = ?' }); },
      fields:[
        ch('Which ratio uses the two sides you know?', [['tan','tan \u03B8 = a/b'],['sin','sin \u03B8 = a/b'],['cos','cos \u03B8 = a/b']], 'tan', { fb:{ sin:'Sine needs the hypotenuse, which you do not have yet.', cos:'Cosine needs the hypotenuse, and uses the adjacent side on top.' } }),
        num('\u03B8 =', Math.atan(0.75) / R, { unit:DEG, atol:0.05, traps:[
          { v:Math.atan(0.75), tol:0.003, msg:'That is in radians. ' + DEGMODE },
          { v:Math.asin(0.75) / R, atol:0.05, msg:'sin<sup>\u22121</sup>(3/4) treats 4.00 m as the hypotenuse. Use tan<sup>\u22121</sup>(opposite/adjacent).' },
          { v:Math.atan(4 / 3) / R, atol:0.05, msg:'That is tan<sup>\u22121</sup>(4/3), the other angle. For \u03B8, opposite over adjacent is 3.00/4.00.' },
          { v:Math.tan(0.75 * R), tol:0.01, msg:'Use the <b>inverse</b> tangent (tan<sup>\u22121</sup>, often SHIFT + tan), not tan.' } ] }),
        num('\u03C6 =', 90 - Math.atan(0.75) / R, { unit:DEG, atol:0.05 }),
        num('Hypotenuse <i>c</i>:', 5, { unit:M, traps:[ { v:7, msg:'Square, add, then square root: \u221A(3\u00B2 + 4\u00B2).' } ] })
      ],
      hint:['Which side is the hypotenuse? It is across from the right angle, and it is not one of the two you were given.', '\u03B8 = tan<sup>\u22121</sup>(3.00/4.00), then \u03C6 = 90\u00B0 \u2212 \u03B8.'],
      wrap:'<p><b>\u03B8 = 36.9\u00B0</b>, \u03C6 = 53.1\u00B0, <i>c</i> = 5.00 m. If your calculator gave 0.644, it was in radian mode.</p>' },

    { tab:'Ramp height', title:'Finding a height: a ramp',
      given:'<p>A ramp is 4.50 m long (measured along its surface) and rises at 22.0\u00B0 above the horizontal.</p>',
      fig:function(){ return rampFig(); },
      fields:[
        num('Height <i>h</i> of the top of the ramp:', 4.5 * Math.sin(22 * R), { unit:M, traps:[
          { v:4.5 * Math.cos(22 * R), msg:'That is the horizontal distance. The height is opposite the 22.0\u00B0 angle: <i>d</i> sin 22.0\u00B0.' },
          { v:4.5 * Math.tan(22 * R), msg:'tan uses the horizontal side, but 4.50 m is the slope (the hypotenuse). Use sine.' },
          { v:Math.abs(4.5 * Math.sin(22)), msg:DEGMODE } ] }),
        num('Horizontal distance covered by the ramp:', 4.5 * Math.cos(22 * R), { unit:M, traps:[ { v:4.5 * Math.sin(22 * R), msg:'That is the height. The horizontal side is adjacent to 22.0\u00B0.' } ] }),
        ch('At the top, the ramp makes 68.0\u00B0 with the vertical. Using that angle, <i>h</i> =', [['cos','d cos 68.0\u00B0'],['sin','d sin 68.0\u00B0'],['tan','d tan 68.0\u00B0']], 'cos',
          { fb:{ sin:'From the vertical, the vertical side <i>touches</i> the angle: it is adjacent, so use cosine. (d sin 68.0\u00B0 = 4.17 m is the horizontal distance.)', tan:'The slope is the hypotenuse, so use sine or cosine.' } })
      ],
      hint:'The 4.50 m is the hypotenuse. The height is the side across from the 22.0\u00B0 angle.',
      wrap:'<p><b><i>h</i> = 4.50 sin 22.0\u00B0 = 1.69 m</b> = 4.50 cos 68.0\u00B0. <b>Angle from the horizontal \u2192 sin; angle from the vertical \u2192 cos.</b> Remember this for the cart in Stage 3.</p>' },

    { tab:'Tree height', title:'Finding a height: angle of elevation',
      given:'<p>You stand 15.0 m from a tree. Looking at the top of the tree, your line of sight is 32.0\u00B0 above the horizontal. Your eyes are 1.60 m above the ground.</p>',
      fig:function(){ return treeFig(); },
      fields:[
        ch('In the triangle with the 32.0\u00B0 angle at your eye, the 15.0 m is the\u2026', [['adj','adjacent side'],['opp','opposite side'],['hyp','hypotenuse']], 'adj',
          { fb:{ opp:'15.0 m is horizontal and touches the 32.0\u00B0 angle: it is adjacent.', hyp:'The hypotenuse is the line of sight, which you do not know.' } }),
        num('Height of the treetop above your eyes:', 15 * Math.tan(32 * R), { unit:M, traps:[
          { v:15 * Math.sin(32 * R), msg:'15.0 m is not the hypotenuse. With adjacent known and opposite wanted, use tan.' },
          { v:15 / Math.tan(32 * R), msg:'Multiply, do not divide: opposite = adjacent \u00D7 tan \u03B8.' } ] }),
        num('Height of the tree, <i>H</i>:', 15 * Math.tan(32 * R) + 1.6, { unit:M, traps:[ { v:15 * Math.tan(32 * R), msg:'The triangle starts at your eyes, 1.60 m above the ground. Add it.' } ] })
      ],
      hint:'opposite = adjacent \u00D7 tan \u03B8, then add your eye height.',
      wrap:'<p>15.0 tan 32.0\u00B0 = 9.37 m, so <b><i>H</i> = 9.37 + 1.60 = 11.0 m</b>. The triangle does not always start at the ground: check where its corners are.</p>' }
    ] },

  /* ================================ STAGE 2 ================================ */
  { name:'Finding angles in diagrams',
    subtitle:'Tilted axes, gravity arrows, tangents and radii: every angle in these diagrams equals \u03B8, 90\u00B0 \u2212 \u03B8, or 180\u00B0 minus one of those. Use the slider to see which.',
    instr:AINSTR, ruleTitle:'Rules for angles', rule:ANG_RULE,
    doneMsg:'You can find the angles in any of these diagrams. Last stage: heights in real physics problems.',
    items:[
    (function(){ var e = explore(fig1, T1, 30, 65, 'a'); return { tab:'Incline axes', title:'Axes tilted with an incline',
      given:'<p class="utm">\u03B8 = ' + T1.toFixed(1) + '\u00B0</p>' + key([
        '<b>\u03B3</b>: between the horizontal (to the right) and the <i>x</i> axis',
        '<b>\u03B2</b>: between the incline (down-slope) and the gravity arrow',
        '<b>\u03B1</b>: between the gravity arrow and the \u2212<i>y</i> direction']),
      fig:e.fig, figInit:e.figInit,
      fields:[
        ang('\u03B3 =', T1, [[90 - T1, CO()], [180 - T1, SUP()]]),
        ang('\u03B2 =', 90 - T1, [[T1, TH(T1)], [90 + T1, SUP()]]),
        ang('\u03B1 =', T1, [[90 - T1, CO()], [180 - T1, SUP()]])
      ],
      hint:['The two horizontal lines are parallel, and the incline crosses both: that gives \u03B3.', 'Drag \u03B8 toward 30\u00B0: \u03B2 grows while \u03B1 shrinks.'],
      wrap:'<p>\u03B3 = \u03B8 = 47.0\u00B0 (parallel lines), \u03B2 = 90\u00B0 \u2212 \u03B8 = 43.0\u00B0, and <b>\u03B1 = \u03B8 = 47.0\u00B0</b>: the angle between gravity and \u2212<i>y</i> is the incline angle. That is why the normal force on an incline is <i>mg</i> cos \u03B8.</p>' }; })(),

    (function(){ var e = explore(fig2, T2, 20, 60, 'b'); return { tab:'Tilted axes', title:'Tilted axes and the vertical/horizontal',
      given:'<p class="utm">\u03B8 = ' + T2.toFixed(1) + '\u00B0</p>' + key([
        '<b>\u03B2</b>: between up and the <i>y</i> axis',
        '<b>\u03B4</b>: between the <i>y</i> axis and left',
        '<b>\u03B3</b>: between the \u2212<i>x</i> direction and down',
        '<b>\u03B1</b>: between down and the \u2212<i>y</i> direction']),
      fig:e.fig, figInit:e.figInit,
      fields:[
        ang('\u03B1 =', T2, [[90 - T2, CO()], [180 - T2, SUP()]]),
        ang('\u03B2 =', T2, [[90 - T2, CO()], [180 - T2, SUP()]]),
        ang('\u03B4 =', 90 - T2, [[T2, TH(T2)], [90 + T2, SUP()]]),
        ang('\u03B3 =', 90 - T2, [[T2, TH(T2)], [90 + T2, SUP()]])
      ],
      hint:['Rotating both the vertical and the horizontal by \u03B8 gives the tilted axes. How far is <i>y</i> from \u201Cup\u201D?', '\u03B2 + \u03B4 = 90\u00B0 (up to left is a right angle).'],
      wrap:'<p>The <i>y</i> axis is \u201Cup\u201D rotated by \u03B8, so <b>\u03B2 = \u03B1 = \u03B8 = 33.5\u00B0</b> and <b>\u03B4 = \u03B3 = 90\u00B0 \u2212 \u03B8 = 56.5\u00B0</b>.</p>' }; })(),

    (function(){ var e = explore(fig3, T3, 25, 75, 'c'); return { tab:'Dome', title:'On a dome: radius and tangent',
      given:'<p class="utm">\u03B8 = ' + T3.toFixed(1) + '\u00B0 (radius above the floor)</p>' + key([
        '<b>\u03B3</b>: between the <i>x</i> axis (outward radius) and up',
        '<b>\u03B2</b>: between the inward radius and down',
        '<b>\u03B1</b>: between down and the \u2212<i>y</i> direction (along the surface, down-slope)',
        '<b>\u03C6</b>: between the surface (down-slope) and the horizontal: the slope of the dome there']),
      fig:e.fig, figInit:e.figInit,
      fields:[
        ang('\u03B3 =', 90 - T3, [[T3, TH(T3)], [90 + T3, SUP()]]),
        ang('\u03B2 =', 90 - T3, [[T3, TH(T3)], [90 + T3, SUP()]]),
        ang('\u03B1 =', T3, [[90 - T3, CO()], [180 - T3, SUP()]]),
        ang('\u03C6 =', 90 - T3, [[T3, 'At the very top of the dome (\u03B8 = 90\u00B0) the surface is flat, so \u03C6 must be 0 there. Try the \u03B8 \u2192 90\u00B0 test.'], [90 + T3, SUP()]])
      ],
      hint:['The tangent (<i>y</i> axis) is perpendicular to the radius (<i>x</i> axis).', 'Use the slider: at \u03B8 = 90\u00B0 (top of the dome) the surface is horizontal, so \u03C6 \u2192 0.'],
      wrap:'<p>\u03B3 = \u03B2 = \u03C6 = 90\u00B0 \u2212 \u03B8 = 32.0\u00B0, \u03B1 = \u03B8 = 58.0\u00B0. Near the top (large \u03B8) the slope \u03C6 is gentle; near the floor it is steep. In the next stage the ball\u2019s angle is measured from the <b>vertical</b>, and then the slope equals that angle.</p>' }; })(),

    (function(){ var e = explore(fig4, T4, 15, 70, 'd'); return { tab:'Curved track', title:'On a curved track: centre above',
      given:'<p class="utm">\u03B8 = ' + T4.toFixed(1) + '\u00B0 (radius below the horizontal at <i>O</i>)</p>' + key([
        '<b>\u03B1</b>: between down (gravity) and the outward radial line',
        '<b>\u03B2</b>: between the horizontal (to the right) and the outward radial line',
        '<b>\u03C6</b>: between the horizontal and the tangent (up-slope): the slope of the track there']),
      fig:e.fig, figInit:e.figInit,
      fields:[
        ang('\u03B1 =', 90 - T4, [[T4, TH(T4)], [90 + T4, SUP()]]),
        ang('\u03B2 =', T4, [[90 - T4, CO()], [180 - T4, SUP()]]),
        ang('\u03C6 =', 90 - T4, [[T4, TH(T4)], [90 + T4, SUP()]])
      ],
      hint:['The radial line through <i>O</i> crosses two parallel horizontal lines (at <i>O</i> and at the point).', 'The tangent is perpendicular to the radius, so \u03B2 + \u03C6 = 90\u00B0.'],
      wrap:'<p>\u03B2 = \u03B8 = 28.0\u00B0 (alternate angles), \u03B1 = \u03C6 = 90\u00B0 \u2212 \u03B8 = 62.0\u00B0. The steeper the track, the larger \u03C6.</p>' }; })()
    ] },

  /* ================================ STAGE 3 ================================ */
  { name:'Heights in physics problems',
    subtitle:'Energy problems need height changes. Find the right triangle, decide where \u03B8 is, and subtract vertical distances.',
    instr:INSTR, ruleTitle:'Finding heights', rule:HT_RULE,
    doneMsg:'',
    items:[
    { tab:'Pendulum', title:'How high is the pendulum bob?',
      given:'<p>A pendulum has length <span class="utm"><i>L</i> = 1.20 m</span> from the pivot to the centre of the bob. It is pulled to <span class="utm">\u03B8 = 35.0\u00B0</span> from the vertical.</p>',
      fig:function(){ return pendFig(); },
      fields:[
        ch('In the shaded right triangle, the hypotenuse is\u2026', [['L','the rod, L'],['a','the vertical side, a'],['hz','the horizontal dashed line']], 'L', { fb:{ a:'The hypotenuse is across from the right angle: that is the rod.', hz:'The hypotenuse is across from the right angle: that is the rod.' } }),
        num('Vertical distance <i>a</i> from the pivot down to the level of the bob:', pA, { unit:M, traps:[
          { v:1.2 * Math.sin(35 * R), msg:'\u03B8 is measured from the vertical, so the vertical side is <b>adjacent</b>: <i>a</i> = <i>L</i> cos \u03B8. (<i>L</i> sin \u03B8 is the sideways distance.)' },
          { v:Math.abs(1.2 * Math.cos(35)), msg:DEGMODE } ] }),
        num('Height <i>h</i> of the bob above its lowest position:', pH, { unit:M, traps:[
          { v:pA, msg:'That is the distance from the pivot. At the lowest position the bob is a full <i>L</i> below the pivot: <i>h</i> = <i>L</i> \u2212 <i>a</i>.' },
          { v:1.2 - 1.2 * Math.sin(35 * R), msg:'<i>h</i> = <i>L</i> \u2212 <i>L</i> cos \u03B8 (cos, because \u03B8 is from the vertical).' },
          { v:1.2 * Math.sin(35 * R), msg:'That is the sideways distance, not a height.' } ] }),
        num('The bob swings through the bottom and up to 15.0\u00B0 on the other side. Its height there, above the lowest position:', pH15, { unit:M }),
        num('So between 35.0\u00B0 and 15.0\u00B0 the bob drops:', pH - pH15, { unit:M, traps:[
          { v:1.2 * (1 - Math.cos(20 * R)), msg:'Heights are not proportional to angle differences. Subtract the two heights: <i>L</i>(cos 15.0\u00B0 \u2212 cos 35.0\u00B0).' },
          { v:pH, msg:'That is the drop to the bottom. It rises again to 15.0\u00B0: subtract that height.' } ] })
      ],
      hint:['Start at the pivot. The bob is <i>L</i> cos \u03B8 below it; the lowest position is <i>L</i> below it.', '<i>h</i> = <i>L</i>(1 \u2212 cos \u03B8). The side (left or right) does not matter.'],
      wrap:'<p><i>a</i> = 1.20 cos 35.0\u00B0 = 0.983 m, so <b><i>h</i> = <i>L</i>(1 \u2212 cos \u03B8) = 0.217 m</b>. At 15.0\u00B0, <i>h</i> = 0.041 m, so the drop is 0.176 m. This is the \u0394<i>y</i> in <i>mg</i>\u0394<i>y</i>.</p>' },

    { tab:'Ball on a dome', title:'Where is the centre of the ball?',
      given:'<p>A ball of radius <span class="utm"><i>r</i> = 0.150 m</span> rolls on a dome of radius <span class="utm"><i>R</i> = 0.600 m</span> (to its outer surface). The dome\u2019s centre is on the ground. It starts at the top, then reaches the position where the line from the dome\u2019s centre to the ball\u2019s centre makes <span class="utm">\u03B8 = 30.0\u00B0</span> with the vertical.</p>',
      fig:function(){ return domeFig(); },
      fields:[
        num('Height of the ball\u2019s centre above the ground when it is at the top:', 0.75, { unit:M, traps:[ { v:0.6, msg:'That is the top of the dome. The ball\u2019s centre is another <i>r</i> higher.' }, { v:0.9, msg:'Add <i>r</i>, not the diameter.' } ] }),
        ch('At 30.0\u00B0, the distance from the dome\u2019s centre to the ball\u2019s centre is\u2026', [['Rr','R + r: the contact point and both centres lie on one radial line'],['R','R'],['Rrv','R, plus r straight up']], 'Rr',
          { fb:{ R:'<i>R</i> reaches only the contact point. The ball\u2019s centre is <i>r</i> further out <i>along the same line</i>.', Rrv:'The ball\u2019s radius at the contact point is perpendicular to the surface, so it points along the radial line, not straight up.' } }),
        num('Height <i>y</i> of the ball\u2019s centre at 30.0\u00B0:', dY, { unit:M, tol:0.005, traps:[
          { v:0.6 * Math.cos(30 * R) + 0.15, msg:'You added <i>r</i> straight up. The radius <i>r</i> lies along the tilted radial line: <i>y</i> = (<i>R</i> + <i>r</i>) cos \u03B8.' },
          { v:0.6 * Math.cos(30 * R), msg:'That is the contact point. The ball\u2019s centre is at distance <i>R</i> + <i>r</i>.' },
          { v:0.75 * Math.sin(30 * R), msg:'\u03B8 is measured from the vertical, so the vertical side uses cos \u03B8.' } ] }),
        num('Drop of the ball\u2019s centre between the two positions:', 0.75 - dY, { unit:M, traps:[ { v:0.6 * (1 - Math.cos(30 * R)), msg:'Use <i>R</i> + <i>r</i> = 0.750 m, the distance to the ball\u2019s centre.' } ] }),
        num('Horizontal distance of the ball\u2019s centre from the dome\u2019s axis:', 0.75 * Math.sin(30 * R), { unit:M })
      ],
      hint:['Draw the line from the dome\u2019s centre through the contact point and on to the ball\u2019s centre. Its length is <i>R</i> + <i>r</i>.', 'That line is the hypotenuse, and \u03B8 is from the vertical: <i>y</i> = (<i>R</i> + <i>r</i>) cos \u03B8.'],
      wrap:'<p>Top: 0.750 m. At 30.0\u00B0: <b><i>y</i> = 0.750 cos 30.0\u00B0 = 0.650 m</b>, so the centre has dropped <b>0.100 m</b> = (<i>R</i> + <i>r</i>)(1 \u2212 cos \u03B8). Same pattern as the pendulum, with <i>R</i> + <i>r</i> playing the role of <i>L</i>.</p>' },

    { tab:'Cart + pulley', title:'The cart, the pulley and the weight',
      given:'<p>The slope meets the vertical wall at <span class="utm">\u03B8 = 65.0\u00B0</span> (angle between the slope and the wall). The weight <i>W</i> descends and pulls the cart <span class="utm"><i>d</i> = 1.50 m</span> up the slope. The rope from the cart runs parallel to the slope over the fixed pulley, down around the movable pulley that holds <i>W</i>, and up to the ceiling.</p>',
      fig:function(){ return cartFig(); },
      fields:[
        num('Angle of the slope above the horizontal:', 25, { unit:DEG, atol:0.05, traps:[ { v:65, atol:0.05, msg:'65.0\u00B0 is measured from the <b>vertical</b> wall. The slope\u2019s angle with the horizontal is 90\u00B0 \u2212 65.0\u00B0.' } ] }),
        num('Height gained by the cart:', cRise, { unit:M, traps:[
          { v:1.5 * Math.sin(65 * R), msg:'\u03B8 = 65.0\u00B0 is from the vertical, so the vertical side is adjacent to it: <i>d</i> cos 65.0\u00B0 (= <i>d</i> sin 25.0\u00B0).' },
          { v:1.5, msg:'1.50 m is along the slope. The height is only the vertical part.' } ] }),
        num('Length of rope that passes over the fixed pulley:', 1.5, { unit:M, traps:[ { v:cRise, msg:'The rope is parallel to the slope, so all 1.50 m of the cart\u2019s motion is taken up by the rope.' } ] }),
        ch('The movable pulley hangs on two strands. The 1.50 m of rope is\u2026', [['split','shared between the two strands: each gets 0.75 m longer'],['one','all added to one strand: it gets 1.50 m longer'],['none','not added to the strands']], 'split',
          { fb:{ one:'If only one strand got longer, the pulley would tilt. Both strands lengthen equally as the pulley moves down.', none:'The rope that comes over the fixed pulley has to go somewhere: into the strands holding the movable pulley.' } }),
        num('Drop of the movable pulley:', 0.75, { unit:M, traps:[ { v:1.5, msg:'The pulley hangs on two strands; 1.50 m of extra rope lowers it by only half that.' } ] }),
        num('Drop of the weight <i>W</i>:', 0.75, { unit:M, traps:[ { v:1.5, msg:'<i>W</i> is attached to the pulley and moves with it.' } ] }),
        ch('So the speed of <i>W</i> compared with the speed of the cart is\u2026', [['half','half'],['same','the same'],['double','double']], 'half',
          { fb:{ same:'In the same time, <i>W</i> moves half as far as the cart.', double:'<i>W</i> moves half as far as the cart in the same time.' } })
      ],
      hint:['Angle from the vertical \u2192 cos. Rise of the cart = <i>d</i> cos \u03B8.', 'Two strands share the extra rope: each lengthens by <i>d</i>/2, so the pulley and <i>W</i> drop <i>d</i>/2.'],
      wrap:'<p>The cart rises <b><i>d</i> cos 65.0\u00B0 = 0.634 m</b>; the pulley and <i>W</i> drop <b><i>d</i>/2 = 0.750 m</b>; <i>v</i><sub>W</sub> = <i>v</i><sub>C</sub>/2. In the energy equation: \u0394<i>U</i> = <i>m</i><sub>C</sub><i>g</i>(+0.634 m) + (<i>m</i><sub>W</sub> + <i>m</i><sub>pulley</sub>)<i>g</i>(\u22120.750 m).</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
