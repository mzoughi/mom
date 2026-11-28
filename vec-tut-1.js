/* =====================================================================
   VECTOR TUTORIAL 1 — VECTOR BASICS AND COMPONENTS  (vec-tut-1.js)
   Load after unc-tut-core.js and vec-tut-draw.js.
   Stage 1: what a vector is (magnitude, direction, negative, scalar multiple)
   Stage 2: adding vectors along one line (signs)
   Stage 3: resolving a vector into components (vx, vy) and back
   Stage 4: unit-vector notation (î, ĵ, k̂)
   Directions are measured counterclockwise from the +x axis, 0° to 360°.
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, VD = window.VD; if (!U || !VD) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq, V = VD.v, I = VD.hat('i'), J = VD.hat('j'), K = VD.hat('k');
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function ang(prompt, ans, o){ o = o || {}; o.atol = o.atol || 0.6; o.unit = '\u00B0'; return num(prompt, ans, o); }
var R = Math.PI / 180, DEG = '\u00B0';
var DIRNOTE = 'Give directions counterclockwise from the +<i>x</i> axis, between 0\u00B0 and 360\u00B0.';
function mod360(a){ a = a % 360; return a < 0 ? a + 360 : a; }
function negTrap(a, msg){ return { v:a - 360, atol:0.6, msg:msg || 'That is the same direction measured clockwise. Add 360\u00B0 to give it counterclockwise, between 0\u00B0 and 360\u00B0.' }; }

/* =====================================================================
   RULE CARDS
   ===================================================================== */
var PROP_RULE =
  '<ul><li>A <b>scalar</b> has only a size (mass, time, speed, energy). A <b>vector</b> has a size <i>and</i> a direction (displacement, velocity, force).</li>'
  + '<li>The <b>magnitude</b> |' + V('A') + '| = <i>A</i> is the length of the arrow. It is never negative.</li>'
  + '<li>Two vectors are <b>equal</b> if they have the same magnitude and direction, wherever they are drawn.</li>'
  + '<li>The <b>negative</b> \u2212' + V('A') + ' has the same magnitude and the opposite direction (add or subtract 180\u00B0).</li>'
  + '<li><b>Scalar multiple</b> <i>c</i>' + V('A') + ': magnitude |<i>c</i>|<i>A</i>; same direction if <i>c</i> &gt; 0, opposite if <i>c</i> &lt; 0.</li></ul>';
var LINE_RULE =
  '<ul><li>Along one line, choose a positive direction. A vector is then just a number with a sign: +5 m (right), \u22123 m (left).</li>'
  + '<li>Adding vectors on a line = adding signed numbers. The sign of the result gives its direction.</li>'
  + '<li>Subtracting is adding the negative: ' + V('A') + ' \u2212 ' + V('B') + ' = ' + V('A') + ' + (\u2212' + V('B') + ').</li>'
  + '<li>The magnitude of the sum is <b>not</b> the sum of the magnitudes unless the vectors point the same way.</li></ul>';
var COMP_RULE =
  '<p>A vector of magnitude <i>A</i> at angle \u03B8 (counterclockwise from +<i>x</i>):</p>'
  + EQ('<i>A<sub>x</sub></i> = <i>A</i> cos \u03B8,\u2003<i>A<sub>y</sub></i> = <i>A</i> sin \u03B8')
  + '<p>Back from components:</p>'
  + EQ('<i>A</i> = ' + sq('<i>A<sub>x</sub></i><sup>2</sup> + <i>A<sub>y</sub></i><sup>2</sup>') + ',\u2003tan \u03B8 = ' + fr('<i>A<sub>y</sub></i>', '<i>A<sub>x</sub></i>'))
  + '<p><b>Check the quadrant.</b> A calculator\u2019s tan<sup>\u22121</sup> only returns angles between \u221290\u00B0 and +90\u00B0. If <i>A<sub>x</sub></i> &lt; 0, add 180\u00B0. A sketch always tells you which quadrant you are in.</p>';
var UNIT_RULE =
  '<p>' + I + ', ' + J + ', ' + K + ' are <b>unit vectors</b> (magnitude 1) along +<i>x</i>, +<i>y</i>, +<i>z</i>. Any vector can be written</p>'
  + EQ(V('A') + ' = <i>A<sub>x</sub></i>' + I + ' + <i>A<sub>y</sub></i>' + J + ' + <i>A<sub>z</sub></i>' + K)
  + EQ('|' + V('A') + '| = ' + sq('<i>A<sub>x</sub></i><sup>2</sup> + <i>A<sub>y</sub></i><sup>2</sup> + <i>A<sub>z</sub></i><sup>2</sup>'))
  + '<p>The unit vector in the direction of ' + V('A') + ' is ' + VD.hat('A') + ' = ' + fr(V('A'), '|' + V('A') + '|') + '.</p>';

/* =====================================================================
   FIGURES
   ===================================================================== */
function polar(A, th, c, lab, o){ o = o || {}; return { x0:o.x0 || 0, y0:o.y0 || 0, x:A * Math.cos(th * R), y:A * Math.sin(th * R), c:c, lab:lab, comp:o.comp, dash:o.dash, lo:o.lo }; }
var FIG_EQ = function(){
  return VD.grid({ xmin:-6, xmax:8, ymin:-4, ymax:5, w:330, noTicks:true,
    aria:'Five arrows on a grid. A: 4 units right and 2 up. B: starts elsewhere, 4 right and 2 up. C: 4 left and 2 down. D: 2 right and 1 up. E: 2 up and 4 right but longer: 6 right and 3 up.',
    vecs:[ { x0:-5, y0:1, x:4, y:2, c:'a', lab:'A' }, { x0:1, y0:2, x:4, y:2, c:'b', lab:'B' }, { x0:3, y0:-1, x:-4, y:-2, c:'n', lab:'C' },
           { x0:-5, y0:-3, x:2, y:1, c:'m', lab:'D' }, { x0:1, y0:-3, x:6, y:3, c:'r', lab:'E', lo:-14 } ] })
    + VD.key([['a','A'],['b','B'],['n','C'],['m','D'],['r','E']]);
};
function lineFig(steps, o){
  o = o || {};
  var lo = o.min, hi = o.max, s = VD.grid({ xmin:lo, xmax:hi, ymin:-1.5, ymax:steps.length + 0.6, w:330, noY:true, noGrid:false, label:o.label || 1,
    aria:o.aria, vecs:steps.map(function(p, i){ return { x0:p[0], y0:steps.length - i - 0.2, x:p[1], y:0, c:p[2], lab:p[3], lo:10 }; }) });
  return s + (o.key ? VD.key(o.key) : '');
}
/* interactive: magnitude and angle sliders; the vector and its components */
function compFig(defA, defT){
  return function(){
    return '<div data-vt="g"></div>'
      + '<div class="utfigctl"><label><span>Magnitude <i>A</i></span> <output data-vt="ao"></output></label><input type="range" data-vt="a" min="1" max="10" step="0.5" value="' + defA + '"></div>'
      + '<div class="utfigctl"><label><span>Angle \u03B8</span> <output data-vt="to"></output></label><input type="range" data-vt="t" min="0" max="355" step="5" value="' + defT + '"></div>'
      + '<p class="utfigcap">Dashed: the components <i>A<sub>x</sub></i> (along <i>x</i>) and <i>A<sub>y</sub></i> (along <i>y</i>). Explore, then set the sliders to the values in the problem.</p>';
  };
}
function compInit(el, api){
  var a = el.querySelector('[data-vt=a]'), t = el.querySelector('[data-vt=t]'), g = el.querySelector('[data-vt=g]');
  if (api.st.a !== undefined) { a.value = api.st.a; t.value = api.st.t; }
  function draw(){
    var A = +a.value, th = +t.value; api.st.a = A; api.st.t = th;
    var ax = A * Math.cos(th * R), ay = A * Math.sin(th * R);
    var quad = th % 90 === 0 ? 'on an axis' : th < 90 ? 'in quadrant I (Ax and Ay positive)' : th < 180 ? 'in quadrant II (Ax negative, Ay positive)' : th < 270 ? 'in quadrant III (both negative)' : 'in quadrant IV (Ax positive, Ay negative)';
    g.innerHTML = VD.grid({ xmin:-10.5, xmax:10.5, ymin:-10.5, ymax:10.5, w:300, step:1, label:2,
      aria:'Vector of magnitude ' + A + ' at ' + th + ' degrees, ' + quad + '.',
      extra:function(X, Y){ var r = 26, e = th * R; return th > 0 ? '<path d="M' + (X(0) + r) + ' ' + Y(0) + ' A ' + r + ' ' + r + ' 0 ' + (th > 180 ? 1 : 0) + ' 0 ' + (X(0) + r * Math.cos(e)).toFixed(1) + ' ' + (Y(0) - r * Math.sin(e)).toFixed(1) + '" fill="none" stroke="var(--ut-accent)" stroke-width="1.4"/>' + '<text class="vttick" x="' + (X(0) + 32 * Math.cos(e / 2)).toFixed(1) + '" y="' + (Y(0) - 32 * Math.sin(e / 2) + 3).toFixed(1) + '" fill="var(--ut-accent)">\u03B8</text>' : ''; },
      vecs:[ { x:ax, y:ay, c:'a', lab:'A', comp:true } ] });
    el.querySelector('[data-vt=ao]').textContent = A; el.querySelector('[data-vt=to]').textContent = th + DEG;
    a.setAttribute('aria-valuetext', A + ''); t.setAttribute('aria-valuetext', th + ' degrees');
    return quad;
  }
  draw();
  [a, t].forEach(function(s){ s.addEventListener('input', draw); s.addEventListener('change', function(){ api.say('Magnitude ' + a.value + ', angle ' + t.value + ' degrees: the vector is ' + draw() + '.'); }); });
}

/* =====================================================================
   THE TUTORIAL
   ===================================================================== */
var TUT = {
  id:'v1', title:'Vector Tutorial 1: Vector basics and components',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'What is a vector?',
    subtitle:'A vector has a size and a direction. Where it is drawn does not matter.',
    instr:'Use the figure and the rule card.',
    ruleTitle:'Vector properties', rule:PROP_RULE,
    doneMsg:'You know what a vector is and what its negative and multiples are. Next: adding vectors along a line.',
    items:[
    { tab:'Scalar or vector?', title:'Scalars and vectors',
      given:'<p>Classify each quantity.</p>',
      fields:[
        ch('The mass of a cart, 2.5 kg', [['s','scalar'],['v','vector']], 's', { fb:{ v:'Mass has no direction.' } }),
        ch('A car\u2019s velocity, 25 m/s north', [['s','scalar'],['v','vector']], 'v', { fb:{ s:'It includes a direction: north.' } }),
        ch('A car\u2019s speed, 25 m/s', [['s','scalar'],['v','vector']], 's', { fb:{ v:'Speed is the magnitude of velocity, with no direction.' } }),
        ch('The force of gravity on a book, 12 N downward', [['s','scalar'],['v','vector']], 'v'),
        ch('The time it takes to fall, 0.45 s', [['s','scalar'],['v','vector']], 's'),
        ch('The displacement of a hiker, 3 km toward the lake', [['s','scalar'],['v','vector']], 'v')
      ],
      hint:'Ask: does it make sense to say \u201Cin which direction\u201D?',
      wrap:'<p>Speed is a scalar; velocity is a vector. The difference is the direction.</p>' },
    { tab:'Equal & negative', title:'Equal vectors and the negative of a vector',
      given:'<p>Compare the five arrows in the figure.</p>', fig:FIG_EQ,
      fields:[
        ch('Which vector is equal to ' + V('A') + '?', [['B','B'],['C','C'],['D','D'],['E','E'],['none','none of them']], 'B',
          { fb:{ C:'C has the same length but points the opposite way: it is \u2212A.', D:'D points the same way, but it is half as long.', E:'E points the same way, but it is 1.5 times as long.', none:'Where an arrow is drawn does not matter: only its length and direction.' } }),
        ch('Which vector is \u2212' + V('A') + '?', [['B','B'],['C','C'],['D','D'],['E','E']], 'C', { fb:{ B:'B equals A.', D:'D points the same way as A.', E:'E points the same way as A.' } }),
        ch('Which vector is \u00BD' + V('A') + '?', [['B','B'],['C','C'],['D','D'],['E','E']], 'D'),
        ch('Which vector is 1.5' + V('A') + '?', [['B','B'],['C','C'],['D','D'],['E','E']], 'E')
      ],
      hint:'Compare the length and the direction of each arrow with A. Count grid squares.',
      wrap:'<p>B = A (same length and direction, drawn somewhere else). C = \u2212A. D = \u00BDA. E = 1.5A.</p>' },
    { tab:'Magnitude & direction', title:'The negative and multiples, in numbers',
      given:'<p class="utm">' + V('A') + ' = 5.0 m at 30\u00B0</p><p>' + DIRNOTE + '</p>',
      fields:[
        num('Magnitude of \u2212' + V('A') + ':', 5, { unit:'m', tol:1e-3, traps:[ { v:-5, tol:1e-3, msg:'A magnitude is never negative. The minus sign reverses the <b>direction</b>.' } ] }),
        ang('Direction of \u2212' + V('A') + ':', 210, { traps:[ { v:-30, atol:0.6, msg:'\u221230\u00B0 is a reflection, not the opposite direction. Opposite means adding 180\u00B0.' }, { v:150, atol:0.6, msg:'150\u00B0 is a reflection across the y axis. Opposite means adding 180\u00B0: 30\u00B0 + 180\u00B0.' }, negTrap(210) ] }),
        num('Magnitude of 3' + V('A') + ':', 15, { unit:'m', tol:1e-3 }),
        num('Magnitude of \u22122' + V('A') + ':', 10, { unit:'m', tol:1e-3, traps:[ { v:-10, tol:1e-3, msg:'The magnitude is |\u22122| \u00D7 5.0 m. Never negative.' } ] }),
        ang('Direction of \u22122' + V('A') + ':', 210, { traps:[ { v:30, atol:0.6, msg:'A negative multiple reverses the direction.' }, negTrap(210) ] })
      ],
      hint:'A negative sign in front of a vector flips its direction by 180\u00B0 and leaves its length alone.',
      wrap:'<p>\u2212A: 5.0 m at 210\u00B0. 3A: 15 m at 30\u00B0. \u22122A: 10 m at 210\u00B0.</p>' }
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Adding vectors along a line',
    subtitle:'In one dimension, a sign is enough to give the direction. Adding vectors becomes adding signed numbers.',
    instr:'Take right (or east, or downstream) as positive. Include the sign in your answers.',
    ruleTitle:'Vectors in one dimension', rule:LINE_RULE,
    doneMsg:'Signs carry the direction in one dimension. Next: vectors that point at an angle.',
    items:[
    { tab:'A walk', title:'A walk along a corridor',
      given:'<p>A student walks 5 m east, then 8 m west. East is positive.</p>',
      fig:function(){ return lineFig([[0,5,'a','A'],[5,-8,'b','B'],[0,-3,'r','R']], { min:-5, max:7, aria:'Number line. A: from 0 to +5. B: from +5 back to minus 3. R: from 0 to minus 3.', key:[['a','A = first walk'],['b','B = second walk'],['r','R = A + B']] }); },
      fields:[
        num('<i>A</i><sub><i>x</i></sub>, the first displacement:', 5, { unit:'m', tol:1e-3 }),
        num('<i>B</i><sub><i>x</i></sub>, the second displacement:', -8, { unit:'m', tol:1e-3, traps:[ { v:8, tol:1e-3, msg:'West is the negative direction: \u22128 m.' } ] }),
        num('Total displacement <i>R</i><sub><i>x</i></sub> = <i>A</i><sub><i>x</i></sub> + <i>B</i><sub><i>x</i></sub>:', -3, { unit:'m', tol:1e-3, traps:[ { v:13, tol:1e-3, msg:'You added the magnitudes. The walks are in opposite directions, so their signs differ.' }, { v:3, tol:1e-3, msg:'Keep the sign: the student ends up west of the start.' } ] }),
        num('Total distance walked (a scalar):', 13, { unit:'m', tol:1e-3, traps:[ { v:3, tol:1e-3, msg:'That is the size of the displacement. Distance counts every metre walked.' } ] })
      ],
      hint:'Write each displacement with its sign, then add.',
      wrap:'<p><b>' + V('R') + ' = \u22123 m</b>: 3 m west of the start, even though the student walked 13 m.</p>' },
    { tab:'A river', title:'A boat on a river',
      given:'<p>A boat moves at 4.0 m/s relative to the water. The river flows at 1.5 m/s. Downstream is positive.</p>',
      fields:[
        num('Velocity relative to the shore, going downstream:', 5.5, { unit:'m/s', tol:1e-3 }),
        num('Velocity relative to the shore, going upstream:', -2.5, { unit:'m/s', tol:1e-3, traps:[ { v:2.5, tol:1e-3, msg:'Going upstream, the boat moves in the negative direction: \u22124.0 + 1.5.' }, { v:-5.5, tol:1e-3, msg:'The river still flows downstream (+1.5 m/s) when the boat heads upstream.' } ] })
      ],
      hint:'Upstream: the boat\u2019s velocity is \u22124.0 m/s; the river\u2019s is still +1.5 m/s.',
      wrap:'<p>Downstream: +5.5 m/s. Upstream: \u22122.5 m/s. The river\u2019s velocity adds to the boat\u2019s either way; only the boat\u2019s sign changes.</p>' },
    { tab:'Forces', title:'Three forces along a rope',
      given:'<p>Three people pull on a box along a line: 12 N to the right, 7 N to the left, and 3 N to the left. Right is positive.</p>',
      fig:function(){ return lineFig([[0,12,'a','F\u2081'],[12,-7,'b','F\u2082'],[5,-3,'m','F\u2083'],[0,2,'r','F']], { min:-1, max:13, aria:'Number line. F1: 0 to +12. F2: from +12 back to +5. F3: from +5 back to +2. Net force: 0 to +2.', key:[['a','F<sub>1</sub>'],['b','F<sub>2</sub>'],['m','F<sub>3</sub>'],['r','net force']] }); },
      fields:[
        num('Net force:', 2, { unit:'N', tol:1e-3, traps:[ { v:22, tol:1e-3, msg:'Forces to the left are negative.' }, { v:-2, tol:1e-3, msg:'Check the sign: the 12 N pull is larger than the two left pulls together.' } ] }),
        ch('Direction of the net force:', [['r','right'],['l','left'],['n','no direction: the forces balance']], 'r')
      ],
      hint:'+12 \u2212 7 \u2212 3.',
      wrap:'<p>Net force = <b>+2 N</b>, to the right.</p>' },
    { tab:'Subtraction', title:'Subtracting vectors on a line',
      given:'<p class="utm">' + V('A') + ' = +6 m,\u2003' + V('B') + ' = \u22124 m</p>',
      fields:[
        num(V('A') + ' + ' + V('B') + ' =', 2, { unit:'m', tol:1e-3 }),
        num(V('A') + ' \u2212 ' + V('B') + ' =', 10, { unit:'m', tol:1e-3, traps:[ { v:2, tol:1e-3, msg:'Subtracting \u22124 m means adding +4 m.' } ] }),
        num(V('B') + ' \u2212 ' + V('A') + ' =', -10, { unit:'m', tol:1e-3 }),
        ch('Compare ' + V('A') + ' \u2212 ' + V('B') + ' and ' + V('B') + ' \u2212 ' + V('A') + ':', [['neg','they are negatives of each other'],['eq','they are equal']], 'neg', { fb:{ eq:'Subtraction is not commutative: B \u2212 A = \u2212(A \u2212 B).' } })
      ],
      hint:'A \u2212 B = A + (\u2212B), and \u2212B = +4 m.',
      wrap:'<p>A \u2212 B = +10 m and B \u2212 A = \u221210 m. This is exactly how a change is computed: \u0394' + V('v') + ' = ' + V('v') + '<sub>final</sub> \u2212 ' + V('v') + '<sub>initial</sub>.</p>' }
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'Components',
    subtitle:'Any vector in a plane is the sum of a vector along x and a vector along y: its components.',
    instr:'Keep three significant figures. ' + DIRNOTE,
    ruleTitle:'Resolving a vector', rule:COMP_RULE,
    doneMsg:'You can go from magnitude and direction to components and back. Last: a compact way to write components.',
    items:[
    { tab:'Quadrant I', title:'Components of a velocity',
      given:'<p class="utm"><i>v</i> = 10 m/s at \u03B8 = 30\u00B0</p>',
      fig:compFig(10, 30), figInit:compInit,
      fields:[
        num('<i>v<sub>x</sub></i> =', 10 * Math.cos(30 * R), { unit:'m/s', traps:[ { v:5, tol:2e-3, msg:'You used sin 30\u00B0. The <i>x</i> component, adjacent to \u03B8, uses cos.' }, { v:10 * Math.cos(30), tol:2e-3, msg:'Your calculator is in radian mode.' } ] }),
        num('<i>v<sub>y</sub></i> =', 5, { unit:'m/s', traps:[ { v:8.66, tol:2e-3, msg:'You used cos 30\u00B0. The <i>y</i> component, opposite to \u03B8, uses sin.' }, { v:10 * Math.sin(30), tol:2e-3, msg:'Your calculator is in radian mode.' } ] }),
        num('Check: ' + sq('<i>v<sub>x</sub></i><sup>2</sup> + <i>v<sub>y</sub></i><sup>2</sup>') + ' =', 10, { unit:'m/s', tol:2e-3, traps:[ { v:13.66, tol:5e-3, msg:'Components do not add up to the magnitude: they are at right angles. Use Pythagoras.' } ] })
      ],
      hint:'Set the sliders to 10 and 30\u00B0. The dashed arrows are the components.',
      wrap:'<p><i>v<sub>x</sub></i> = 8.66 m/s, <i>v<sub>y</sub></i> = 5.00 m/s. Their sum (13.66) is not 10: components combine by Pythagoras.</p>' },
    { tab:'Quadrant II', title:'A force in the second quadrant',
      given:'<p class="utm"><i>F</i> = 8.0 N at \u03B8 = 140\u00B0</p>',
      fig:compFig(8, 140), figInit:compInit,
      fields:[
        ch('Signs of the components:', [['mp','Fx < 0, Fy > 0'],['pp','both positive'],['pm','Fx > 0, Fy < 0'],['mm','both negative']], 'mp', { fb:{ pp:'140\u00B0 points up and to the left.', pm:'140\u00B0 points up and to the left.', mm:'140\u00B0 points up and to the left.' } }),
        num('<i>F<sub>x</sub></i> =', 8 * Math.cos(140 * R), { unit:'N', traps:[ { v:-8 * Math.cos(140 * R), tol:2e-3, msg:'Keep the sign: the force points left, so <i>F<sub>x</sub></i> &lt; 0.' } ] }),
        num('<i>F<sub>y</sub></i> =', 8 * Math.sin(140 * R), { unit:'N' })
      ],
      hint:'With \u03B8 measured from +x, the formulas give the signs automatically: cos 140\u00B0 is negative.',
      wrap:'<p><i>F<sub>x</sub></i> = \u22126.13 N, <i>F<sub>y</sub></i> = +5.14 N. Using \u03B8 from +x, cos and sin take care of the signs for you.</p>' },
    { tab:'South of east', title:'An angle given another way',
      given:'<p>A hiker walks 12 m in a direction 25\u00B0 south of east. Take east as +<i>x</i> and north as +<i>y</i>.</p>',
      fig:function(){ return VD.grid({ xmin:-2, xmax:13, ymin:-7, ymax:2, w:320, label:2,
        aria:'A displacement of 12 metres pointing to the right and slightly down, 25 degrees below the positive x axis, with dashed components.',
        vecs:[ polar(12, -25, 'a', 'd', { comp:true }) ] }); },
      fields:[
        ang('The same direction, counterclockwise from +<i>x</i> (0\u00B0 to 360\u00B0):', 335, { traps:[ { v:25, atol:0.6, msg:'25\u00B0 would be north of east. South of east is below the x axis.' }, negTrap(335, '\u221225\u00B0 is correct but clockwise. Give it between 0\u00B0 and 360\u00B0: 360\u00B0 \u2212 25\u00B0.') ] }),
        num('<i>d<sub>x</sub></i> =', 12 * Math.cos(25 * R), { unit:'m' }),
        num('<i>d<sub>y</sub></i> =', -12 * Math.sin(25 * R), { unit:'m', traps:[ { v:12 * Math.sin(25 * R), tol:2e-3, msg:'South is negative.' } ] })
      ],
      hint:'Either use \u03B8 = 335\u00B0 in the formulas, or use 25\u00B0 and put in the sign from the sketch.',
      wrap:'<p><i>d<sub>x</sub></i> = 10.9 m, <i>d<sub>y</sub></i> = \u22125.07 m. With an angle measured from another axis, a sketch tells you which component gets sin and which gets cos.</p>' },
    { tab:'Back again', title:'From components to magnitude and direction',
      given:'<p class="utm"><i>A<sub>x</sub></i> = \u22123.0 m,\u2003<i>A<sub>y</sub></i> = \u22124.0 m</p>',
      fig:function(){ return VD.grid({ xmin:-5, xmax:2, ymin:-5, ymax:1.5, w:260, maxw:260, aria:'A vector pointing down and to the left, 3 left and 4 down, in the third quadrant.', vecs:[ { x:-3, y:-4, c:'a', lab:'A', comp:true } ] }); },
      fields:[
        num('<i>A</i> =', 5, { unit:'m', tol:2e-3, traps:[ { v:-5, tol:2e-3, msg:'A magnitude is never negative.' }, { v:7, tol:2e-3, msg:'Components combine by Pythagoras, not by adding their sizes.' } ] }),
        num('Calculator: tan<sup>\u22121</sup>(<i>A<sub>y</sub></i>/<i>A<sub>x</sub></i>) =', VD.deg(Math.atan(4 / 3)), { unit:DEG, atol:0.6 }),
        ang('Actual direction of ' + V('A') + ':', 233.13, { traps:[ { v:53.13, atol:0.6, msg:'53.1\u00B0 is in quadrant I, but A points down and to the left. A<sub>x</sub> &lt; 0, so add 180\u00B0.' }, negTrap(233.13) ] })
      ],
      hint:['(\u22124)/(\u22123) = 4/3, the same as for a vector in quadrant I. The calculator cannot tell them apart.', 'The sketch shows quadrant III: add 180\u00B0 to the calculator\u2019s answer.'],
      wrap:'<p><i>A</i> = 5.0 m at <b>233.1\u00B0</b>. The calculator gives 53.1\u00B0 for both (3, 4) and (\u22123, \u22124). Always check the quadrant with a sketch.</p>' }
    ] },
  /* ================================ STAGE 4 ================================ */
  { name:'Unit-vector notation',
    subtitle:'Writing a vector as A<sub>x</sub>\u00EE + A<sub>y</sub>\u0135 packs both components into one expression.',
    instr:'Keep three significant figures. ' + DIRNOTE,
    ruleTitle:'Unit vectors', rule:UNIT_RULE,
    doneMsg:'',
    items:[
    { tab:'Reading it', title:'Reading a vector in unit-vector notation',
      given:'<p class="utm">' + V('A') + ' = (3.0' + I + ' \u2212 4.0' + J + ') m</p>',
      fig:function(){ return VD.grid({ xmin:-1, xmax:5, ymin:-5, ymax:1, w:240, aria:'A vector 3 right and 4 down, with its components.', vecs:[ { x:3, y:-4, c:'a', lab:'A', comp:true } ] }); },
      fields:[
        num('<i>A<sub>x</sub></i> =', 3, { unit:'m', tol:1e-3 }),
        num('<i>A<sub>y</sub></i> =', -4, { unit:'m', tol:1e-3, traps:[ { v:4, tol:1e-3, msg:'Keep the sign in front of ' + J + '.' } ] }),
        num('|' + V('A') + '| =', 5, { unit:'m', tol:2e-3 }),
        ang('Direction:', 306.87, { traps:[ negTrap(306.87, '\u221253.1\u00B0 is correct, measured clockwise. Give it between 0\u00B0 and 360\u00B0.'), { v:53.13, atol:0.6, msg:'The vector points down and to the right (quadrant IV).' } ] })
      ],
      hint:'The number in front of ' + I + ' is <i>A<sub>x</sub></i>; the number in front of ' + J + ' is <i>A<sub>y</sub></i>.',
      wrap:'<p>|A| = 5.0 m at 306.9\u00B0 (or 53.1\u00B0 below the +x axis).</p>' },
    { tab:'Writing it', title:'Writing a vector in unit-vector notation',
      given:'<p class="utm">' + V('B') + ' = 6.0 m at 120\u00B0</p><p>Write ' + V('B') + ' = <i>B<sub>x</sub></i>' + I + ' + <i>B<sub>y</sub></i>' + J + '.</p>',
      fig:compFig(6, 120), figInit:compInit,
      fields:[
        num('Coefficient of ' + I + ':', 6 * Math.cos(120 * R), { unit:'m', traps:[ { v:3, tol:2e-3, msg:'Check the sign: 120\u00B0 points to the left.' }, { v:5.196, tol:2e-3, msg:'That is <i>B<sub>y</sub></i>. The ' + I + ' coefficient is <i>B<sub>x</sub></i> = <i>B</i> cos \u03B8.' } ] }),
        num('Coefficient of ' + J + ':', 6 * Math.sin(120 * R), { unit:'m' })
      ],
      hint:'The coefficients are just the components.',
      wrap:'<p>' + V('B') + ' = (\u22123.00' + I + ' + 5.20' + J + ') m.</p>' },
    { tab:'Unit vector', title:'The unit vector along a direction',
      given:'<p class="utm">' + V('A') + ' = 3' + I + ' + 4' + J + '</p>',
      fields:[
        num('|' + V('A') + '| =', 5, { tol:2e-3 }),
        num('Coefficient of ' + I + ' in ' + VD.hat('A') + ' = ' + V('A') + '/|' + V('A') + '|:', 0.6, { tol:2e-3 }),
        num('Coefficient of ' + J + ':', 0.8, { tol:2e-3 }),
        num('Magnitude of ' + VD.hat('A') + ':', 1, { tol:2e-3, traps:[ { v:1.4, tol:2e-3, msg:'Components combine by Pythagoras: \u221A(0.6\u00B2 + 0.8\u00B2).' } ] })
      ],
      hint:'Divide each component by the magnitude.',
      wrap:'<p>' + VD.hat('A') + ' = 0.6' + I + ' + 0.8' + J + ': same direction as A, length 1. Its components are cos \u03B8 and sin \u03B8.</p>' },
    { tab:'3D', title:'A vector in three dimensions',
      given:'<p class="utm">' + V('C') + ' = 2' + I + ' \u2212 3' + J + ' + 6' + K + ' (m)</p>',
      fields:[
        num('<i>C<sub>z</sub></i> =', 6, { unit:'m', tol:1e-3 }),
        num('|' + V('C') + '| =', 7, { unit:'m', tol:2e-3, traps:[ { v:5, tol:2e-3, msg:'Include all three components: 4 + 9 + 36.' }, { v:Math.sqrt(31), tol:2e-3, msg:'Square each component, including the negative one: (\u22123)\u00B2 = +9.' } ] })
      ],
      hint:'|C| = \u221A(<i>C<sub>x</sub></i><sup>2</sup> + <i>C<sub>y</sub></i><sup>2</sup> + <i>C<sub>z</sub></i><sup>2</sup>), with all three components.',
      wrap:'<p>|C| = \u221A(4 + 9 + 36) = <b>7 m</b>. Unit-vector notation works the same way in three dimensions, which is why physicists prefer it.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
