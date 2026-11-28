/* =====================================================================
   VECTOR TUTORIAL 2 — ADDING VECTORS  (vec-tut-2.js)
   Load after unc-tut-core.js and vec-tut-draw.js.
   Stage 1: graphically (tip-to-tail, commutative, subtraction, three vectors)
   Stage 2: algebraically (components, unit vectors, applications)
   Directions are measured counterclockwise from the +x axis, 0° to 360°.
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, VD = window.VD; if (!U || !VD) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq, V = VD.v, I = VD.hat('i'), J = VD.hat('j');
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function ang(prompt, ans, o){ o = o || {}; o.atol = o.atol || 0.6; o.unit = '\u00B0'; return num(prompt, ans, o); }
function negTrap(a){ return { v:a - 360, atol:0.6, msg:'That is the same direction measured clockwise. Add 360\u00B0 to give it between 0\u00B0 and 360\u00B0.' }; }
var R = Math.PI / 180, DEG = '\u00B0';
var DIRNOTE = 'Directions: counterclockwise from +<i>x</i>, 0\u00B0 to 360\u00B0.';
var QUAD = 'Use tan<sup>\u22121</sup>(<i>R<sub>y</sub></i>/<i>R<sub>x</sub></i>), then check the quadrant: if <i>R<sub>x</sub></i> &lt; 0, add 180\u00B0.';
var ADDMAG = 'Magnitudes do not add unless the vectors are parallel. Find the components of the sum first.';

/* =====================================================================
   RULE CARDS
   ===================================================================== */
var GRAPH_RULE =
  '<p><b>Tip-to-tail.</b> To add ' + V('A') + ' + ' + V('B') + ': draw ' + V('A') + ', then draw ' + V('B') + ' starting at the head (tip) of ' + V('A') + '. The sum ' + V('R') + ' goes from the tail of ' + V('A') + ' to the head of ' + V('B') + '.</p>'
  + '<ul><li>Moving a vector without turning or stretching it does not change it.</li>'
  + '<li>Order does not matter: ' + V('A') + ' + ' + V('B') + ' = ' + V('B') + ' + ' + V('A') + ' (the two orders form a parallelogram).</li>'
  + '<li>' + V('A') + ' \u2212 ' + V('B') + ' = ' + V('A') + ' + (\u2212' + V('B') + '): flip ' + V('B') + ', then add tip-to-tail.</li>'
  + '<li>Any number of vectors: keep going tip-to-tail; ' + V('R') + ' closes the chain.</li></ul>';
var ALG_RULE =
  '<p>Add the vectors component by component:</p>'
  + EQ('<i>R<sub>x</sub></i> = <i>A<sub>x</sub></i> + <i>B<sub>x</sub></i> + \u2026,\u2003<i>R<sub>y</sub></i> = <i>A<sub>y</sub></i> + <i>B<sub>y</sub></i> + \u2026')
  + '<p>In unit-vector notation, collect the ' + I + ' terms and the ' + J + ' terms:</p>'
  + EQ('(<i>A<sub>x</sub></i>' + I + ' + <i>A<sub>y</sub></i>' + J + ') + (<i>B<sub>x</sub></i>' + I + ' + <i>B<sub>y</sub></i>' + J + ') = (<i>A<sub>x</sub></i> + <i>B<sub>x</sub></i>)' + I + ' + (<i>A<sub>y</sub></i> + <i>B<sub>y</sub></i>)' + J)
  + '<p>Then <i>R</i> = ' + sq('<i>R<sub>x</sub></i><sup>2</sup> + <i>R<sub>y</sub></i><sup>2</sup>') + ' and tan \u03B8 = <i>R<sub>y</sub></i>/<i>R<sub>x</sub></i> (check the quadrant).</p>'
  + '<p><b>Magnitudes do not add</b> unless the vectors are parallel: components do.</p>';

/* =====================================================================
   INTERACTIVE TIP-TO-TAIL FIGURE
   cfg = { box:[xmin,xmax,ymin,ymax], vecs:[{x,y,c,lab}], flip:index (optional),
           orders:[[0,1],[1,0]] (optional, to compare two orders) }
   ===================================================================== */
function tipFig(cfg){
  return function(){
    var b = '<div data-vt="g"></div><div class="vtrow">';
    if (cfg.flip !== undefined) b += '<button type="button" class="utbtn" data-vt="flip" aria-pressed="false">Flip ' + cfg.vecs[cfg.flip].lab + ' to \u2212' + cfg.vecs[cfg.flip].lab + '</button>';
    if (cfg.orders) cfg.orders.forEach(function(o, k){ b += '<button type="button" class="utbtn" data-vt="o' + k + '" aria-pressed="false">' + o.map(function(i){ return cfg.vecs[i].lab; }).join(' then ') + ', tip-to-tail</button>'; });
    else b += '<button type="button" class="utbtn" data-vt="tip" aria-pressed="false">Place tip-to-tail</button>';
    b += '<button type="button" class="utbtn" data-vt="res" aria-pressed="false">Draw the resultant R</button><button type="button" class="utbtn" data-vt="reset">Reset</button></div>';
    return b + VD.key(cfg.vecs.map(function(v){ return [v.c, v.lab]; }).concat([['r', 'R (resultant)']])) + '<p class="utfigcap">Read components by counting grid squares.</p>';
  };
}
function tipInit(cfg){
  return function(el, api){
    var st = api.st; if (!st.init) { st.init = 1; st.flip = false; st.order = null; st.res = false; st.t = 0; }
    var g = el.querySelector('[data-vt=g]'), anim = null;
    function vlist(){ return cfg.vecs.map(function(v, i){ var f = st.flip && i === cfg.flip; return { x:f ? -v.x : v.x, y:f ? -v.y : v.y, c:v.c, lab:(f ? '\u2212' : '') + v.lab }; }); }
    function order(){ return st.order === null ? null : (cfg.orders ? cfg.orders[st.order] : cfg.vecs.map(function(v, i){ return i; })); }
    function draw(){
      var vs = vlist(), ord = order(), list = [], t = st.t, ext = [], desc = [];
      if (cfg.orders && st.order !== null) { /* show the other order faintly */
        cfg.orders.forEach(function(o, k){ if (k === st.order || !st.both) return; var x = 0, y = 0; o.forEach(function(i){ list.push({ x0:x, y0:y, x:vs[i].x, y:vs[i].y, c:vs[i].c, dash:true, thin:true }); x += vs[i].x; y += vs[i].y; }); });
      }
      var x = 0, y = 0;
      if (ord) ord.forEach(function(i){ var v = vs[i], x0 = x * t, y0 = y * t; list.push({ x0:x0, y0:y0, x:v.x, y:v.y, c:v.c, lab:v.lab }); desc.push(v.lab + ' from (' + +(x0).toFixed(1) + ', ' + +(y0).toFixed(1) + ')'); x += v.x; y += v.y; });
      else vs.forEach(function(v){ list.push({ x:v.x, y:v.y, c:v.c, lab:v.lab }); desc.push(v.lab + ' from the origin'); });
      if (st.res) { var rx = 0, ry = 0; vs.forEach(function(v){ rx += v.x; ry += v.y; }); list.push({ x:rx, y:ry, c:'r', lab:'R', lo:-14, lp:0.35 }); desc.push('R from the origin to (' + rx + ', ' + ry + ')'); }
      g.innerHTML = VD.grid({ xmin:cfg.box[0], xmax:cfg.box[1], ymin:cfg.box[2], ymax:cfg.box[3], w:310, vecs:list, aria:'Grid. ' + desc.join('; ') + '.' });
      el.querySelectorAll('.utbtn[aria-pressed]').forEach(function(b){
        var k = b.getAttribute('data-vt'), on = k === 'flip' ? st.flip : k === 'res' ? st.res : k === 'tip' ? st.order !== null : (k.charAt(0) === 'o' && st.order === +k.slice(1));
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      return desc.join('; ');
    }
    function go(target){
      if (anim) { clearInterval(anim); anim = null; }
      if (api.calm) { st.t = target; draw(); return; }
      var t0 = Date.now(), from = st.t;
      anim = setInterval(function(){ var k = Math.min(1, (Date.now() - t0) / 700); st.t = from + (target - from) * k; if (!g.isConnected) { clearInterval(anim); anim = null; return; } draw(); if (k >= 1) { clearInterval(anim); anim = null; } }, 30);
    }
    draw();
    el.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('[data-vt]') : null; if (!b || b.tagName !== 'BUTTON') return;
      var k = b.getAttribute('data-vt');
      if (k === 'flip') { st.flip = !st.flip; }
      else if (k === 'tip') { st.order = 0; st.t = 0; go(1); }
      else if (k.charAt(0) === 'o') { st.both = st.order !== null && st.order !== +k.slice(1) ? true : st.both; st.order = +k.slice(1); st.t = 0; go(1); }
      else if (k === 'res') { st.res = !st.res; }
      else if (k === 'reset') { st.flip = false; st.order = null; st.res = false; st.t = 0; st.both = false; }
      api.say(draw());
    });
  };
}
function T(cfg){ return { fig:tipFig(cfg), figInit:tipInit(cfg) }; }
function mix(a, b){ for (var k in b) a[k] = b[k]; return a; }
function pol(A, th){ return [A * Math.cos(th * R), A * Math.sin(th * R)]; }
function angOf(x, y){ return VD.ang(x, y); }

/* ---------- numbers for the algebraic items ---------- */
var a1 = pol(5, 30), b1 = pol(8, 120), r1 = [a1[0] + b1[0], a1[1] + b1[1]];
var w = pol(40, 330), p = [w[0], 220 + w[1]];
var f2 = pol(15, 120), fs = [10 + f2[0], f2[1]];

/* =====================================================================
   THE TUTORIAL
   ===================================================================== */
var TUT = {
  id:'v2', title:'Vector Tutorial 2: Adding vectors',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Adding vectors graphically',
    subtitle:'Slide the vectors tip-to-tail with the buttons, then read the resultant off the grid.',
    instr:'Use the buttons under the grid. Count grid squares for components. ' + DIRNOTE,
    ruleTitle:'Tip-to-tail addition', rule:GRAPH_RULE,
    doneMsg:'You can add vectors with a drawing. Next: the same additions with numbers only.',
    items:[
    mix({ tab:'Tip-to-tail', title:'Adding two vectors',
      given:'<p>' + V('A') + ' is 4 squares right and 1 up; ' + V('B') + ' is 1 right and 3 up. Find ' + V('R') + ' = ' + V('A') + ' + ' + V('B') + '.</p>',
      fields:[
        num('<i>R<sub>x</sub></i> (squares):', 5, { tol:1e-3 }),
        num('<i>R<sub>y</sub></i> (squares):', 4, { tol:1e-3 }),
        num('|' + V('R') + '| =', Math.hypot(5, 4), { traps:[ { v:Math.hypot(4, 1) + Math.hypot(1, 3), tol:3e-3, msg:ADDMAG } ] }),
        ang('Direction of ' + V('R') + ':', angOf(5, 4))
      ],
      hint:'Press \u201CPlace tip-to-tail\u201D, then \u201CDraw the resultant\u201D. Where does R end?',
      wrap:'<p>' + V('R') + ' = (5, 4): |R| = 6.40 at 38.7\u00B0. |A| + |B| = 4.12 + 3.16 = 7.28 is larger: the vectors do not point the same way, so their magnitudes do not add.</p>' },
      T({ box:[-1, 7, -1, 6], vecs:[{ x:4, y:1, c:'a', lab:'A' }, { x:1, y:3, c:'b', lab:'B' }] })),
    mix({ tab:'Order', title:'Does the order matter?',
      given:'<p>Same ' + V('A') + ' and ' + V('B') + '. Try both orders.</p>',
      fields:[
        ch('Where does B then A end up?', [['same','at the same point as A then B'],['diff','at a different point']], 'same', { fb:{ diff:'Try both buttons: the two paths are the sides of a parallelogram and meet at the same corner.' } }),
        ch('So ' + V('A') + ' + ' + V('B') + ' and ' + V('B') + ' + ' + V('A') + ' are\u2026', [['eq','equal'],['opp','opposite'],['diff','different vectors']], 'eq'),
        ch('The two paths together form\u2026', [['par','a parallelogram, with R as its diagonal'],['tri','a single triangle'],['sq','a square']], 'par')
      ],
      hint:'Press \u201CA then B\u201D, then \u201CB then A\u201D: the first path stays, dashed.',
      wrap:'<p>Vector addition is commutative: both orders give the same R, the diagonal of the parallelogram. That is the <b>parallelogram rule</b>.</p>' },
      T({ box:[-1, 7, -1, 6], vecs:[{ x:4, y:1, c:'a', lab:'A' }, { x:1, y:3, c:'b', lab:'B' }], orders:[[0, 1], [1, 0]] })),
    mix({ tab:'Subtraction', title:'Subtracting vectors',
      given:'<p>Same ' + V('A') + ' and ' + V('B') + '. Find ' + V('D') + ' = ' + V('A') + ' \u2212 ' + V('B') + '.</p>',
      fields:[
        num('Components of \u2212' + V('B') + ': <i>x</i> =', -1, { tol:1e-3 }),
        num('<i>y</i> =', -3, { tol:1e-3 }),
        num('<i>D<sub>x</sub></i> =', 3, { tol:1e-3, traps:[ { v:5, tol:1e-3, msg:'That is A + B. Flip B first.' } ] }),
        num('<i>D<sub>y</sub></i> =', -2, { tol:1e-3, traps:[ { v:4, tol:1e-3, msg:'That is A + B. Flip B first.' }, { v:2, tol:1e-3, msg:'Check the sign: 1 \u2212 3.' } ] }),
        num('|' + V('D') + '| =', Math.hypot(3, 2)),
        ang('Direction of ' + V('D') + ':', angOf(3, -2), { traps:[ negTrap(angOf(3, -2)), { v:33.69, atol:0.6, msg:'D points down and to the right (quadrant IV).' } ] })
      ],
      hint:'Press \u201CFlip B\u201D, then \u201CPlace tip-to-tail\u201D and \u201CDraw the resultant\u201D.',
      wrap:'<p>' + V('D') + ' = (3, \u22122): 3.61 at 326.3\u00B0. Subtracting is adding the negative.</p>' },
      T({ box:[-2, 6, -4, 4], vecs:[{ x:4, y:1, c:'a', lab:'A' }, { x:1, y:3, c:'b', lab:'B' }], flip:1 })),
    mix({ tab:'Three vectors', title:'A treasure hunt',
      given:'<p>The map says: walk ' + V('A') + ' (2 E, 3 N), then ' + V('B') + ' (3 E, 1 S), then ' + V('C') + ' (4 W, 2 N). Each square is 10 m.</p>',
      fields:[
        num('<i>R<sub>x</sub></i> (squares):', 1, { tol:1e-3 }),
        num('<i>R<sub>y</sub></i> (squares):', 4, { tol:1e-3 }),
        num('Straight-line distance to the treasure:', 10 * Math.hypot(1, 4), { unit:'m', traps:[ { v:Math.hypot(1, 4), tol:3e-3, msg:'Each square is 10 m.' } ] }),
        ang('Direction (from east, counterclockwise):', angOf(1, 4))
      ],
      hint:'Place all three tip-to-tail. R goes from the start to the end of the chain.',
      wrap:'<p>R = (1, 4) squares: <b>41 m at 76.0\u00B0</b> (about 14\u00B0 east of north). A 90 m walk ends only 41 m away.</p>' },
      T({ box:[-1, 6, -2, 6], vecs:[{ x:2, y:3, c:'a', lab:'A' }, { x:3, y:-1, c:'b', lab:'B' }, { x:-4, y:2, c:'m', lab:'C' }] }))
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Adding vectors algebraically',
    subtitle:'Drawings are approximate. Components give exact answers, for any number of vectors.',
    instr:'Keep three or four significant figures. ' + DIRNOTE,
    ruleTitle:'Adding by components', rule:ALG_RULE,
    doneMsg:'',
    items:[
    { tab:'Two displacements', title:'Adding two displacements',
      given:'<p class="utm">' + V('A') + ' = 5.0 m at 30\u00B0,\u2003' + V('B') + ' = 8.0 m at 120\u00B0</p>',
      fig:function(){ return VD.grid({ xmin:-5, xmax:5, ymin:-1, ymax:10, w:240, aria:'A: 5 metres at 30 degrees from the origin. B: 8 metres at 120 degrees, drawn from the head of A. R from the origin to the head of B, almost straight up.',
        vecs:[{ x:a1[0], y:a1[1], c:'a', lab:'A' }, { x0:a1[0], y0:a1[1], x:b1[0], y:b1[1], c:'b', lab:'B' }, { x:r1[0], y:r1[1], c:'r', lab:'R', lo:-14 }] }); },
      fields:[
        num('<i>A<sub>x</sub></i> =', a1[0], { unit:'m' }), num('<i>A<sub>y</sub></i> =', a1[1], { unit:'m' }),
        num('<i>B<sub>x</sub></i> =', b1[0], { unit:'m', traps:[ { v:4, tol:3e-3, msg:'120\u00B0 points to the left: cos 120\u00B0 &lt; 0.' } ] }), num('<i>B<sub>y</sub></i> =', b1[1], { unit:'m' }),
        num('<i>R<sub>x</sub></i> =', r1[0], { unit:'m', tol:0.02 }), num('<i>R<sub>y</sub></i> =', r1[1], { unit:'m' }),
        num('<i>R</i> =', Math.hypot(r1[0], r1[1]), { unit:'m', traps:[ { v:13, tol:3e-3, msg:ADDMAG } ] }),
        ang('\u03B8<sub><i>R</i></sub> =', angOf(r1[0], r1[1]))
      ],
      hint:['Find all four components first.', 'Add the x components together and the y components together.'],
      wrap:'<p>' + V('R') + ' = (0.33' + I + ' + 9.43' + J + ') m: <b>9.43 m at 88.0\u00B0</b>. Here A and B are perpendicular, so you can check: \u221A(5\u00B2 + 8\u00B2) = 9.43.</p>' },
    { tab:'Unit vectors', title:'Adding in unit-vector notation',
      given:'<p class="utm">' + V('A') + ' = 2' + I + ' \u2212 3' + J + ',\u2003' + V('B') + ' = \u22125' + I + ' + ' + J + '</p>',
      fields:[
        num(V('A') + ' + ' + V('B') + ': coefficient of ' + I + ':', -3, { tol:1e-3 }),
        num('coefficient of ' + J + ':', -2, { tol:1e-3, traps:[ { v:-4, tol:1e-3, msg:'The coefficient of ' + J + ' in B is +1.' } ] }),
        num('2' + V('A') + ' \u2212 ' + V('B') + ': coefficient of ' + I + ':', 9, { tol:1e-3, traps:[ { v:-1, tol:1e-3, msg:'Subtracting \u22125 gives +5: 4 \u2212 (\u22125).' } ] }),
        num('coefficient of ' + J + ':', -7, { tol:1e-3, traps:[ { v:-5, tol:1e-3, msg:'\u22126 \u2212 (+1) = \u22127.' } ] }),
        num('|2' + V('A') + ' \u2212 ' + V('B') + '| =', Math.hypot(9, 7))
      ],
      hint:'Multiply each component by 2 first, then subtract component by component.',
      wrap:'<p>A + B = \u22123' + I + ' \u2212 2' + J + '; 2A \u2212 B = 9' + I + ' \u2212 7' + J + ', magnitude 11.4. Unit vectors keep the bookkeeping tidy.</p>' },
    { tab:'Plane & wind', title:'An airplane in a crosswind',
      given:'<p>A plane flies at 220 km/h relative to the air, heading due north (90\u00B0). The wind blows at 40 km/h toward 30\u00B0 south of east (330\u00B0). Find the plane\u2019s velocity relative to the ground.</p>',
      fig:function(){ return VD.grid({ xmin:-30, xmax:70, ymin:-20, ymax:240, step:20, label:2, w:150, maxw:170, aria:'p, the plane velocity relative to the air: 220 straight up; w, wind velocity 40 at 330 degrees drawn from its head; ground velocity from the origin, tilted slightly to the right.',
        vecs:[{ x:0, y:220, c:'a', lab:'p', lp:0.5 }, { x0:0, y0:220, x:w[0], y:w[1], c:'b', lab:'w' }, { x:p[0], y:p[1], c:'r', lab:'v', lo:-12 }] }) + VD.key([['a','p: plane relative to the air'],['b','w: wind'],['r','v: plane relative to the ground']]); },
      fields:[
        num('Wind: <i>w<sub>x</sub></i> =', w[0], { unit:'km/h' }), num('<i>w<sub>y</sub></i> =', w[1], { unit:'km/h', traps:[ { v:20, tol:3e-3, msg:'South is negative.' } ] }),
        num('Ground velocity: <i>v<sub>x</sub></i> =', p[0], { unit:'km/h' }), num('<i>v<sub>y</sub></i> =', p[1], { unit:'km/h' }),
        num('Ground speed:', Math.hypot(p[0], p[1]), { unit:'km/h', traps:[ { v:260, tol:3e-3, msg:ADDMAG }, { v:180, tol:3e-3, msg:ADDMAG } ] }),
        ang('Direction of travel:', angOf(p[0], p[1]))
      ],
      hint:'The plane\u2019s own velocity is (0, 220). Add the wind\u2019s components.',
      wrap:'<p>Ground velocity: <b>203 km/h at 80.2\u00B0</b> (about 10\u00B0 east of north). The wind slows the plane slightly and pushes it off course.</p>' },
    { tab:'Balance', title:'Balancing forces',
      given:'<p>Two forces act on a ring: ' + V('F') + '<sub>1</sub> = 10 N at 0\u00B0 and ' + V('F') + '<sub>2</sub> = 15 N at 120\u00B0. Find the third force ' + V('F') + '<sub>3</sub> that keeps the ring in equilibrium: ' + V('F') + '<sub>1</sub> + ' + V('F') + '<sub>2</sub> + ' + V('F') + '<sub>3</sub> = 0.</p>',
      fields:[
        num('(' + V('F') + '<sub>1</sub> + ' + V('F') + '<sub>2</sub>)<sub><i>x</i></sub> =', fs[0], { unit:'N' }),
        num('(' + V('F') + '<sub>1</sub> + ' + V('F') + '<sub>2</sub>)<sub><i>y</i></sub> =', fs[1], { unit:'N' }),
        num('<i>F</i><sub>3<i>x</i></sub> =', -fs[0], { unit:'N', traps:[ { v:fs[0], tol:3e-3, msg:'F<sub>3</sub> must cancel the sum: F<sub>3</sub> = \u2212(F<sub>1</sub> + F<sub>2</sub>).' } ] }),
        num('<i>F</i><sub>3<i>y</i></sub> =', -fs[1], { unit:'N', traps:[ { v:fs[1], tol:3e-3, msg:'F<sub>3</sub> must cancel the sum: F<sub>3</sub> = \u2212(F<sub>1</sub> + F<sub>2</sub>).' } ] }),
        num('|' + V('F') + '<sub>3</sub>| =', Math.hypot(fs[0], fs[1]), { unit:'N' }),
        ang('Direction of ' + V('F') + '<sub>3</sub>:', angOf(-fs[0], -fs[1]), { traps:[ { v:angOf(fs[0], fs[1]), atol:0.6, msg:'That is the direction of F<sub>1</sub> + F<sub>2</sub>. F<sub>3</sub> points the opposite way.' }, negTrap(angOf(-fs[0], -fs[1])) ] })
      ],
      hint:'F<sub>3</sub> is the negative of F<sub>1</sub> + F<sub>2</sub>.',
      wrap:'<p>' + V('F') + '<sub>3</sub> = (\u22122.50' + I + ' \u2212 13.0' + J + ') N: <b>13.2 N at 259.1\u00B0</b>. Equilibrium means the tip-to-tail chain closes on itself.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
