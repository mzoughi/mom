/* =====================================================================
   MOMENTUM TUTORIAL — LINEAR AND ANGULAR MOMENTUM  (mom-tut.js)
   Load after unc-tut-core.js and en-tut-figs.js (it uses the SVG
   primitives of window.ETFig). wv-tut-figs.js is NOT needed.
   Stage 1: what is the system? impulse and the change in momentum
   Stage 2: collisions, explosions and rockets
   Stage 3: angular momentum
   Stage 4: linear and angular together (off-centre hits, pivots)
   Uses g = 9.80 m/s^2 where needed.
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, E = window.ETFig; if (!U || !E) return;
var thisq = window.utThisq, fr = U.fr, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function fig(item, html){ item.fig = function(){ return html; }; return item; }
var SQ = '<sup>2</sup>', P = 'kg\u00B7m/s', L_ = 'kg\u00B7m<sup>2</sup>/s', I_ = 'kg\u00B7m<sup>2</sup>', MS = 'm/s', RS = 'rad/s', NS = 'N\u00B7s', N = 'N', J = 'J';
var INSTR = 'Work through the boxes in order. Use the sign convention given (usually + to the right, or counterclockwise for rotation): a velocity or momentum in the other direction is <b>negative</b>. Give at least three significant figures.';

/* ---------------- figure helpers ---------------- */
function n1(v){ return (Math.round(v * 10) / 10).toString(); }
function sysBox(x, y, w, h, lab){
  return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" style="fill:var(--ut-good);fill-opacity:.06;stroke:var(--ut-good);stroke-width:1.6;stroke-dasharray:7 4"/>'
    + E.tx(x + 6, y + 13, lab || 'system', { small:true, fill:'--ut-good' });
}
function axisNote(x, y, s){ return E.ar(x, y, x + 34, y, '--ut-muted', 1) + E.tx(x + 38, y + 4, s || '+', { small:true }); }
function cap(s){ return '<p class="utfigcap">' + s + '</p>'; }

var F = {};
F.skaters = function(){
  var o = '', gy = 120;
  o += '<rect x="8" y="' + gy + '" width="324" height="6" style="fill:var(--ut-info);fill-opacity:.35"/>';
  o += sysBox(70, 24, 200, 92, 'system: A + B');
  o += E.box(110, 58, 40, 58, 'A'); o += E.box(196, 70, 32, 46, 'B');
  o += E.ar(150, 84, 196, 84, '--ut-bad', 1.6); o += E.ar(196, 96, 150, 96, '--ut-bad', 1.6);
  o += E.tx(173, 78, 'push', { small:true, anchor:'middle' });
  o += E.ar(108, 48, 64, 48, '--ut-info', 2); o += E.tx(62, 66, '1.50 m/s', { small:true, anchor:'end' });
  o += E.ar(230, 60, 276, 60, '--ut-info', 2); o += E.tx(280, 56, '?', { it:true });
  o += axisNote(280, 140);
  return E.svg(340, 150, 'Two skaters A and B on frictionless ice push on each other. A dashed box around both marks the system. The push forces are internal. A moves left at 1.50 m/s; B moves right at an unknown speed.', o)
    + cap('The dashed box is the <b>system</b>. Forces between objects inside it (the push) are internal.');
};
F.wall = function(){
  var o = '';
  o += '<rect class="utsvwood" x="290" y="14" width="18" height="120"/>';
  o += sysBox(168, 40, 96, 70, 'system: ball');
  o += E.ball(240, 60, 10); o += E.ar(180, 60, 226, 60, '--ut-info', 2); o += E.tx(160, 56, 'before: 20.0 m/s', { small:true, anchor:'end' });
  o += E.ball(240, 92, 10, { ghost:true }); o += E.ar(226, 92, 184, 92, '--ut-info', 2); o += E.tx(160, 96, 'after: 15.0 m/s', { small:true, anchor:'end' });
  o += E.ar(288, 76, 262, 76, '--ut-bad', 2.2); o += E.tx(286, 128, 'wall: external', { small:true, anchor:'end' });
  o += axisNote(30, 136);
  return E.svg(340, 146, 'A ball moving right at 20.0 m/s hits a wall and bounces back left at 15.0 m/s. The system is the ball alone; the wall pushes on it from outside.', o);
};
F.ftGraph = function(){
  var o = '', x0 = 50, y0 = 130, sx = 12000, sy = 0.085;
  o += E.ar(x0 - 4, y0, 320, y0, '--ut-muted', 1); o += E.tx(318, y0 + 16, 't', { it:true, anchor:'end' });
  o += E.ar(x0, y0 + 4, x0, 10, '--ut-muted', 1); o += E.tx(x0 + 6, 16, 'F (N)', { it:true });
  var a = x0, b = x0 + 0.01 * sx, c = x0 + 0.02 * sx, top = y0 - 1200 * sy;
  o += '<polygon points="' + a + ',' + y0 + ' ' + n1(b) + ',' + n1(top) + ' ' + n1(c) + ',' + y0 + '" style="fill:var(--ut-accent);fill-opacity:.3;stroke:var(--ut-accent);stroke-width:2"/>';
  o += E.ln(x0 - 4, top, b, top, 'utsvm'); o += E.tx(x0 - 6, top + 4, '1200', { small:true, anchor:'end' });
  o += E.tx(b, y0 + 14, '10.0 ms', { small:true, anchor:'middle' }); o += E.tx(c, y0 + 14, '20.0 ms', { small:true, anchor:'middle' });
  o += E.tx(b, y0 - 30, 'area = impulse', { small:true, anchor:'middle' });
  return E.svg(340, 150, 'Force versus time during a kick: a triangle rising from zero to 1200 newtons at 10.0 ms and back to zero at 20.0 ms. The area under the graph is the impulse.', o);
};
F.airbag = function(){
  var o = '', x0 = 40, y0 = 130;
  o += E.ar(x0 - 4, y0, 324, y0, '--ut-muted', 1); o += E.tx(322, y0 + 16, 't', { it:true, anchor:'end' });
  o += E.ar(x0, y0 + 4, x0, 8, '--ut-muted', 1); o += E.tx(x0 + 6, 14, 'F', { it:true });
  o += '<rect x="' + (x0 + 2) + '" y="18" width="10" height="' + (y0 - 18) + '" style="fill:var(--ut-bad);fill-opacity:.45;stroke:var(--ut-bad)"/>';
  o += E.tx(x0 + 18, 30, 'dashboard: short time, huge force', { small:true });
  o += '<rect x="' + (x0 + 2) + '" y="' + (y0 - 22) + '" width="250" height="22" style="fill:var(--ut-good);fill-opacity:.3;stroke:var(--ut-good)"/>';
  o += E.tx(x0 + 130, y0 - 28, 'air bag: long time, small force', { small:true, anchor:'middle' });
  return E.svg(340, 142, 'Two force versus time graphs with the same area: a tall narrow one for hitting the dashboard and a low wide one for the air bag. Not to scale.', o)
    + cap('Same area (same impulse), very different peak force. Not to scale.');
};
F.crash = function(){
  var o = '';
  o += E.ground(8, 70, 324, 5); o += E.ground(8, 140, 324, 5);
  o += E.tx(10, 14, 'before', { small:true, bold:true }); o += E.tx(10, 86, 'after (locked together)', { small:true, bold:true });
  o += sysBox(30, 18, 290, 50, 'system: car + truck');
  o += E.box(60, 40, 50, 30, 'car'); o += E.ar(112, 34, 150, 34, '--ut-info', 2); o += E.tx(154, 38, '20.0 m/s', { small:true });
  o += E.box(210, 34, 70, 36, 'truck'); o += E.ar(282, 30, 306, 30, '--ut-info', 2); o += E.tx(300, 86, 'truck: 10.0 m/s', { small:true, anchor:'end' });
  o += E.box(130, 110, 50, 30, 'car'); o += E.box(180, 104, 70, 36, 'truck');
  o += E.ar(252, 98, 300, 98, '--ut-info', 2); o += E.tx(304, 102, 'v = ?', { small:true });
  return E.svg(340, 150, 'Before: a car moving right at 20.0 m/s approaches a truck moving right at 10.0 m/s. After: they are locked together and move right at an unknown speed.', o);
};
F.firework = function(){
  var o = '';
  o += E.tx(10, 16, 'just before', { small:true, bold:true }); o += E.tx(180, 16, 'just after', { small:true, bold:true });
  o += E.ball(70, 70, 12); o += E.ar(84, 70, 130, 70, '--ut-info', 2); o += E.tx(92, 62, '12.0 m/s', { small:true });
  o += E.tx(70, 100, '2.00 kg', { small:true, anchor:'middle' });
  o += E.ln(160, 20, 160, 140, 'utsvm');
  o += E.ball(210, 70, 8); o += E.tx(210, 96, 'v = 0', { small:true, anchor:'middle' }); o += E.tx(210, 108, '(then falls)', { small:true, anchor:'middle' });
  o += E.ball(256, 70, 8); o += E.ar(266, 70, 316, 70, '--ut-info', 2); o += E.tx(290, 62, '?', { it:true });
  for (var k = 0; k < 8; k++){ var a = k * Math.PI / 4; o += E.ln(233 + 10 * Math.cos(a), 46 + 10 * Math.sin(a), 233 + 16 * Math.cos(a), 46 + 16 * Math.sin(a), '', ' style="stroke:var(--ut-accent);stroke-width:1.5"'); }
  return E.svg(340, 146, 'Just before: a 2.00 kg firework shell moves right at 12.0 m/s at the top of its flight. Just after the explosion: one 1.00 kg piece is momentarily at rest, the other moves right at an unknown speed.', o);
};
F.rocket = function(){
  var o = '', y = 74;
  o += sysBox(30, 22, 290, 114, 'system: rocket + ejected gas');
  o += '<path d="M150 ' + (y - 18) + ' h110 l34 18 l-34 18 h-110 z" class="utsvobj"/>';
  o += '<path d="M150 ' + (y - 18) + ' l-14 -12 v60 l14 -12" class="utsvobj"/>';
  for (var k = 0; k < 7; k++) o += '<circle cx="' + (60 + k * 10) + '" cy="' + (y + ((k % 3) - 1) * 8) + '" r="3" style="fill:var(--ut-accent)"/>';
  o += E.ar(130, y + 34, 56, y + 34, '--ut-accent', 2); o += E.tx(60, y + 52, 'gas: u = 2500 m/s', { small:true });
  o += E.ar(260, y + 34, 316, y + 34, '--ut-bad', 2.2); o += E.tx(292, y + 48, 'thrust', { small:true, anchor:'middle' });
  return E.svg(340, 144, 'A rocket in deep space pushes exhaust gas backward at 2500 m/s relative to the rocket; the gas pushes the rocket forward. The dashed box around both marks the system.', o);
};
F.spinner = function(){
  var o = '';
  function body(cx, arms){
    var s = '<circle cx="' + cx + '" cy="74" r="16" class="utsvobj"/>';
    s += E.ln(cx - arms, 74, cx + arms, 74, '', ' style="stroke:var(--ut-text);stroke-width:4;stroke-linecap:round"');
    s += '<circle cx="' + (cx - arms) + '" cy="74" r="5" style="fill:var(--ut-text)"/><circle cx="' + (cx + arms) + '" cy="74" r="5" style="fill:var(--ut-text)"/>';
    return s;
  }
  o += body(80, 58); o += E.rot(80, 74, 66, -2.4, -0.8, '--ut-accent');
  o += E.tx(80, 150, 'arms out: I = 2.40', { small:true, anchor:'middle' }); o += E.tx(80, 162, '\u03C9 = 6.00 rad/s', { small:true, anchor:'middle' });
  o += body(250, 22); o += E.rot(250, 74, 34, -2.4, -0.8, '--ut-accent'); o += E.rot(250, 74, 42, 0.7, 2.3, '--ut-accent');
  o += E.tx(250, 150, 'arms in: I = 0.800', { small:true, anchor:'middle' }); o += E.tx(250, 162, '\u03C9 = ?', { small:true, anchor:'middle' });
  return E.svg(340, 170, 'Top view of a spinning skater: on the left with arms out, moment of inertia 2.40, spinning at 6.00 radians per second; on the right with arms pulled in, moment of inertia 0.800, spinning faster.', o);
};
F.passing = function(){
  var o = '', px = 90, py = 130, ly = 60;
  o += '<circle cx="' + px + '" cy="' + py + '" r="4" style="fill:var(--ut-text)"/>'; o += E.tx(px - 8, py + 4, 'P', { it:true, anchor:'end' });
  o += E.ln(10, ly, 330, ly, 'utsvm');
  o += '<circle cx="230" cy="' + ly + '" r="9" class="utsvobj"/>'; o += E.ar(240, ly, 290, ly, '--ut-info', 2); o += E.tx(292, ly - 8, '5.00 m/s', { small:true });
  o += E.dim(px, py, px, ly, '', 0, 0); o += E.tx(px + 6, (py + ly) / 2 + 4, 'd = 0.600 m', { small:true });
  o += E.ln(px, py, 230, ly, '', ' style="stroke:var(--ut-accent);stroke-width:1.2;stroke-dasharray:4 3"'); o += E.tx(170, 104, 'r', { it:true });
  o += E.tx(200, 150, 'straight line, constant speed', { small:true });
  return E.svg(340, 160, 'A puck moves right along a straight line at 5.00 m/s. Point P is 0.600 m from the line, measured perpendicular to it. A dashed line r joins P to the puck.', o);
};
F.merry = function(){
  var o = '', cx = 130, cy = 88, R = 64;
  o += sysBox(30, 12, 290, 156, 'system: merry-go-round + child');
  o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="utsvmetal" style="fill-opacity:.5"/>';
  o += '<circle cx="' + cx + '" cy="' + cy + '" r="4" style="fill:var(--ut-text)"/>'; o += E.tx(cx - 6, cy + 16, 'axle', { small:true, anchor:'middle' });
  o += E.ln(cx, cy, cx + R, cy); o += E.tx(cx + 30, cy - 4, 'R', { it:true });
  o += '<circle cx="' + (cx + R + 14) + '" cy="' + (cy + 20) + '" r="7" class="utsvobj"/>';
  o += E.ar(cx + R + 14, cy + 30, cx + R + 14, cy - 30, '--ut-info', 2); o += E.tx(cx + R + 22, cy - 26, '4.00 m/s', { small:true });
  o += E.tx(cx + R + 26, cy + 24, 'child', { small:true });
  return E.svg(340, 176, 'Top view: a merry-go-round of radius R at rest on its axle. A child runs along a line tangent to the rim at 4.00 m/s and jumps on at the rim.', o);
};
F.brake = function(){
  var o = '', cx = 120, cy = 80, R = 56;
  o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="utsvmetal"/>'; o += '<circle cx="' + cx + '" cy="' + cy + '" r="4" style="fill:var(--ut-text)"/>';
  o += E.rot(cx, cy, R + 12, -1.0, -2.6, '--ut-accent'); o += E.tx(cx - 10, cy - R - 16, '\u03C9 = 40.0 rad/s, counterclockwise', { small:true });
  o += '<rect x="' + (cx + R) + '" y="' + (cy - 14) + '" width="14" height="28" style="fill:var(--ut-bad);fill-opacity:.7"/>'; o += E.tx(cx + R + 18, cy + 4, 'brake pad', { small:true });
  o += E.ar(cx + R - 2, cy + 16, cx + R - 2, cy + 50, '--ut-bad', 2); o += E.tx(cx + R + 4, cy + 54, 'friction (opposes the rim\u2019s motion)', { small:true });
  o += E.ln(cx, cy, cx - R * 0.7, cy + R * 0.7); o += E.tx(10, 154, 'R = 0.300 m', { small:true });
  return E.svg(340, 160, 'A flywheel spinning at 40.0 radians per second. A brake pad presses on its rim; the friction force on the rim opposes the rotation.', o);
};
F.rodHit = function(){
  var o = '', cx = 170, top = 28, bot = 168, cy = 98, hy = cy - 0.4 / 0.6 * 70;
  o += '<rect x="' + (cx - 5) + '" y="' + top + '" width="10" height="' + (bot - top) + '" class="utsvobj"/>';
  o += '<circle cx="' + cx + '" cy="' + cy + '" r="4" style="fill:var(--ut-text)"/>'; o += E.tx(cx + 10, cy + 4, 'CM', { small:true });
  o += E.ar(70, hy, cx - 7, hy, '--ut-bad', 2.6); o += E.tx(90, hy - 8, 'impulse J', { small:true });
  o += E.ln(cx - 30, cy, cx + 50, cy, 'utsvm'); o += E.dim(cx + 40, cy, cx + 40, hy, '', 0, 0); o += E.tx(cx + 46, (cy + hy) / 2 + 4, 'd = 0.400 m', { small:true });
  o += E.rot(cx, cy, 90, -2.0, -1.2, '--ut-accent');
  o += E.tx(240, 160, 'top view, frictionless ice', { small:true });
  return E.svg(340, 178, 'Top view of a rod lying on frictionless ice. An impulse J pushes it sideways at a point 0.400 m from its centre of mass, so it both moves and starts to spin.', o);
};
F.cue = function(){
  var o = '', cx = 190, cy = 92, R = 50, gy = cy + R, hy = cy - 0.4 * R;
  o += '<rect x="8" y="' + gy + '" width="324" height="8" style="fill:var(--ut-good);fill-opacity:.4"/>';
  o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="utsvobj"/>'; o += '<circle cx="' + cx + '" cy="' + cy + '" r="3" style="fill:var(--ut-text)"/>';
  o += '<path d="M20 ' + (hy - 4) + ' L' + (cx - R - 4) + ' ' + (hy - 3) + ' L' + (cx - R - 4) + ' ' + (hy + 3) + ' L20 ' + (hy + 6) + ' z" class="utsvwood"/>';
  o += E.tx(30, hy - 10, 'cue', { small:true });
  o += E.ln(cx, cy, cx + R + 30, cy, 'utsvm'); o += E.ln(cx - R, hy, cx + R + 30, hy, 'utsvm');
  o += E.dim(cx + R + 22, cy, cx + R + 22, hy, '', 0, 0); o += E.tx(cx + R + 28, (cy + hy) / 2 + 4, 'h', { it:true });
  o += E.ln(cx, cy, cx - R * 0.7, cy + R * 0.7); o += E.tx(cx - 26, cy + 30, 'R', { it:true });
  return E.svg(340, 156, 'Side view of a billiard ball on the table. The cue strikes it horizontally at a height h above its centre.', o);
};
F.rodPuck = function(pivot){
  var o = '', rx = 200, top = 30, bot = 170, hy = top + 4;
  o += sysBox(20, 14, 300, 166, 'system: rod + puck');
  o += '<rect x="' + (rx - 5) + '" y="' + top + '" width="10" height="' + (bot - top) + '" class="utsvobj"/>';
  if (pivot){ o += '<circle cx="' + rx + '" cy="' + (bot - 4) + '" r="6" class="utsvmetal"/><circle cx="' + rx + '" cy="' + (bot - 4) + '" r="2" style="fill:var(--ut-text)"/>'; o += E.tx(rx + 10, bot - 2, 'pivot (axle)', { small:true }); }
  else { o += '<circle cx="' + rx + '" cy="100" r="3" style="fill:var(--ut-text)"/>'; o += E.tx(rx + 8, 104, 'rod centre', { small:true }); }
  o += '<circle cx="80" cy="' + hy + '" r="8" style="fill:var(--ut-accent)"/>'; o += E.ar(90, hy, 150, hy, '--ut-info', 2); o += E.tx(96, hy + 18, '0.200 kg, 6.00 m/s', { small:true });
  o += E.tx(214, 60, '1.00 kg', { small:true }); o += E.tx(214, 74, '1.00 m', { small:true });
  o += E.tx(36, 168, pivot ? 'top view; the axle is outside force' : 'top view, frictionless ice', { small:true });
  return E.svg(340, 186, pivot ? 'Top view: a 1.00 m rod is pivoted at one end on a frictionless axle. A 0.200 kg puck moving at 6.00 m/s hits the free end perpendicular to the rod and sticks.' : 'Top view: a 1.00 m rod lies free on frictionless ice. A 0.200 kg puck moving at 6.00 m/s hits one end perpendicular to the rod and sticks.', o);
};

/* ---------------- rule cards ---------------- */
var SYS_RULE =
  '<p><b>Step 1, always: choose the system.</b> Draw a boundary around the objects you care about. Then sort every force:</p>'
  + '<ul><li><b>Internal</b> forces act between two objects <i>inside</i> the system. They come in Newton\u2019s-third-law pairs and cancel: they <b>cannot</b> change the total momentum.</li>'
  + '<li><b>External</b> forces come from outside. Only these change the total momentum.</li></ul>'
  + EQ('<b><i>p</i></b> = <i>m</i><b><i>v</i></b>, &nbsp;&nbsp;\u0394<b><i>p</i></b><sub>system</sub> = <b><i>J</i></b><sub>ext</sub> = <b><i>F</i></b><sub>avg, ext</sub>\u0394<i>t</i>')
  + '<ul><li>Momentum is a vector: pick a + direction; motion the other way is negative.</li>'
  + '<li><b>Impulse</b> <i>J</i> = area under the <i>F</i>\u2013<i>t</i> graph (N\u00B7s = kg\u00B7m/s).</li>'
  + '<li>If the net external impulse is zero (or negligible), the total momentum of the system is <b>conserved</b>.</li>'
  + '<li>A different choice of system gives a different answer to \u201Cis momentum conserved?\u201D, so always say which system you mean.</li></ul>';
var CONS_RULE =
  '<p>Choose a system so the big forces are <b>internal</b>. During a short collision or explosion, outside forces (gravity, friction) are tiny by comparison, so</p>'
  + EQ('<i>m</i><sub>1</sub><i>v</i><sub>1i</sub> + <i>m</i><sub>2</sub><i>v</i><sub>2i</sub> = <i>m</i><sub>1</sub><i>v</i><sub>1f</sub> + <i>m</i><sub>2</sub><i>v</i><sub>2f</sub>')
  + '<ul><li><b>Perfectly inelastic</b> (they stick): one final velocity. Kinetic energy is <b>lost</b>.</li>'
  + '<li><b>Explosion / recoil</b>: the pieces push apart. Momentum is conserved; kinetic energy is <b>gained</b> (from chemical or spring energy).</li>'
  + '<li><b>Rocket</b>: system = rocket + the gas it throws back at speed <i>u</i> (relative to the rocket). The gas is pushed back, so the rocket is pushed forward; no air or ground is needed.</li></ul>'
  + EQ('Thrust = <i>u</i>' + fr('\u0394<i>m</i>', '\u0394<i>t</i>') + ', &nbsp;&nbsp;\u0394<i>v</i> = <i>u</i> ln' + fr('<i>m</i><sub>i</sub>', '<i>m</i><sub>f</sub>') + ' (no gravity or drag)')
  + '<p>ln is the natural log (the <b>ln</b> key, not <b>log</b>).</p>';
var ANG_RULE =
  '<p>Angular momentum is measured <b>about an axis</b> (or point). Counterclockwise is +.</p>'
  + EQ('Rigid body: <i>L</i> = <i>I</i>\u03C9 &nbsp;&nbsp;&nbsp; Particle: <i>L</i> = <i>mvd</i>')
  + '<p>where <i>d</i> is the <b>perpendicular distance</b> from the axis to the line the particle moves along (<i>L</i> = <i>rmv</i> sin\u03B8). A particle moving in a straight line has angular momentum about any point off that line.</p>'
  + EQ('\u0394<i>L</i> = \u03C4<sub>avg, ext</sub>\u0394<i>t</i> &nbsp;(angular impulse)')
  + '<ul><li>Again: <b>choose the system</b>. <i>L</i> is conserved if the net <b>external torque</b> about the axis is zero.</li>'
  + '<li>A force through the axis (an axle, gravity on a vertical axis) exerts <b>no torque</b> about it.</li>'
  + '<li>Moments of inertia: point mass <i>mr</i>' + SQ + '; disk \u00BD<i>MR</i>' + SQ + '; rod about centre ' + fr('1', '12') + '<i>ML</i>' + SQ + '; rod about one end ' + fr('1', '3') + '<i>ML</i>' + SQ + '; parallel axis <i>I</i> = <i>I</i><sub>CM</sub> + <i>Mh</i>' + SQ + '.</li></ul>';
var BOTH_RULE =
  '<p>Any motion = <b>motion of the centre of mass</b> + <b>rotation about the centre of mass</b>. A push changes each one separately:</p>'
  + EQ('<i>J</i> = <i>M</i>\u0394<i>v</i><sub>CM</sub> &nbsp;&nbsp;&nbsp; <i>Jd</i> = <i>I</i><sub>CM</sub>\u0394\u03C9')
  + '<ul><li><i>d</i>: perpendicular distance from the CM to the line of the push. Push through the CM (<i>d</i> = 0): no spin. Push off centre: same \u0394<i>v</i><sub>CM</sub>, plus spin.</li>'
  + '<li><b>Free objects</b> (nothing holds them): no external force or torque, so <b>both</b> <i>p</i> and <i>L</i> (about the system CM) are conserved.</li>'
  + '<li><b>Pivoted object</b>: the axle pushes from outside, so <i>p</i> is <b>not</b> conserved. But that force passes through the axle, so <i>L</i> <b>about the axle</b> is conserved.</li></ul>';

var TUT = {
id:'m1', title:'Momentum Tutorial: Linear and angular momentum', grade:'sf', challenge:true,
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'The system and impulse',
    subtitle:'Momentum is only conserved for a well-chosen system. Start every problem by drawing the boundary: what is inside, what pushes from outside?',
    instr:INSTR, ruleTitle:'The system, momentum and impulse', rule:SYS_RULE,
    doneMsg:'You can choose a system and use impulse. Next: collisions, explosions and rockets, where the system does the work for you.',
    items:[
    fig({ tab:'The system', title:'What is the system? Two skaters push apart',
      given:'<p>Skater A (60.0 kg) and skater B (45.0 kg) stand at rest on frictionless ice, facing each other. They push hands, and A glides <b>left</b> at 1.50 m/s. Take <b>right</b> as +.</p>',
      fields:[
        ch('Which system has a constant total momentum during the push?', [['ab','A and B together'],['a','A alone'],['b','B alone']], 'ab',
          { fb:{ a:'For A alone, B\u2019s push is an <b>external</b> force: it changes A\u2019s momentum. Put both skaters inside the boundary so the push is internal.', b:'For B alone, A\u2019s push is external and changes B\u2019s momentum. Include both skaters.' } }),
        ch('With that system, the vertical forces (gravity and the ice pushing up)\u2026', [['cancel','cancel each other: no net external impulse'],['change','change the momentum']], 'cancel',
          { fb:{ change:'They balance (nobody accelerates up or down), and the ice is frictionless, so the net external force is zero.' } }),
        num('Total momentum of the system before the push:', 0, { unit:P, miss:'Both start at rest.' }),
        num('Momentum of A after the push:', -90, { unit:P, traps:[ { v:90, msg:'A moves <b>left</b>, the negative direction.' } ] }),
        num('Velocity of B after the push:', 2, { unit:MS, traps:[ { v:-2, msg:'The total must stay zero: B moves the opposite way to A, to the right (+).' }, { v:1.5, msg:'They do not get the same speed: the lighter skater moves faster. <i>m</i><sub>A</sub><i>v</i><sub>A</sub> + <i>m</i><sub>B</sub><i>v</i><sub>B</sub> = 0.' }, { v:1.125, msg:'Solve 0 = (60.0)(\u22121.50) + (45.0)<i>v</i><sub>B</sub>: divide by B\u2019s mass.' } ] })
      ],
      hint:['The push is internal only if both skaters are inside the system.', '0 = <i>m</i><sub>A</sub><i>v</i><sub>A</sub> + <i>m</i><sub>B</sub><i>v</i><sub>B</sub>.'],
      wrap:'<p>With both skaters in the system the push is internal, so <i>p</i><sub>total</sub> stays 0: (60.0)(\u22121.50) + (45.0)<i>v</i><sub>B</sub> = 0 gives <b><i>v</i><sub>B</sub> = +2.00 m/s</b>. Each skater alone does <b>not</b> conserve momentum: each was pushed by something outside itself.</p>' }, F.skaters()),
    fig({ tab:'Bounce', title:'Impulse from a wall',
      given:'<p>A 0.150-kg ball moving <b>right</b> at 20.0 m/s hits a wall and bounces straight back at 15.0 m/s. It is in contact with the wall for 4.00 ms. Take right as +. The system is the ball.</p>',
      fields:[
        ch('Is the ball\u2019s momentum conserved?', [['no','No: the wall is outside the system and pushes on it'],['yes','Yes: momentum is always conserved']], 'no',
          { fb:{ yes:'Only when the net external impulse is zero. The wall exerts a large external force on the ball.' } }),
        num('Initial momentum:', 3, { unit:P }),
        num('Final momentum:', -2.25, { unit:P, traps:[ { v:2.25, msg:'After bouncing it moves <b>left</b>: negative.' } ] }),
        num('Impulse the wall gives the ball:', -5.25, { unit:NS, traps:[ { v:-0.75, msg:'You subtracted the speeds. \u0394<i>p</i> = (\u22122.25) \u2212 (3.00): the direction reversal counts.' }, { v:5.25, msg:'\u0394<i>p</i> = <i>p</i><sub>f</sub> \u2212 <i>p</i><sub>i</sub> is negative: the wall pushes left.' } ] }),
        num('Magnitude of the average force of the wall:', 1312.5, { unit:N, traps:[ { v:187.5, msg:'Use the full change in momentum, 5.25 kg\u00B7m/s, including the reversal.' }, { v:1.3125, msg:'4.00 ms = 0.00400 s.' } ] })
      ],
      hint:['\u0394<i>p</i> = <i>m</i>(<i>v</i><sub>f</sub> \u2212 <i>v</i><sub>i</sub>) = 0.150(\u221215.0 \u2212 20.0).', '<i>F</i><sub>avg</sub> = <i>J</i>/\u0394<i>t</i>.'],
      wrap:'<p>\u0394<i>p</i> = \u22122.25 \u2212 3.00 = <b>\u22125.25 N\u00B7s</b>: the impulse is bigger than either momentum because the ball reverses. <b><i>F</i><sub>avg</sub> = 5.25/0.00400 = 1310 N</b>, about 900 times the ball\u2019s weight.</p>' }, F.wall()),
    fig({ tab:'F\u2013t graph', title:'Impulse from a force\u2013time graph',
      given:'<p>A foot kicks a 0.450-kg ball that is at rest. The force on the ball during the 20.0-ms contact is shown in the graph.</p>',
      fields:[
        num('Impulse on the ball (area under the graph):', 12, { unit:NS, traps:[ { v:24, msg:'The area of a triangle is \u00BD \u00D7 base \u00D7 height.' }, { v:12000, msg:'Convert ms to s: 20.0 ms = 0.0200 s.' } ] }),
        num('Speed of the ball as it leaves the foot:', 12 / 0.45, { unit:MS, traps:[ { v:24 / 0.45, msg:'Use the triangle area, 12.0 N\u00B7s.' }, { v:12 * 0.45, msg:'<i>v</i> = <i>J</i>/<i>m</i>: divide.' } ] }),
        num('Average force during the contact:', 600, { unit:N, traps:[ { v:1200, msg:'1200 N is the <b>peak</b>. The average is <i>J</i>/\u0394<i>t</i>.' } ] })
      ],
      hint:'<i>J</i> = \u00BD(0.0200 s)(1200 N); then \u0394<i>p</i> = <i>J</i>.',
      wrap:'<p><b><i>J</i> = 12.0 N\u00B7s</b>, so <i>v</i> = 12.0/0.450 = <b>26.7 m/s</b>. The average force, <b>600 N</b>, is the constant force that would give the same area in the same time.</p>' }, F.ftGraph()),
    fig({ tab:'Air bag', title:'Why an air bag helps',
      given:'<p>In a crash, a 70.0-kg passenger moving at 15.0 m/s is brought to rest. Hitting an air bag, the stop takes 0.150 s; hitting the dashboard, it would take 0.0100 s.</p>',
      fields:[
        num('Magnitude of the impulse needed to stop the passenger:', 1050, { unit:NS }),
        ch('With the air bag, the impulse is\u2026', [['same','the same as with the dashboard'],['less','smaller'],['more','larger']], 'same',
          { fb:{ less:'The passenger goes from 15.0 m/s to rest either way: same \u0394<i>p</i>, same impulse.', more:'Same \u0394<i>p</i>, same impulse. What changes is the time.' } }),
        num('Average force with the air bag:', 7000, { unit:N }),
        num('Average force with the dashboard:', 105000, { unit:N, traps:[ { v:10500, msg:'Check the division: 1050/0.0100.' } ] })
      ],
      hint:'<i>J</i> = <i>m</i>\u0394<i>v</i>, <i>F</i><sub>avg</sub> = <i>J</i>/\u0394<i>t</i>.',
      wrap:'<p>Same impulse, <b>1050 N\u00B7s</b>. Spreading it over 0.150 s instead of 0.0100 s cuts the average force from <b>105 000 N</b> to <b>7000 N</b>, fifteen times less.</p>' }, F.airbag())
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Collisions, explosions and rockets',
    subtitle:'Put everything that collides, explodes or pushes inside the system. The large forces become internal, and the total momentum stays the same.',
    instr:INSTR, ruleTitle:'Conservation of momentum', rule:CONS_RULE,
    doneMsg:'You have handled collisions, explosions and rockets. Next: rotation, where angular momentum plays the same role.',
    items:[
    fig({ tab:'Stick', title:'A rear-end collision',
      given:'<p>A 1200-kg car moving at 20.0 m/s rear-ends an 1800-kg truck moving at 10.0 m/s in the same direction (+). They lock together.</p>',
      fields:[
        ch('Choose the system:', [['both','car + truck: the crash forces are internal'],['car','the car alone'],['road','the car, the truck and the road']], 'both',
          { fb:{ car:'Then the truck\u2019s huge push on the car is external, and the car\u2019s momentum is not conserved.', road:'The road is attached to the Earth; including it gains nothing. Car + truck is enough: road friction is tiny during the brief crash.' } }),
        num('Total momentum before:', 42000, { unit:P, traps:[ { v:6000, msg:'Both move in the + direction: add the momenta.' } ] }),
        num('Velocity just after the collision:', 14, { unit:MS, traps:[ { v:15, msg:'Not the average of the speeds: the heavier truck counts more. <i>v</i> = <i>p</i><sub>total</sub>/(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>).' }, { v:35, msg:'Divide by the <b>total</b> mass, 3000 kg.' } ] }),
        num('Kinetic energy lost in the collision:', 36000, { unit:J, traps:[ { v:0, msg:'Momentum is conserved, but kinetic energy is not in a sticking collision.' } ] })
      ],
      hint:['(1200)(20.0) + (1800)(10.0) = (3000)<i>v</i>.', 'Compare \u00BD<i>mv</i>\u00B2 before (both vehicles) and after (combined).'],
      wrap:'<p><b><i>v</i> = 42 000/3000 = 14.0 m/s</b>. Kinetic energy drops from 330 kJ to 294 kJ: <b>36.0 kJ</b> goes into bending metal, heat and sound.</p>' }, F.crash()),
    fig({ tab:'Explosion', title:'A firework splits in two',
      given:'<p>A 2.00-kg firework shell is moving horizontally at 12.0 m/s (to the right, +) at the top of its flight when it explodes into two 1.00-kg pieces. Just after the explosion, one piece is momentarily at rest.</p>',
      fields:[
        ch('Gravity acts on the shell. Can we still use conservation of momentum across the explosion?', [['yes','Yes: the explosion is so brief that gravity\u2019s impulse is negligible'],['no','No: gravity is an external force']], 'yes',
          { fb:{ no:'Gravity is external, but its impulse <i>mg</i>\u0394<i>t</i> over a few milliseconds is tiny compared with the explosive forces. Just before and just after, the momentum is the same.' } }),
        num('Total momentum just before:', 24, { unit:P }),
        num('Velocity of the moving piece just after:', 24, { unit:MS, traps:[ { v:12, msg:'That piece has half the mass, so it needs twice the speed to carry all 24.0 kg\u00B7m/s.' } ] }),
        num('Kinetic energy gained in the explosion:', 144, { unit:J, traps:[ { v:0, msg:'Kinetic energy is not conserved in an explosion: compare 144 J before with \u00BD(1.00)(24.0)\u00B2 after.' }, { v:288, msg:'That is the kinetic energy after. Subtract the 144 J the shell had before.' } ] }),
        ch('Where does that energy come from?', [['chem','chemical energy of the explosive'],['mom','the momentum of the shell'],['grav','gravity']], 'chem',
          { fb:{ mom:'Momentum and energy are different quantities; momentum is not converted into energy.', grav:'Gravity\u2019s effect during the brief explosion is negligible.' } })
      ],
      hint:'(2.00)(12.0) = (1.00)(0) + (1.00)<i>v</i>.',
      wrap:'<p>The moving piece carries all the momentum: <b><i>v</i> = 24.0 m/s</b>. Kinetic energy goes from 144 J to 288 J: <b>+144 J</b> from the explosive. Explosions are \u201Ccollisions in reverse\u201D.</p>' }, F.firework()),
    fig({ tab:'Thrust', title:'How a rocket pushes',
      given:'<p>A 5000-kg rocket in deep space (no gravity, no air) ejects exhaust gas at 2500 m/s relative to the rocket, at a rate of 15.0 kg/s.</p>',
      fields:[
        ch('The best system to explain the motion is\u2026', [['both','the rocket and the gas it ejects'],['rocket','the rocket alone'],['space','the rocket and the surrounding air']], 'both',
          { fb:{ rocket:'For the rocket alone, the push of the gas is an external force: true, but it hides the reason. With rocket + gas, the total momentum stays constant and the rocket gains what the gas carries back.', space:'There is no air in deep space, and a rocket does not need any.' } }),
        ch('In a vacuum, the rocket accelerates because\u2026', [['gas','it pushes the gas backward, and the gas pushes it forward'],['ground','the gas pushes on the ground or air behind it'],['cant','it cannot: there is nothing to push on']], 'gas',
          { fb:{ ground:'There is nothing behind it in space. The gas itself is what the rocket pushes on.', cant:'Rockets work best in a vacuum. The rocket pushes on its own exhaust.' } }),
        num('Thrust:', 37500, { unit:N, traps:[ { v:2500 / 15, msg:'Thrust = <i>u</i> \u00D7 (rate of mass loss): multiply.' } ] }),
        num('Acceleration of the rocket at this moment:', 7.5, { unit:'m/s<sup>2</sup>' })
      ],
      hint:'Each second, 15.0 kg of gas gets 2500 m/s of backward velocity: that is 37 500 kg\u00B7m/s per second.',
      wrap:'<p>Each second the gas gains 37 500 kg\u00B7m/s backward, so the rocket gains the same forward: <b>thrust = 37 500 N</b>, <b><i>a</i> = 7.50 m/s\u00B2</b>. As fuel burns, the mass drops and the acceleration grows.</p>' }, F.rocket()),
    fig({ tab:'Rocket eq.', title:'The rocket equation',
      given:'<p>The same rocket (5000 kg, exhaust speed 2500 m/s, burning 15.0 kg/s) starts at rest in deep space and burns until its mass is 2000 kg.</p>',
      fields:[
        num('Mass of fuel burned:', 3000, { unit:'kg' }),
        num('Burn time:', 200, { unit:'s' }),
        num('Final speed of the rocket:', 2500 * Math.log(2.5), { unit:MS, traps:[ { v:2500 * Math.log(2.5) / Math.LN10, msg:'Use the natural log (ln), not log base 10.' }, { v:6250, msg:'Take the ln of the mass ratio, do not just multiply by it.' }, { v:3750, msg:'That treats it like an explosion with all the gas leaving at once. The rocket equation needs ln(<i>m</i><sub>i</sub>/<i>m</i><sub>f</sub>).' } ] }),
        ch('To double the final speed with the same engine, the mass ratio <i>m</i><sub>i</sub>/<i>m</i><sub>f</sub> must be\u2026', [['sq','squared: 2.5\u00B2 = 6.25'],['dbl','doubled: 5.0'],['half','halved']], 'sq',
          { fb:{ dbl:'\u0394<i>v</i> depends on the <b>logarithm</b> of the ratio: doubling ln means squaring the ratio.', half:'A smaller mass ratio gives less speed.' } })
      ],
      hint:'\u0394<i>v</i> = <i>u</i> ln(<i>m</i><sub>i</sub>/<i>m</i><sub>f</sub>) = 2500 ln(2.50).',
      wrap:'<p>3000 kg burned in <b>200 s</b>, and <b>\u0394<i>v</i> = 2500 ln 2.50 = 2290 m/s</b>. Because of the log, more speed needs a much bigger fuel fraction: that is why rockets use stages.</p>' }, F.rocket())
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'Angular momentum',
    subtitle:'Rotation has its own momentum. Choose the system and an axis, then ask: is there an external torque about that axis?',
    instr:INSTR, ruleTitle:'Angular momentum', rule:ANG_RULE,
    doneMsg:'You can use angular momentum. Last stage: objects that move and spin at the same time.',
    items:[
    fig({ tab:'Spin', title:'A skater pulls in her arms',
      given:'<p>A skater spins on frictionless ice at 6.00 rad/s with her arms out (<i>I</i> = 2.40 kg\u00B7m\u00B2). She pulls her arms in, reducing <i>I</i> to 0.800 kg\u00B7m\u00B2.</p>',
      fields:[
        ch('Why is her angular momentum about the vertical axis conserved?', [['tq','no external torque: the ice is frictionless and gravity and the normal force act along the axis'],['int','pulling her arms in is an external torque that cancels'],['not','it is not conserved']], 'tq',
          { fb:{ int:'Her arm muscles are inside the system (her body): internal. They change <i>I</i>, not <i>L</i>.', not:'Look for an external torque about the vertical axis: there is none.' } }),
        num('Angular momentum before:', 14.4, { unit:L_ }),
        num('Angular speed with arms in:', 18, { unit:RS, traps:[ { v:2, msg:'Upside down: smaller <i>I</i> means <b>faster</b> spin. \u03C9<sub>f</sub> = <i>L</i>/<i>I</i><sub>f</sub>.' } ] }),
        num('Ratio of her kinetic energies, <i>K</i><sub>f</sub>/<i>K</i><sub>i</sub>:', 3, { traps:[ { v:1, msg:'<i>L</i> is conserved, but <i>K</i> = <i>L</i>\u00B2/(2<i>I</i>) is not.' }, { v:9, msg:'<i>K</i> = \u00BD<i>I</i>\u03C9\u00B2: compare \u00BD(0.800)(18.0)\u00B2 with \u00BD(2.40)(6.00)\u00B2.' } ] }),
        ch('Where does the extra kinetic energy come from?', [['work','the work her muscles do pulling her arms in'],['L','the angular momentum'],['ice','the ice']], 'work',
          { fb:{ L:'Angular momentum is not energy, and it stays the same.', ice:'The ice is frictionless: it does no work.' } })
      ],
      hint:'<i>I</i><sub>i</sub>\u03C9<sub>i</sub> = <i>I</i><sub>f</sub>\u03C9<sub>f</sub>.',
      wrap:'<p><i>L</i> = 14.4 kg\u00B7m\u00B2/s stays the same, so <b>\u03C9<sub>f</sub> = 18.0 rad/s</b>. Kinetic energy triples (43.2 J \u2192 130 J): her arms do work pulling against the outward tendency.</p>' }, F.spinner()),
    fig({ tab:'Particle', title:'Angular momentum of a puck moving in a straight line',
      given:'<p>A 0.200-kg puck slides in a straight line at 5.00 m/s. Point P is 0.600 m from the line (measured perpendicular to it). At one instant the puck is 1.00 m from P.</p>',
      fields:[
        num('Linear momentum of the puck:', 1, { unit:P }),
        num('Angular momentum of the puck about P:', 0.6, { unit:L_, traps:[ { v:1, msg:'Use the <b>perpendicular</b> distance from P to the line of motion, 0.600 m, not the 1.00 m distance at that instant.' }, { v:0, msg:'Straight-line motion still has angular momentum about a point that is <b>off</b> the line.' } ] }),
        ch('As the puck slides on (no forces), its angular momentum about P\u2026', [['same','stays the same: d does not change'],['dec','decreases as it moves farther from P'],['inc','increases']], 'same',
          { fb:{ dec:'<i>r</i> grows but sin\u03B8 shrinks: <i>r</i> sin\u03B8 = <i>d</i> stays 0.600 m.', inc:'<i>r</i> sin\u03B8 = <i>d</i> is constant.' } }),
        num('Its angular momentum about a point Q that lies <b>on</b> its line of motion:', 0, { unit:L_, miss:'For Q on the line, <i>d</i> = 0.' })
      ],
      hint:'<i>L</i> = <i>mvd</i>, with <i>d</i> = <i>r</i> sin\u03B8 the perpendicular distance.',
      wrap:'<p><b><i>L</i> = (0.200)(5.00)(0.600) = 0.600 kg\u00B7m\u00B2/s</b> about P, constant as it slides, and <b>0</b> about any point on its path. That is what lets a moving object set something spinning when it hits it off centre.</p>' }, F.passing()),
    fig({ tab:'Merry-go-round', title:'A child jumps onto a merry-go-round',
      given:'<p>A merry-go-round (a uniform disk, <i>M</i> = 200 kg, <i>R</i> = 2.00 m) is at rest on a frictionless axle. A 30.0-kg child runs at 4.00 m/s along a line tangent to the rim and jumps on at the rim.</p>',
      fields:[
        ch('For the system child + merry-go-round, what is conserved during the jump?', [['L','angular momentum about the axle, but not linear momentum'],['p','linear momentum, but not angular momentum'],['both','both']], 'L',
          { fb:{ p:'The axle pushes sideways on the merry-go-round (external force), so <i>p</i> changes. But that force acts at the axle: no torque about it, so <i>L</i> is conserved.', both:'The axle exerts an external force: linear momentum is not conserved. It exerts no torque about itself, so <i>L</i> is.' } }),
        num('Moment of inertia of the merry-go-round:', 400, { unit:I_, traps:[ { v:800, msg:'A uniform disk has <i>I</i> = \u00BD<i>MR</i>\u00B2.' } ] }),
        num('Angular momentum of the child about the axle, just before:', 240, { unit:L_, traps:[ { v:120, msg:'<i>L</i> = <i>mvd</i>, with <i>d</i> = <i>R</i> = 2.00 m.' } ] }),
        num('Moment of inertia after the child is on the rim:', 520, { unit:I_, traps:[ { v:400, msg:'Add the child: <i>mR</i>\u00B2 = 120 kg\u00B7m\u00B2.' }, { v:460, msg:'The child is a point mass at the rim: <i>mR</i>\u00B2 = 30.0 \u00D7 4.00.' } ] }),
        num('Angular speed after the jump:', 240 / 520, { unit:RS, traps:[ { v:0.6, msg:'Include the child in the moment of inertia: 520 kg\u00B7m\u00B2.' } ] })
      ],
      hint:['Before: only the child has angular momentum, <i>mvR</i>.', 'After: <i>L</i> = (<i>I</i><sub>disk</sub> + <i>mR</i>\u00B2)\u03C9.'],
      wrap:'<p>240 kg\u00B7m\u00B2/s = (400 + 120)\u03C9, so <b>\u03C9 = 0.462 rad/s</b>. A particle moving in a straight line and a spinning disk trade the <b>same</b> quantity.</p>' }, F.merry()),
    fig({ tab:'Brake', title:'Angular impulse: braking a flywheel',
      given:'<p>A flywheel (<i>I</i> = 2.50 kg\u00B7m\u00B2, radius 0.300 m) spins counterclockwise (+) at 40.0 rad/s. A brake pad pressing on the rim stops it in 8.00 s.</p>',
      fields:[
        ch('With the system = the flywheel, the brake pad\u2026', [['ext','exerts an external torque, so L is not conserved'],['int','is internal']], 'ext',
          { fb:{ int:'The pad is not part of the flywheel: its friction is an external force with a torque about the axle.' } }),
        num('Initial angular momentum:', 100, { unit:L_ }),
        num('Angular impulse from the brake:', -100, { unit:'N\u00B7m\u00B7s', traps:[ { v:100, msg:'It removes angular momentum: \u0394<i>L</i> = 0 \u2212 100.' } ] }),
        num('Magnitude of the average torque:', 12.5, { unit:'N\u00B7m', traps:[ { v:800, msg:'\u03C4 = \u0394<i>L</i>/\u0394<i>t</i>: divide.' } ] }),
        num('Magnitude of the friction force on the rim:', 12.5 / 0.3, { unit:N, traps:[ { v:3.75, msg:'\u03C4 = <i>FR</i>, so <i>F</i> = \u03C4/<i>R</i>.' } ] })
      ],
      hint:'\u0394<i>L</i> = \u03C4<sub>avg</sub>\u0394<i>t</i>, then <i>F</i> = \u03C4/<i>R</i>.',
      wrap:'<p>\u0394<i>L</i> = <b>\u2212100 N\u00B7m\u00B7s</b>, so <b>\u03C4 = 12.5 N\u00B7m</b> and the friction force is <b>41.7 N</b>. The rotational version of <i>F</i>\u0394<i>t</i> = \u0394<i>p</i>.</p>' }, F.brake())
    ] },
  /* ================================ STAGE 4 ================================ */
  { name:'Linear and angular together',
    subtitle:'Hit something off centre and it moves and spins. Use linear momentum for the centre of mass and angular momentum for the spin.',
    instr:INSTR, ruleTitle:'Off-centre hits and pivots', rule:BOTH_RULE,
    doneMsg:'',
    items:[
    fig({ tab:'Rod hit', title:'Hitting a rod off centre',
      given:'<p>A uniform rod (<i>M</i> = 2.00 kg, length 1.20 m) lies at rest on frictionless ice. A sideways impulse of 3.00 N\u00B7s hits it 0.400 m from its centre.</p>',
      fields:[
        num('Speed of the centre of mass afterward:', 1.5, { unit:MS }),
        ch('If the same impulse hit the centre, <i>v</i><sub>CM</sub> would be\u2026', [['same','the same'],['more','larger'],['less','smaller']], 'same',
          { fb:{ more:'<i>J</i> = <i>M</i>\u0394<i>v</i><sub>CM</sub> does not care where the push acts. Only the spin depends on that.', less:'<i>J</i> = <i>M</i>\u0394<i>v</i><sub>CM</sub> regardless of where it hits.' } }),
        num('Moment of inertia about the centre:', 0.24, { unit:I_, traps:[ { v:0.96, msg:'About the centre, a rod has <i>I</i> = <i>ML</i>\u00B2/12, not /3.' } ] }),
        num('Angular impulse about the CM:', 1.2, { unit:'N\u00B7m\u00B7s' }),
        num('Angular speed afterward:', 5, { unit:RS, traps:[ { v:1.25, msg:'Use <i>I</i> = <i>ML</i>\u00B2/12 = 0.240.' } ] }),
        num('Total kinetic energy afterward:', 5.25, { unit:J, traps:[ { v:2.25, msg:'Add the rotational energy \u00BD<i>I</i>\u03C9\u00B2.' } ] })
      ],
      hint:['<i>v</i><sub>CM</sub> = <i>J</i>/<i>M</i>.', '<i>Jd</i> = <i>I</i><sub>CM</sub>\u03C9.'],
      wrap:'<p><b><i>v</i><sub>CM</sub> = 1.50 m/s</b> wherever it is hit; the off-centre hit adds <b>\u03C9 = 5.00 rad/s</b>. Energy: 2.25 J translational + 3.00 J rotational = <b>5.25 J</b>. The same impulse gives more energy when it hits off centre (the hitter pushes through a longer distance).</p>' }, F.rodHit()),
    fig({ tab:'Cue ball', title:'Where to hit a billiard ball',
      given:'<p>A cue strikes a billiard ball (solid sphere, <i>M</i> = 0.170 kg, <i>R</i> = 0.0285 m) horizontally with an impulse of 0.510 N\u00B7s, at a height <i>h</i> above its centre.</p>',
      fields:[
        num('Speed of the ball\u2019s centre right after the hit:', 3, { unit:MS }),
        num('Angular speed needed to roll without slipping right away:', 3 / 0.0285, { unit:RS }),
        num('Moment of inertia of the ball:', 0.4 * 0.17 * 0.0285 * 0.0285, { unit:I_, traps:[ { v:0.17 * 0.0285 * 0.0285, msg:'A solid sphere: <i>I</i> = \u2156<i>MR</i>\u00B2.' } ] }),
        num('Height <i>h</i> above the centre for rolling without slipping right away:', 0.0114, { unit:'m', traps:[ { v:0.0285, msg:'Hitting at the top gives too much spin. Solve <i>Jh</i> = <i>I</i>\u03C9.' } ] }),
        ch('If the cue hits exactly at the centre, the ball at first\u2026', [['slide','slides without spinning; friction then makes it roll'],['roll','rolls without slipping'],['back','spins backward']], 'slide',
          { fb:{ roll:'Through the centre <i>d</i> = 0: no angular impulse, no spin. It slides until friction gets it rolling.', back:'Backspin needs a hit <b>below</b> the centre.' } })
      ],
      hint:['<i>v</i> = <i>J</i>/<i>M</i>; rolling needs \u03C9 = <i>v</i>/<i>R</i>.', '<i>Jh</i> = <i>I</i>\u03C9.'],
      wrap:'<p><i>v</i> = 3.00 m/s, \u03C9 = 105 rad/s, and <i>Jh</i> = \u2156<i>MR</i>\u00B2(<i>v</i>/<i>R</i>) gives <b><i>h</i> = \u2156<i>R</i> = 0.0114 m</b>, whatever the impulse. Players call this hitting a natural roll; higher gives topspin, lower gives backspin.</p>' }, F.cue()),
    fig({ tab:'Free rod', title:'A puck sticks to a free rod',
      given:'<p>A uniform rod (1.00 kg, 1.00 m) lies at rest on frictionless ice. A 0.200-kg puck sliding at 6.00 m/s perpendicular to the rod hits one end and sticks.</p>',
      fields:[
        ch('For the system rod + puck, what is conserved during the collision?', [['both','both linear momentum and angular momentum'],['p','only linear momentum'],['L','only angular momentum']], 'both',
          { fb:{ p:'Nothing outside exerts a torque either (frictionless ice, nothing holding the rod): <i>L</i> is conserved too.', L:'Nothing outside pushes sideways (no axle): <i>p</i> is conserved too.' } }),
        num('Speed of the centre of mass afterward:', 1, { unit:MS, traps:[ { v:1.2, msg:'Divide by the total mass, 1.20 kg.' } ] }),
        num('Distance of the system CM from the rod\u2019s centre:', 1 / 12, { unit:'m' }),
        num('Angular momentum of the puck about the system CM, before:', 0.5, { unit:L_, traps:[ { v:0.6, msg:'Measure <i>d</i> from the <b>system</b> CM: 0.500 \u2212 0.0833 m.' } ] }),
        num('Moment of inertia of rod + puck about the system CM:', 0.125, { unit:I_, traps:[ { v:1 / 12 + 0.05, msg:'Use the parallel-axis theorem for the rod (its centre is 0.0833 m from the CM) and measure the puck\u2019s distance from the system CM.' } ] }),
        num('Angular speed afterward:', 4, { unit:RS })
      ],
      hint:['CM: (0.200)(0.500)/1.20 from the rod centre, toward the puck.', '<i>I</i> = (1/12)(1.00)(1.00)\u00B2 + (1.00)(0.0833)\u00B2 + (0.200)(0.4167)\u00B2.', '\u03C9 = <i>L</i>/<i>I</i>.'],
      wrap:'<p>The pair drifts at <b>1.00 m/s</b> (linear momentum) and spins at <b>4.00 rad/s</b> about its CM (angular momentum: 0.500 = 0.125\u03C9). Two conservation laws, two unknowns.</p>' }, F.rodPuck(false)),
    fig({ tab:'Pivoted rod', title:'A puck sticks to a pivoted rod',
      given:'<p>The same rod (1.00 kg, 1.00 m) is now pivoted at one end on a frictionless vertical axle, lying on a frictionless table. The 0.200-kg puck sliding at 6.00 m/s hits the free end perpendicular to the rod and sticks.</p>',
      fields:[
        ch('What is conserved during the collision for rod + puck?', [['L','angular momentum about the axle only'],['both','both linear and angular momentum'],['p','linear momentum only']], 'L',
          { fb:{ both:'The axle holds the rod in place: it pushes from outside, so <i>p</i> is <b>not</b> conserved.', p:'The axle force is external, so <i>p</i> is not conserved. Its torque about the axle is zero, so <i>L</i> is.' } }),
        num('Angular momentum about the axle, before:', 1.2, { unit:L_ }),
        num('Moment of inertia about the axle, after:', 1 / 3 + 0.2, { unit:I_, traps:[ { v:1 / 12 + 0.2, msg:'The rod turns about its <b>end</b>: <i>ML</i>\u00B2/3.' }, { v:1 / 3, msg:'Add the puck at the end: <i>mL</i>\u00B2.' } ] }),
        num('Angular speed afterward:', 2.25, { unit:RS, traps:[ { v:1.2 / (1 / 12 + 0.2), msg:'Use <i>I</i> about the axle: <i>ML</i>\u00B2/3 + <i>mL</i>\u00B2.' } ] }),
        num('Linear momentum of rod + puck just after:', 1.575, { unit:P, traps:[ { v:1.2, msg:'Linear momentum is not conserved here. Compute it: rod CM moves at (0.500)\u03C9, the puck at (1.00)\u03C9.' } ] }),
        num('Impulse the axle gives the system:', 0.375, { unit:NS })
      ],
      hint:['<i>L</i> about the axle: <i>mvL</i> before; (<i>ML</i>\u00B2/3 + <i>mL</i>\u00B2)\u03C9 after.', '<i>p</i> after = <i>M</i>(<i>L</i>/2)\u03C9 + <i>mL</i>\u03C9.'],
      wrap:'<p>1.20 = 0.533\u03C9 gives <b>\u03C9 = 2.25 rad/s</b>. The momentum afterward is 1.575 kg\u00B7m/s, more than the 1.20 it had: the axle gave a <b>0.375 N\u00B7s</b> kick. With a pivot, use angular momentum about the pivot.</p>' }, F.rodPuck(true))
    ] }
  ]
};
U.start(thisq, TUT);
})();
