/* =====================================================================
   VECTOR TUTORIAL 3 — MULTIPLYING VECTORS  (vec-tut-3.js)
   Load after unc-tut-core.js and vec-tut-draw.js.
   Stage 1: the scalar (dot) product
   Stage 2: the vector (cross) product
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, VD = window.VD; if (!U || !VD) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq, V = VD.v, I = VD.hat('i'), J = VD.hat('j'), K = VD.hat('k');
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
var R = Math.PI / 180, DEG = '\u00B0', DOT = ' \u00B7 ', CRS = ' \u00D7 ';
var UV = [['i','\u00EE'],['-i','\u2212\u00EE'],['j','\u0135'],['-j','\u2212\u0135'],['k','k\u0302'],['-k','\u2212k\u0302'],['0','0 (the zero vector)']];

/* =====================================================================
   RULE CARDS
   ===================================================================== */
var DOT_RULE =
  '<p>The <b>scalar product</b> (dot product) of two vectors is a <b>number</b>:</p>'
  + EQ(V('A') + DOT + V('B') + ' = <i>AB</i> cos \u03C6')
  + '<p>where \u03C6 is the angle between them (tail to tail). It is <i>A</i> times the part of ' + V('B') + ' along ' + V('A') + '.</p>'
  + '<ul><li>\u03C6 &lt; 90\u00B0: positive. \u03C6 = 90\u00B0: zero. \u03C6 &gt; 90\u00B0: negative.</li>'
  + '<li>' + I + DOT + I + ' = ' + J + DOT + J + ' = ' + K + DOT + K + ' = 1;\u2003' + I + DOT + J + ' = ' + J + DOT + K + ' = ' + K + DOT + I + ' = 0</li></ul>'
  + '<p>So, in components:</p>'
  + EQ(V('A') + DOT + V('B') + ' = <i>A<sub>x</sub>B<sub>x</sub></i> + <i>A<sub>y</sub>B<sub>y</sub></i> + <i>A<sub>z</sub>B<sub>z</sub></i>')
  + '<p>Order does not matter: ' + V('A') + DOT + V('B') + ' = ' + V('B') + DOT + V('A') + '.</p>';
var CROSS_RULE =
  '<p>The <b>vector product</b> (cross product) is a <b>vector</b>, perpendicular to both ' + V('A') + ' and ' + V('B') + ':</p>'
  + EQ('|' + V('A') + CRS + V('B') + '| = <i>AB</i> sin \u03C6\u2003(0 \u2264 \u03C6 \u2264 180\u00B0)')
  + '<p>That is the area of the parallelogram the two vectors span.</p>'
  + '<p><b>Direction: right-hand rule.</b> Point your fingers along ' + V('A') + ', curl them toward ' + V('B') + ': your thumb gives ' + V('A') + CRS + V('B') + '.</p>'
  + '<ul><li>' + V('B') + CRS + V('A') + ' = \u2212' + V('A') + CRS + V('B') + ' (order matters).</li>'
  + '<li>' + I + CRS + J + ' = ' + K + ',\u2003' + J + CRS + K + ' = ' + I + ',\u2003' + K + CRS + I + ' = ' + J + ';\u2003' + I + CRS + I + ' = 0.</li></ul>'
  + '<p>In components:</p>'
  + EQ(V('A') + CRS + V('B') + ' = (<i>A<sub>y</sub>B<sub>z</sub></i> \u2212 <i>A<sub>z</sub>B<sub>y</sub></i>)' + I)
  + EQ('\u2003+ (<i>A<sub>z</sub>B<sub>x</sub></i> \u2212 <i>A<sub>x</sub>B<sub>z</sub></i>)' + J)
  + EQ('\u2003+ (<i>A<sub>x</sub>B<sub>y</sub></i> \u2212 <i>A<sub>y</sub>B<sub>x</sub></i>)' + K)
  + '<p>For two vectors in the <i>xy</i> plane, only the ' + K + ' term survives.</p>';

/* =====================================================================
   FIGURES
   ===================================================================== */
/* dot product: A along +x (length 4), B of length 3 at an adjustable angle; the projection of B on A */
function dotFig(){
  return '<div data-vt="g"></div>'
    + '<div class="utfigctl"><label><span>Angle \u03C6 between ' + V('A') + ' and ' + V('B') + '</span> <output data-vt="o"></output></label><input type="range" data-vt="s" min="0" max="180" step="5" value="60"></div>'
    + '<p class="utfigcap" data-vt="c"></p>';
}
function dotInit(el, api){
  var s = el.querySelector('[data-vt=s]'), g = el.querySelector('[data-vt=g]'), c = el.querySelector('[data-vt=c]');
  if (api.st.a !== undefined) s.value = api.st.a;
  function draw(){
    var a = +s.value; api.st.a = a;
    var bx = 3 * Math.cos(a * R), by = 3 * Math.sin(a * R);
    var sign = a < 90 ? 'positive: the projection of B points along A' : a === 90 ? 'zero: B has no part along A' : 'negative: the projection of B points opposite to A';
    g.innerHTML = VD.grid({ xmin:-4, xmax:5, ymin:-1, ymax:3.6, w:300, noTicks:true,
      aria:'A, length 4, along the x axis. B, length 3, at ' + a + ' degrees to A. The dot product is ' + sign + '.',
      extra:function(X, Y){
        var o = '<line x1="' + X(bx) + '" y1="' + Y(by) + '" x2="' + X(bx) + '" y2="' + Y(0) + '" stroke="var(--ut-muted)" stroke-dasharray="3 3"/>';
        if (Math.abs(bx) > 0.05) o += '<line x1="' + X(0) + '" y1="' + (Y(0) + 6) + '" x2="' + X(bx) + '" y2="' + (Y(0) + 6) + '" stroke="var(--vt-m)" stroke-width="5" stroke-opacity=".8"/>'
          + '<text class="vttick" x="' + X(bx / 2) + '" y="' + (Y(0) + 20) + '" text-anchor="middle" fill="var(--vt-m)">B cos \u03C6</text>';
        return o;
      },
      vecs:[{ x:4, y:0, c:'a', lab:'A', lo:-14 }, { x:bx, y:by, c:'b', lab:'B' }] });
    el.querySelector('[data-vt=o]').textContent = a + DEG; s.setAttribute('aria-valuetext', a + ' degrees');
    c.textContent = 'The pink bar is the part of B along A. A \u00B7 B is ' + sign + '.';
    return 'Angle ' + a + ' degrees. The dot product is ' + sign + '.';
  }
  draw();
  s.addEventListener('input', draw);
  s.addEventListener('change', function(){ api.say(draw()); });
}
/* cross product: A along +x (length 4), B (length 3) at an adjustable angle; shaded parallelogram */
function crossFig(){
  return '<div data-vt="g"></div>'
    + '<div class="utfigctl"><label><span>Direction of ' + V('B') + ', measured from ' + V('A') + '</span> <output data-vt="o"></output></label><input type="range" data-vt="s" min="0" max="360" step="15" value="30"></div>'
    + '<p class="utfigcap" data-vt="c"></p>';
}
function crossInit(el, api){
  var s = el.querySelector('[data-vt=s]'), g = el.querySelector('[data-vt=g]'), c = el.querySelector('[data-vt=c]');
  if (api.st.a !== undefined) s.value = api.st.a;
  function draw(){
    var a = +s.value % 360; api.st.a = +s.value;
    var bx = 3 * Math.cos(a * R), by = 3 * Math.sin(a * R), sn = Math.sin(a * R), area = 12 * Math.abs(sn);
    var dir = Math.abs(sn) < 1e-6 ? 'zero: A and B are parallel or antiparallel' : sn > 0 ? 'out of the page (+k)' : 'into the page (\u2212k)';
    g.innerHTML = VD.grid({ xmin:-4, xmax:8, ymin:-3.6, ymax:3.6, w:300, noTicks:true,
      aria:'A along x; B at ' + a + ' degrees from A. Shaded parallelogram of area ' + area.toFixed(1) + '. A cross B points ' + dir + '.',
      extra:function(X, Y){
        var o = '<polygon points="' + X(0) + ',' + Y(0) + ' ' + X(4) + ',' + Y(0) + ' ' + X(4 + bx) + ',' + Y(by) + ' ' + X(bx) + ',' + Y(by) + '" fill="var(--vt-m)" fill-opacity=".22" stroke="var(--vt-m)" stroke-dasharray="4 3"/>';
        var cx = X(6.6), cy = Y(2.6);
        if (Math.abs(sn) > 1e-6) {
          o += '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="none" stroke="var(--vt-r)" stroke-width="2"/>';
          o += sn > 0 ? '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="var(--vt-r)"/>' : '<path d="M' + (cx - 8) + ' ' + (cy - 8) + ' L' + (cx + 8) + ' ' + (cy + 8) + ' M' + (cx + 8) + ' ' + (cy - 8) + ' L' + (cx - 8) + ' ' + (cy + 8) + '" stroke="var(--vt-r)" stroke-width="2"/>';
          o += '<text class="vttick" x="' + cx + '" y="' + (cy + 26) + '" text-anchor="middle" fill="var(--vt-r)">A\u00D7B ' + (sn > 0 ? 'out' : 'in') + '</text>';
        }
        return o;
      },
      vecs:[{ x:4, y:0, c:'a', lab:'A', lo:-14 }, { x:bx, y:by, c:'b', lab:'B' }] });
    el.querySelector('[data-vt=o]').textContent = a + DEG; s.setAttribute('aria-valuetext', a + ' degrees');
    c.textContent = 'Shaded area = |A \u00D7 B|. Symbol: \u2299 means out of the page, \u2297 means into the page. A \u00D7 B is ' + dir + '.';
    return 'B at ' + a + ' degrees from A. A cross B is ' + dir + '.';
  }
  draw();
  s.addEventListener('input', draw);
  s.addEventListener('change', function(){ api.say(draw()); });
}
/* the i -> j -> k cycle */
function cycleFig(){
  VD.style();
  var pts = { i:[150, 30], j:[240, 170], k:[60, 170] }, s = '';
  s += '<path d="M168 40 Q235 80 236 148" fill="none" stroke="var(--vt-r)" stroke-width="2.5"/><polygon points="236,158 229,143 243,143" fill="var(--vt-r)"/>';
  s += '<path d="M222 182 Q150 214 80 182" fill="none" stroke="var(--vt-r)" stroke-width="2.5"/><polygon points="70,178 84,174 81,189" fill="var(--vt-r)"/>';
  s += '<path d="M62 150 Q66 80 130 40" fill="none" stroke="var(--vt-r)" stroke-width="2.5"/><polygon points="139,35 127,47 122,35" fill="var(--vt-r)"/>';
  Object.keys(pts).forEach(function(k){ s += '<circle cx="' + pts[k][0] + '" cy="' + pts[k][1] + '" r="18" fill="var(--ut-panel)" stroke="var(--ut-text)"/><text class="vtlab" x="' + pts[k][0] + '" y="' + (pts[k][1] + 6) + '" text-anchor="middle" fill="var(--ut-text)" font-style="normal">' + k + '\u0302</text>'; });
  s += '<text class="vttick" x="150" y="118" text-anchor="middle">with the arrows: +</text><text class="vttick" x="150" y="132" text-anchor="middle">against the arrows: \u2212</text>';
  return '<svg viewBox="0 0 300 215" role="img" aria-label="A cycle diagram: i, then j, then k, then back to i. Crossing two unit vectors in the direction of the arrows gives the third, positive; against the arrows gives the third, negative.">' + s + '</svg>';
}

/* ---------- numbers ---------- */
var cr = [2*2 - (-1)*(-1), (-1)*3 - 1*2, 1*(-1) - 2*3];

/* =====================================================================
   THE TUTORIAL
   ===================================================================== */
var TUT = {
  id:'v3', title:'Vector Tutorial 3: Multiplying vectors',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'The scalar (dot) product',
    subtitle:'Multiplying two vectors to get a number: how much of one vector points along the other.',
    instr:'Keep three or four significant figures.',
    ruleTitle:'Scalar product', rule:DOT_RULE,
    doneMsg:'The dot product turns two vectors into a number. Next: the cross product, which turns them into a new vector.',
    items:[
    { tab:'Definition', title:'A \u00B7 B = AB cos \u03C6',
      given:'<p class="utm"><i>A</i> = 4.0,\u2003<i>B</i> = 3.0</p><p>Use the slider to change the angle between them.</p>',
      fig:dotFig, figInit:dotInit,
      fields:[
        num(V('A') + DOT + V('B') + ' when \u03C6 = 60\u00B0:', 6, { tol:2e-3, traps:[ { v:12 * Math.sin(60 * R), tol:3e-3, msg:'The dot product uses cos \u03C6.' }, { v:12 * Math.cos(60), tol:3e-3, msg:'Your calculator is in radian mode.' } ] }),
        num('when \u03C6 = 90\u00B0:', 0, { atol:1e-3 }),
        num('when \u03C6 = 150\u00B0:', 12 * Math.cos(150 * R), { tol:2e-3, traps:[ { v:-12 * Math.cos(150 * R), tol:3e-3, msg:'Beyond 90\u00B0, cos \u03C6 is negative, and so is the dot product.' } ] }),
        ch('The largest possible value of ' + V('A') + DOT + V('B') + ' is reached when\u2026', [['0','\u03C6 = 0\u00B0 (parallel)'],['90','\u03C6 = 90\u00B0'],['180','\u03C6 = 180\u00B0']], '0', { fb:{ '90':'At 90\u00B0 the dot product is zero.', '180':'At 180\u00B0 it is the most negative.' } })
      ],
      hint:'Watch the pink bar (B cos \u03C6) as you move the slider. A \u00B7 B = A \u00D7 (pink bar).',
      wrap:'<p>6.00, 0 and \u221210.4. The dot product measures how much the vectors point the same way: positive, zero (perpendicular), or negative.</p>' },
    { tab:'Components', title:'Dot product from components',
      given:'<p class="utm">' + V('A') + ' = 2' + I + ' + 3' + J + ',\u2003' + V('B') + ' = 4' + I + ' \u2212 ' + J + '</p>',
      fields:[
        num(I + DOT + I + ' =', 1, { tol:1e-3, traps:[ { v:0, atol:1e-3, msg:'A unit vector is parallel to itself: cos 0\u00B0 = 1.' } ] }),
        num(I + DOT + J + ' =', 0, { atol:1e-3, traps:[ { v:1, tol:1e-3, msg:I + ' and ' + J + ' are perpendicular: cos 90\u00B0 = 0.' } ] }),
        num(V('A') + DOT + V('B') + ' =', 5, { tol:1e-3, traps:[ { v:11, tol:1e-3, msg:'The y components are 3 and \u22121: their product is \u22123.' } ] }),
        num(V('B') + DOT + V('A') + ' =', 5, { tol:1e-3, traps:[ { v:-5, tol:1e-3, msg:'The dot product does not depend on the order.' } ] })
      ],
      hint:'Multiply matching components and add: <i>A<sub>x</sub></i><i>B<sub>x</sub></i> + <i>A<sub>y</sub></i><i>B<sub>y</sub></i> is the shortcut that the cross terms (' + I + DOT + J + ' = 0) leave behind.',
      wrap:'<p>' + V('A') + DOT + V('B') + ' = (2)(4) + (3)(\u22121) = <b>5</b>. Expanding the product term by term, only ' + I + DOT + I + ' and ' + J + DOT + J + ' survive.</p>' },
    { tab:'Angle between', title:'Finding the angle between two vectors',
      given:'<p class="utm">' + V('A') + ' = 3' + I + ' + 4' + J + ',\u2003' + V('B') + ' = 5' + I + ' \u2212 12' + J + '</p>',
      fields:[
        num(V('A') + DOT + V('B') + ' =', -33, { tol:1e-3, traps:[ { v:63, tol:1e-3, msg:'(4)(\u221212) = \u221248.' } ] }),
        num('|' + V('A') + '| =', 5, { tol:2e-3 }), num('|' + V('B') + '| =', 13, { tol:2e-3 }),
        num('cos \u03C6 = ' + V('A') + DOT + V('B') + '/(<i>AB</i>) =', -33 / 65, { tol:3e-3 }),
        num('\u03C6 =', VD.deg(Math.acos(-33 / 65)), { unit:DEG, atol:0.6, traps:[ { v:VD.deg(Math.acos(33 / 65)), atol:0.6, msg:'Keep the minus sign: the dot product is negative, so the angle is more than 90\u00B0.' } ] })
      ],
      hint:'Rearrange A \u00B7 B = AB cos \u03C6 for cos \u03C6. Unlike tan\u207B\u00B9, cos\u207B\u00B9 gives the right angle between 0\u00B0 and 180\u00B0 automatically.',
      wrap:'<p>cos \u03C6 = \u221233/65, so <b>\u03C6 = 120.5\u00B0</b>. This is the standard way to find the angle between two vectors given in components.</p>' },
    { tab:'Work', title:'Work: the dot product in physics',
      given:'<p>Work done by a constant force: <span class="utm"><i>W</i> = ' + V('F') + DOT + V('d') + '</span>.</p>',
      fields:[
        num('A 20 N pull at 30\u00B0 above the horizontal drags a sled 5.0 m along level ground. <i>W</i> =', 100 * Math.cos(30 * R), { unit:'J', traps:[ { v:100, tol:2e-3, msg:'Only the part of the force along the motion does work: multiply by cos 30\u00B0.' }, { v:50, tol:2e-3, msg:'Use cos 30\u00B0, not sin 30\u00B0: the angle is measured from the direction of motion.' } ] }),
        num(V('F') + ' = (3' + I + ' + 4' + J + ') N acts during a displacement ' + V('d') + ' = (2' + I + ' \u2212 ' + J + ') m. <i>W</i> =', 2, { unit:'J', tol:1e-3, traps:[ { v:10, tol:1e-3, msg:'(4)(\u22121) = \u22124.' } ] }),
        num('For which value of <i>b</i> is (2' + I + ' + 3' + J + ') perpendicular to (6' + I + ' + <i>b</i>' + J + ')?', -4, { tol:1e-3, traps:[ { v:4, tol:1e-3, msg:'Perpendicular means the dot product is zero: 12 + 3b = 0.' } ] })
      ],
      hint:'Perpendicular vectors have a dot product of zero.',
      wrap:'<p>86.6 J and 2 J. A zero dot product is the quickest test for perpendicular vectors: here b = \u22124.</p>' }
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'The vector (cross) product',
    subtitle:'Multiplying two vectors to get a new vector, perpendicular to both.',
    instr:'Keep three significant figures. Use the right-hand rule for directions.',
    ruleTitle:'Vector product', rule:CROSS_RULE,
    doneMsg:'',
    items:[
    { tab:'Magnitude', title:'|A \u00D7 B| = AB sin \u03C6',
      given:'<p class="utm"><i>A</i> = 4.0,\u2003<i>B</i> = 3.0</p><p>Use the slider to turn ' + V('B') + '. A and B lie in the plane of the page.</p>',
      fig:crossFig, figInit:crossInit,
      fields:[
        num('|' + V('A') + CRS + V('B') + '| when \u03C6 = 30\u00B0:', 6, { tol:2e-3, traps:[ { v:12 * Math.cos(30 * R), tol:3e-3, msg:'The cross product uses sin \u03C6.' } ] }),
        num('when \u03C6 = 90\u00B0:', 12, { tol:2e-3 }),
        num('when \u03C6 = 180\u00B0:', 0, { atol:1e-3 }),
        ch('With B at 30\u00B0 from A (counterclockwise), ' + V('A') + CRS + V('B') + ' points\u2026', [['out','out of the page'],['in','into the page'],['plane','in the plane of the page']], 'out',
          { fb:{ in:'Fingers along A, curl toward B (counterclockwise as seen from the front): the thumb points toward you.', plane:'The cross product is perpendicular to both A and B, so it cannot lie in their plane.' } }),
        ch('With B at 210\u00B0 from A, ' + V('A') + CRS + V('B') + ' points\u2026', [['out','out of the page'],['in','into the page']], 'in', { fb:{ out:'Turning from A to B the short way is now clockwise: the thumb points into the page.' } })
      ],
      hint:'The shaded parallelogram\u2019s area is |A \u00D7 B|. Try 30\u00B0, 90\u00B0, 180\u00B0 and 210\u00B0.',
      wrap:'<p>6.00, 12.0 and 0: the cross product is largest for perpendicular vectors and zero for parallel ones, the opposite of the dot product.</p>' },
    { tab:'Unit vectors', title:'Cross products of unit vectors',
      given:'<p>Use the cycle: crossing two unit vectors in the direction of the arrows gives the third with a + sign; against the arrows, a \u2212 sign.</p>',
      fig:cycleFig,
      fields:[
        ch(I + CRS + J + ' =', UV, 'k', { fb:{ '-k':'i \u2192 j follows the arrows: positive.' } }),
        ch(J + CRS + I + ' =', UV, '-k', { fb:{ k:'Order matters: j \u00D7 i = \u2212(i \u00D7 j).' } }),
        ch(J + CRS + K + ' =', UV, 'i'),
        ch(I + CRS + K + ' =', UV, '-j', { fb:{ j:'i \u2192 k goes against the arrows: negative.' } }),
        ch(K + CRS + K + ' =', UV, '0', { fb:{ k:'A vector is parallel to itself: sin 0\u00B0 = 0.', '1':'' } })
      ],
      hint:'i \u2192 j \u2192 k \u2192 i. Following the arrows: +. Against: \u2212. A vector crossed with itself: 0.',
      wrap:'<p>' + I + CRS + J + ' = ' + K + ', ' + J + CRS + I + ' = \u2212' + K + ', ' + J + CRS + K + ' = ' + I + ', ' + I + CRS + K + ' = \u2212' + J + ', ' + K + CRS + K + ' = 0.</p>' },
    { tab:'2D components', title:'Cross product of two vectors in the xy plane',
      given:'<p class="utm">' + V('A') + ' = 2' + I + ' + 3' + J + ',\u2003' + V('B') + ' = \u2212' + I + ' + 4' + J + '</p>',
      fig:function(){ return VD.grid({ xmin:-2, xmax:4, ymin:-1, ymax:8, w:200, maxw:210, aria:'A from the origin to (2, 3); B from the origin to (minus 1, 4); the parallelogram they span, shaded.',
        extra:function(X, Y){ return '<polygon points="' + X(0) + ',' + Y(0) + ' ' + X(2) + ',' + Y(3) + ' ' + X(1) + ',' + Y(7) + ' ' + X(-1) + ',' + Y(4) + '" fill="var(--vt-m)" fill-opacity=".2" stroke="var(--vt-m)" stroke-dasharray="4 3"/>'; },
        vecs:[{ x:2, y:3, c:'a', lab:'A', lo:-12 }, { x:-1, y:4, c:'b', lab:'B' }] }); },
      fields:[
        num('<i>z</i> component of ' + V('A') + CRS + V('B') + ' = <i>A<sub>x</sub>B<sub>y</sub></i> \u2212 <i>A<sub>y</sub>B<sub>x</sub></i> =', 11, { tol:1e-3, traps:[ { v:5, tol:1e-3, msg:'<i>A<sub>y</sub></i><i>B<sub>x</sub></i> = (3)(\u22121) = \u22123, and subtracting it gives +3: 8 \u2212 (\u22123).' }, { v:-11, tol:1e-3, msg:'That is B \u00D7 A. Use <i>A<sub>x</sub></i><i>B<sub>y</sub></i> \u2212 <i>A<sub>y</sub></i><i>B<sub>x</sub></i> in that order.' } ] }),
        num('<i>z</i> component of ' + V('B') + CRS + V('A') + ' =', -11, { tol:1e-3 }),
        num('Area of the parallelogram spanned by ' + V('A') + ' and ' + V('B') + ':', 11, { tol:1e-3, traps:[ { v:-11, tol:1e-3, msg:'An area is the magnitude: never negative.' } ] }),
        num('Area of the triangle with sides ' + V('A') + ' and ' + V('B') + ':', 5.5, { tol:1e-3 })
      ],
      hint:'Only the ' + K + ' term survives for vectors in the xy plane: (<i>A<sub>x</sub></i><i>B<sub>y</sub></i> \u2212 <i>A<sub>y</sub></i><i>B<sub>x</sub></i>)' + K + '.',
      wrap:'<p>' + V('A') + CRS + V('B') + ' = 11' + K + ': out of the page, as the right-hand rule says (B is counterclockwise from A). The shaded area is 11.</p>' },
    { tab:'3D', title:'A full three-dimensional cross product',
      given:'<p class="utm">' + V('A') + ' = ' + I + ' + 2' + J + ' \u2212 ' + K + ',\u2003' + V('B') + ' = 3' + I + ' \u2212 ' + J + ' + 2' + K + '</p><p>Find ' + V('C') + ' = ' + V('A') + CRS + V('B') + '.</p>',
      fields:[
        num('<i>C<sub>x</sub></i> = <i>A<sub>y</sub>B<sub>z</sub></i> \u2212 <i>A<sub>z</sub>B<sub>y</sub></i> =', cr[0], { tol:1e-3, traps:[ { v:5, tol:1e-3, msg:'A<sub>z</sub>B<sub>y</sub> = (\u22121)(\u22121) = +1, so <i>C<sub>x</sub></i> = 4 \u2212 1.' } ] }),
        num('<i>C<sub>y</sub></i> = <i>A<sub>z</sub>B<sub>x</sub></i> \u2212 <i>A<sub>x</sub>B<sub>z</sub></i> =', cr[1], { tol:1e-3, traps:[ { v:5, tol:1e-3, msg:'Watch the order in the y term: A<sub>z</sub>B<sub>x</sub> \u2212 A<sub>x</sub>B<sub>z</sub>, not the reverse.' } ] }),
        num('<i>C<sub>z</sub></i> = <i>A<sub>x</sub>B<sub>y</sub></i> \u2212 <i>A<sub>y</sub>B<sub>x</sub></i> =', cr[2], { tol:1e-3 }),
        num('Check: ' + V('A') + DOT + V('C') + ' =', 0, { atol:1e-3, miss:'The cross product is perpendicular to A, so A \u00B7 C must be 0. Recheck your components.' }),
        num('Check: ' + V('B') + DOT + V('C') + ' =', 0, { atol:1e-3, miss:'The cross product is perpendicular to B, so B \u00B7 C must be 0. Recheck your components.' })
      ],
      hint:['Each component uses the other two coordinates. The pattern cycles x \u2192 y \u2192 z.', 'Check with dot products: C must be perpendicular to both.'],
      wrap:'<p>' + V('C') + ' = 3' + I + ' \u2212 5' + J + ' \u2212 7' + K + '. Both dot-product checks give 0: a quick way to catch sign errors.</p>' },
    { tab:'Torque', title:'Torque: the cross product in physics',
      given:'<p>A wrench: the force is applied at <span class="utm">' + V('r') + ' = 0.30' + I + ' m</span> from the bolt, with <span class="utm">' + V('F') + ' = (20' + I + ' + 40' + J + ') N</span>. Torque: <span class="utm">' + V('\u03C4') + ' = ' + V('r') + CRS + V('F') + '</span>.</p>',
      fields:[
        num('<i>\u03C4<sub>z</sub></i> =', 12, { unit:'N\u00B7m', tol:1e-3, traps:[ { v:6, tol:1e-3, msg:'Only the part of F perpendicular to r (40 N) gives torque: (0.30)(40).' }, { v:-12, tol:1e-3, msg:'Order matters: r \u00D7 F, not F \u00D7 r.' } ] }),
        ch('Which part of the force produces no torque?', [['x','the 20 N along r'],['y','the 40 N perpendicular to r']], 'x', { fb:{ y:'A force along the wrench (parallel to r) only pulls on the bolt: sin 0\u00B0 = 0.' } }),
        ch('Seen from the front (+z toward you), the bolt turns\u2026', [['ccw','counterclockwise'],['cw','clockwise']], 'ccw', { fb:{ cw:'+' + K + ' torque means counterclockwise, seen from the +z side (right-hand rule).' } })
      ],
      hint:'r \u00D7 F = (0.30' + I + ') \u00D7 (20' + I + ' + 40' + J + ') = 6 (' + I + CRS + I + ') + 12 (' + I + CRS + J + ').',
      wrap:'<p>' + V('\u03C4') + ' = 12' + K + ' N\u00B7m: counterclockwise. The ' + I + CRS + I + ' term vanishes: pulling along the wrench does not turn the bolt.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
