/* =====================================================================
   ENERGY TUTORIAL 2 — SPRINGS AND NONCONSERVATIVE FORCES
   (en-tut-t2.js)  Load after unc-tut-core.js and en-tut-figs.js.
   Stage 1: spring potential energy (horizontal spring, jumping toy,
            block dropped on a spring, spring launcher on an incline)
   Stage 2: friction and drag: W_nc = ΔE (parachutist, rough ramp,
            rough bowl, spring on a rough floor, two springs + rough patch)
   Uses g = 9.8 m/s^2 throughout.
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, G = window.ETFig; if (!U || !G) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function mk(item, sc){ if (sc){ item.fig = sc.fig; item.figInit = sc.figInit; } return item; }
var g = 9.8, R = Math.PI / 180, SQ = '<sup>2</sup>';
var J = 'J', MS = 'm/s', M = 'm';
var INSTR = 'Work through the boxes in order. Use g = 9.8 m/s\u00B2. Give at least three significant figures: your answer and the correct answer are both rounded to three significant figures and compared, and a difference of 1 in the third digit is accepted to allow for rounding in earlier steps.';
var NEG = 'Friction always takes energy out of the moving object: its work is negative.';

var SPRING_RULE =
  EQ('<i>U</i><sub>s</sub> = \u00BD<i>kx</i>' + SQ)
  + '<p><i>x</i> is the stretch or compression measured from the spring\u2019s <b>natural length</b> (in metres!). <i>U</i><sub>s</sub> is never negative.</p>'
  + '<p>The spring force <i>F</i> = \u2212<i>kx</i> changes as the spring deforms, so <i>W</i> = <i>Fd</i> does not apply. Its work is <i>W</i><sub>s</sub> = \u2212\u0394<i>U</i><sub>s</sub> (the area under the force\u2013compression graph).</p>'
  + EQ('<i>K</i><sub>i</sub> + <i>U</i><sub>g,i</sub> + <i>U</i><sub>s,i</sub> = <i>K</i><sub>f</sub> + <i>U</i><sub>g,f</sub> + <i>U</i><sub>s,f</sub>')
  + '<p>Keep track of the height change <i>while</i> the spring is compressed: the object usually moves during the compression too.</p>';
var NC_RULE =
  '<p>When friction, drag or another nonconservative force acts, mechanical energy changes by the work it does:</p>'
  + EQ('<i>W</i><sub>nc</sub> = \u0394<i>E</i> = (<i>K</i><sub>f</sub> + <i>U</i><sub>f</sub>) \u2212 (<i>K</i><sub>i</sub> + <i>U</i><sub>i</sub>)')
  + '<ul><li><b>Kinetic friction:</b> <i>W</i><sub>f</sub> = \u2212<i>f</i><sub>k</sub><i>s</i> = \u2212\u03BC<sub>k</sub><i>F</i><sub>N</sub><i>s</i>, where <i>s</i> is the total <b>path length</b> (back and forth both count).</li>'
  + '<li>On an incline, <i>F</i><sub>N</sub> = <i>mg</i> cos \u03B8, not <i>mg</i>.</li>'
  + '<li>The energy removed, |<i>W</i><sub>nc</sub>|, becomes thermal energy: \u0394<i>E</i><sub>th</sub> = \u2212<i>W</i><sub>nc</sub>.</li>'
  + '<li>If the force varies along the path (a curved surface, air drag), you can still find <i>W</i><sub>nc</sub> from \u0394<i>E</i>.</li></ul>';

/* ---------------- numbers ---------------- */
var vsVmax = Math.sqrt(2 * (2 * g * 0.41 - 0.5 * 1960 * 1e-4) / 2);
var lnV = Math.sqrt(2 * (4 - 0.5 * g * 0.05) / 0.5);
var rFN = 2 * g * Math.cos(30 * R), rWf = -0.2 * rFN * 4, rV = Math.sqrt(2 * g * 4 * (Math.sin(30 * R) - 0.2 * Math.cos(30 * R)));
var sD = 12.5 / (2 * 0.3 * 5 * g), sUs = 22.5 - 0.3 * 5 * g * sD, sK = 2 * sUs / (sD * sD);
var tE = 0.5 * 250 * 0.0144, tF = 0.15 * 4 * g, tLoss = tF * 0.25, tD2 = Math.sqrt(2 * (tE - tLoss) / 250), tX = tE / tF, tPos = 0.25 - (tX - 0.25);

var TUT = {
  id:'e2', grade:'sf', challenge:true, title:'Energy Tutorial 2: Springs and nonconservative forces',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Spring potential energy',
    subtitle:'A compressed or stretched spring stores energy. Add it to the bookkeeping, and watch out for heights that change while the spring is compressed.',
    instr:INSTR, ruleTitle:'Springs', rule:SPRING_RULE,
    doneMsg:'Springs are now part of your energy bookkeeping. Next: forces that take mechanical energy away, such as friction and drag.',
    items:[
    mk({ tab:'Into a spring', title:'A block slides into a spring',
      given:'<p>A 1.50-kg block slides at <span class="utm"><i>v</i><sub>0</sub> = 2.40 m/s</span> on a frictionless floor into a spring with <span class="utm"><i>k</i> = 600 N/m</span>.</p>',
      fields:[
        num('Kinetic energy of the block before it touches the spring:', 4.32, { unit:J, traps:[ { v:8.64, msg:'Remember the \u00BD in \u00BD<i>Mv</i>\u00B2.' } ] }),
        num('Work done by the spring on the block from first contact to maximum compression:', -4.32, { unit:J, traps:[ { v:4.32, msg:'The spring pushes back (left) while the block moves right: its work is negative.' } ] }),
        num('Maximum compression <i>d</i>:', 0.12, { unit:M, traps:[
          { v:4.32 / 600, msg:'\u00BD<i>kd</i>\u00B2 = <i>K</i>: keep the \u00BD and the square, then take the square root.' },
          { v:2 * 4.32 / 600, msg:'That is <i>d</i>\u00B2. Take the square root.' } ] }),
        ch('If the block came in twice as fast, the maximum compression would be\u2026', [['2','2 times larger'],['4','4 times larger'],['r2','\u221A2 times larger']], '2',
          { fb:{ '4':'The energy is 4 times larger, but <i>U</i><sub>s</sub> goes as <i>d</i>\u00B2, so <i>d</i> only doubles: <i>d</i> = <i>v</i><sub>0</sub>\u221A(<i>M</i>/<i>k</i>).', r2:'<i>d</i> = <i>v</i><sub>0</sub>\u221A(<i>M</i>/<i>k</i>) is proportional to <i>v</i><sub>0</sub>.' } })
      ],
      hint:'\u00BD<i>Mv</i><sub>0</sub>\u00B2 = \u00BD<i>kd</i>\u00B2, so <i>d</i> = <i>v</i><sub>0</sub>\u221A(<i>M</i>/<i>k</i>).',
      wrap:'<p><i>d</i> = 2.40 \u221A(1.50/600) = <b>0.120 m</b>. The spring\u2019s work, \u2212\u00BD<i>kd</i>\u00B2 = \u22124.32 J, removes all the kinetic energy and stores it as <i>U</i><sub>s</sub>.</p>' },
      G.scene(G.hspring(), { states:[ { name:'Before contact', v:{ K:4.32, Us:0 } }, { name:'Max compression', v:{ K:0, Us:4.32 } } ] })),

    mk({ tab:'Jumping toy', title:'A spring-loaded jumping toy',
      given:'<p>A 0.020-kg toy sits on a spring (<span class="utm"><i>k</i> = 400 N/m</span>) compressed by <span class="utm">3.0 cm</span>. It is released and jumps straight up. Use the starting position as the reference level; ignore air resistance and the mass of the spring.</p>',
      fields:[
        num('Mechanical energy of the toy while it sits on the compressed spring:', 0.18, { unit:J, traps:[
          { v:1800, msg:'Convert the compression to metres first: 3.0 cm = 0.030 m.' },
          { v:0.36, msg:'Remember the \u00BD in \u00BD<i>kx</i>\u00B2.' } ] }),
        ch('Mechanical energy at the highest point:', [['same','The same: 0.18 J, now all gravitational'],['zero','Zero, because it stops'],['half','Half of it']], 'same',
          { fb:{ zero:'Only the kinetic energy is zero at the top. The energy is now stored as <i>U</i><sub>g</sub>.', half:'Without air resistance, mechanical energy is conserved.' } }),
        num('How high does the toy jump (above its starting point)?', 0.18 / (0.02 * g), { unit:M, traps:[ { v:1800 / (0.02 * g), msg:'Check the units: the compression must be in metres.' } ] }),
        ch('If the spring were compressed only half as much, the toy would rise\u2026', [['4','a quarter as high'],['2','half as high'],['same','just as high']], '4',
          { fb:{ '2':'<i>U</i><sub>s</sub> = \u00BD<i>kx</i>\u00B2: half the compression stores a quarter of the energy.', same:'Less compression stores less energy.' } })
      ],
      hint:'\u00BD<i>kx</i>\u00B2 = <i>mgh</i>.',
      wrap:'<p>\u00BD(400)(0.030)\u00B2 = 0.18 J, so <b><i>h</i> = 0.18/(0.020 \u00D7 9.8) = 0.92 m</b>. Half the compression: <i>h</i>/4 = 0.23 m.</p>' },
      G.scene(G.toy(), { states:[ { name:'Compressed', v:{ K:0, Ug:0, Us:0.18 } }, { name:'Highest point', v:{ K:0, Ug:0.18, Us:0 } } ] })),

    mk({ tab:'Dropped on a spring', title:'A block dropped onto a vertical spring',
      given:'<p>A 2.00-kg block is released from rest <span class="utm"><i>h</i> = 0.400 m</span> above the top of a vertical spring with <span class="utm"><i>k</i> = 1960 N/m</span>. Use the lowest point of the motion as the reference level.</p>',
      fields:[
        ch('Which equation finds the maximum compression <i>d</i>?', [['a','mg(h + d) = \u00BDkd\u00B2'],['b','mgh = \u00BDkd\u00B2'],['c','mgh + \u00BDkd\u00B2 = 0']], 'a',
          { fb:{ b:'The block keeps falling while it compresses the spring: it drops a total of <i>h</i> + <i>d</i>.', c:'Both energies are positive; they cannot add to zero. Energy moves from <i>U</i><sub>g</sub> into <i>U</i><sub>s</sub>.' } }),
        num('Maximum compression <i>d</i>:', 0.1, { unit:M, traps:[ { v:Math.sqrt(2 * 2 * g * 0.4 / 1960), msg:'That solves <i>mgh</i> = \u00BD<i>kd</i>\u00B2. The block also drops through <i>d</i>: solve the quadratic \u00BD<i>kd</i>\u00B2 \u2212 <i>mgd</i> \u2212 <i>mgh</i> = 0.' } ] }),
        num('The block is fastest where the spring force equals its weight. Compression there:', 0.01, { unit:M, traps:[ { v:0, atol:1e-4, msg:'At first contact the spring force is zero, so gravity still speeds the block up for a little while.' } ] }),
        num('Maximum speed of the block:', vsVmax, { unit:MS, tol:0.003, traps:[ { v:2.8, tol:0.002, msg:'2.80 m/s is the speed at first contact. The block speeds up a little more, until <i>kx</i> = <i>mg</i>.' } ] })
      ],
      hint:['<i>mg</i>/<i>k</i> = 0.0100 m. The positive root is <i>d</i> = (<i>mg</i>/<i>k</i>)[1 + \u221A(1 + 2<i>kh</i>/(<i>mg</i>))].', 'At compression <i>x</i>: <i>mg</i>(<i>h</i> + <i>x</i>) = \u00BD<i>kx</i>\u00B2 + \u00BD<i>mv</i>\u00B2.'],
      wrap:'<p><i>d</i> = (0.0100 m)[1 + \u221A(1 + 80)] = <b>0.100 m</b>. The speed peaks at 2.82 m/s, 1.0 cm into the compression, slightly more than the 2.80 m/s at first contact.</p>' },
      G.scene(G.vspring(), { states:[ { name:'Released', v:{ K:0, Ug:2 * g * 0.5, Us:0 } }, { name:'First contact', v:{ K:2 * g * 0.4, Ug:2 * g * 0.1, Us:0 } }, { name:'Max compression', v:{ K:0, Ug:0, Us:9.8 } } ], note:'U = 0 at the lowest point, 0.500 m below the release point.' })),

    mk({ tab:'Launcher', title:'A spring launcher on an incline',
      given:'<p>A spring (<span class="utm"><i>k</i> = 800 N/m</span>) at the bottom of a frictionless 30.0\u00B0 incline is compressed by <span class="utm">0.100 m</span> and launches a 0.500-kg block up the incline from rest.</p>',
      fields:[
        num('Energy stored in the compressed spring:', 4, { unit:J, traps:[ { v:8, msg:'Remember the \u00BD in \u00BD<i>kx</i>\u00B2.' } ] }),
        num('Speed of the block as it leaves the spring (after moving 0.100 m along the incline):', lnV, { unit:MS, traps:[ { v:4, tol:0.002, msg:'While the spring extends, the block also rises 0.100 sin 30.0\u00B0 = 0.050 m and gains <i>U</i><sub>g</sub>.' } ] }),
        num('Distance along the incline, from the release point, at which the block stops:', 4 / (0.5 * g * 0.5), { unit:M, traps:[
          { v:4 / (0.5 * g), msg:'That is the height gained. The distance along the incline is <i>h</i>/sin 30.0\u00B0.' },
          { v:4 / (0.5 * g * Math.cos(30 * R)), msg:'The height is <i>s</i> sin \u03B8, not <i>s</i> cos \u03B8.' } ] })
      ],
      hint:['Use the release point as the reference level.', 'All 4.00 J ends up as <i>mgs</i> sin \u03B8.'],
      wrap:'<p>The block leaves the spring at 3.88 m/s and stops <b>1.63 m</b> up the incline from where it was released (0.816 m higher).</p>' },
      G.scene(G.incline({ theta:30, obj:'block', spring:true, vdir:'up', vlab:'v', aria:'A spring at the bottom of a 30 degree frictionless incline, compressed against a stop, pushes a block up the incline.' }),
        { states:[ { name:'Released', v:{ K:0, Ug:0, Us:4 } }, { name:'Leaves spring', v:{ K:4 - 0.5 * g * 0.05, Ug:0.5 * g * 0.05, Us:0 } }, { name:'Stops', v:{ K:0, Ug:4, Us:0 } } ], note:'U = 0 at the release point.' }))
    ] },

  /* ================================ STAGE 2 ================================ */
  { name:'Friction, drag and energy loss',
    subtitle:'Nonconservative forces change the mechanical energy. Find the energy lost from \u0394E, or use the friction work to predict the motion.',
    instr:INSTR, ruleTitle:'Nonconservative work', rule:NC_RULE,
    doneMsg:'',
    items:[
    mk({ tab:'Parachutist', title:'Energy lost to air drag',
      given:'<p>A 72.0-kg parachutist jumps from a balloon at rest <span class="utm">800 m</span> above the ground and lands at <span class="utm">6.00 m/s</span>. Use the ground as the reference level.</p>',
      fields:[
        num('Mechanical energy at the jump:', 72 * g * 800, { unit:J, traps:[ { v:72 * 800, msg:'<i>U</i> = <i>mgh</i>: include <i>g</i>.' } ] }),
        num('Mechanical energy at landing:', 1296, { unit:J, traps:[ { v:2592, msg:'Remember the \u00BD in \u00BD<i>mv</i>\u00B2.' } ] }),
        num('Work done by air drag, <i>W</i><sub>nc</sub> = \u0394<i>E</i>:', 1296 - 72 * g * 800, { unit:J, traps:[ { v:72 * g * 800 - 1296, msg:'\u0394<i>E</i> = <i>E</i><sub>f</sub> \u2212 <i>E</i><sub>i</sub>. Drag removed energy, so it is negative.' } ] }),
        num('Average drag force over the 800-m fall:', (72 * g * 800 - 1296) / 800, { unit:'N' }),
        ch('Where did the missing energy go?', [['th','Into thermal energy and motion of the air (and some heating of the parachutist)'],['lost','It was destroyed'],['ug','It is still stored as potential energy']], 'th',
          { fb:{ lost:'Energy is never destroyed; it leaves the mechanical form.', ug:'The parachutist is on the ground: <i>U</i><sub>g</sub> = 0.' } })
      ],
      hint:'\u0394<i>E</i> = \u00BD<i>mv</i><sub>f</sub>\u00B2 \u2212 <i>mgh</i>; then the average drag = |\u0394<i>E</i>|/(800 m).',
      wrap:'<p>\u0394<i>E</i> = 1296 J \u2212 5.645\u00D710<sup>5</sup> J = <b>\u22125.63\u00D710<sup>5</sup> J</b>. The average drag (704 N) is almost exactly the weight (706 N): most of the way down, the parachutist falls at nearly constant speed.</p>' },
      G.scene(G.para(), { states:[ { name:'Jump', v:{ K:0, Ug:72 * g * 800, Th:0 } }, { name:'Landing', v:{ K:1296, Ug:0, Th:72 * g * 800 - 1296 } } ] })),

    mk({ tab:'Rough ramp', title:'Sliding down a ramp with friction',
      given:'<p>A 2.00-kg block starts from rest and slides <span class="utm"><i>d</i> = 4.00 m</span> down a 30.0\u00B0 incline. The coefficient of kinetic friction is <span class="utm">\u03BC<sub>k</sub> = 0.200</span>.</p>',
      fields:[
        num('Normal force on the block:', rFN, { unit:'N', traps:[ { v:2 * g, msg:'On an incline, <i>F</i><sub>N</sub> balances only the perpendicular part of gravity: <i>mg</i> cos \u03B8.' }, { v:2 * g * 0.5, msg:'The perpendicular component uses cos \u03B8.' } ] }),
        num('Work done by friction:', rWf, { unit:J, traps:[ { v:-rWf, msg:NEG }, { v:-0.2 * 2 * g * 4, msg:'Use <i>F</i><sub>N</sub> = <i>mg</i> cos \u03B8, not <i>mg</i>.' } ] }),
        num('Speed after 4.00 m:', rV, { unit:MS, traps:[
          { v:Math.sqrt(2 * g * 2), msg:'That is the frictionless speed. Friction removed 13.6 J.' },
          { v:Math.sqrt(2 * g * 4 * (Math.cos(30 * R) - 0.2 * Math.sin(30 * R))), msg:'Swap sine and cosine: the drop is <i>d</i> sin \u03B8 and the normal force is <i>mg</i> cos \u03B8.' } ] }),
        ch('Is the mechanical energy of the block conserved here?', [['no','No: it decreases by 13.6 J'],['yes','Yes']], 'no',
          { fb:{ yes:'Friction does nonconservative work: \u0394<i>E</i> = <i>W</i><sub>f</sub> = \u221213.6 J.' } })
      ],
      hint:['<i>E</i><sub>f</sub> \u2212 <i>E</i><sub>i</sub> = <i>W</i><sub>f</sub>: \u00BD<i>mv</i>\u00B2 \u2212 <i>mgd</i> sin \u03B8 = \u2212\u03BC<sub>k</sub><i>mg</i> cos \u03B8 <i>d</i>.', '<i>v</i> = \u221A[2<i>gd</i>(sin \u03B8 \u2212 \u03BC<sub>k</sub> cos \u03B8)].'],
      wrap:'<p><i>W</i><sub>f</sub> = \u2212(0.200)(17.0 N)(4.00 m) = \u221213.6 J, so <b><i>v</i> = 5.06 m/s</b> instead of 6.26 m/s without friction. The mass cancels again.</p>' },
      G.scene(G.incline({ theta:30, obj:'block', at:0.3, end:0.92, d0:0.3, forces:['g','N','f'], vdir:'down', dlab:'d = 4.00 m', hlab:'h', h0:0.3, h1:0.92, aria:'A block slides 4.00 m down a 30 degree incline with friction. Arrows show the weight, the normal force, and friction pointing up the slope.' }),
        { states:[ { name:'Start', v:{ K:0, Ug:2 * g * 2, Th:0 } }, { name:'After 4.00 m', v:{ K:2 * g * 2 + rWf, Ug:0, Th:-rWf } } ] })),

    mk({ tab:'Rough bowl', title:'Friction on a curved path',
      given:'<p>A 0.150-kg object is released from rest at point <i>A</i> on the rim of a rough hemispherical bowl of radius <span class="utm"><i>R</i> = 0.400 m</span>. Its speed at the bottom, <i>B</i>, is <span class="utm">2.20 m/s</span>. Use <i>B</i> as the reference level.</p>',
      fields:[
        num('Mechanical energy at <i>A</i>:', 0.15 * g * 0.4, { unit:J }),
        num('Mechanical energy at <i>B</i>:', 0.5 * 0.15 * 2.2 * 2.2, { unit:J }),
        num('Work done by friction from <i>A</i> to <i>B</i>:', 0.5 * 0.15 * 4.84 - 0.15 * g * 0.4, { unit:J, traps:[ { v:0.15 * g * 0.4 - 0.5 * 0.15 * 4.84, msg:NEG } ] }),
        ch('Why can\u2019t you use \u2212\u03BC<sub>k</sub><i>F</i><sub>N</sub><i>s</i> here?', [['vary','F\u2099 changes along the curved path (and \u03BC\u2096 is not given)'],['zero','Friction does no work on a curve'],['perp','Friction is perpendicular to the motion']], 'vary',
          { fb:{ zero:'Friction does do work: the object arrives with less energy than it started with.', perp:'Friction acts along the surface, opposite to the motion.' } })
      ],
      hint:'<i>W</i><sub>f</sub> = <i>E</i><sub>B</sub> \u2212 <i>E</i><sub>A</sub> = \u00BD<i>mv</i><sub>B</sub>\u00B2 \u2212 <i>mgR</i>.',
      wrap:'<p><i>E</i><sub>A</sub> = 0.588 J, <i>E</i><sub>B</sub> = 0.363 J, so <b><i>W</i><sub>f</sub> = \u22120.225 J</b>: 38% of the energy became thermal energy. Energy accounting gives the friction work even when the force is not constant.</p>' },
      G.scene(G.bowl(), { states:[ { name:'At A', v:{ K:0, Ug:0.588, Th:0 } }, { name:'At B', v:{ K:0.363, Ug:0, Th:0.225 } } ] })),

    mk({ tab:'Spring + friction', title:'A spring on a rough floor',
      given:'<p>A 5.00-kg block slides on a rough floor (<span class="utm">\u03BC<sub>k</sub> = 0.300</span>) into a spring. It touches the spring at <span class="utm">3.00 m/s</span>, compresses it, and leaves the spring (at its natural length) moving back at <span class="utm">2.00 m/s</span>.</p>',
      fields:[
        num('Work done by friction while the block is in contact with the spring:', -12.5, { unit:J, traps:[ { v:12.5, msg:NEG } ] }),
        num('Maximum compression <i>d</i>:', sD, { unit:M, traps:[ { v:2 * sD, msg:'Friction acts on the way in <i>and</i> on the way out: the path length is 2<i>d</i>.' } ] }),
        num('Spring energy at maximum compression:', sUs, { unit:J, traps:[ { v:22.5, msg:'Friction has already removed energy during the compression: \u03BC<sub>k</sub><i>Mgd</i> = 6.25 J.' } ] }),
        num('Spring constant <i>k</i>:', sK, { unit:'N/m', traps:[ { v:45 / (sD * sD), msg:'Use the spring energy at maximum compression (16.3 J), not the initial kinetic energy.' } ] }),
        ch('Over the whole contact (in and back out), the net work done by the spring is\u2026', [['zero','zero'],['neg','negative'],['pos','positive']], 'zero',
          { fb:{ neg:'The spring starts and ends at its natural length: \u0394<i>U</i><sub>s</sub> = 0, so <i>W</i><sub>s</sub> = 0. All the loss is friction.', pos:'The spring starts and ends at its natural length: <i>W</i><sub>s</sub> = \u2212\u0394<i>U</i><sub>s</sub> = 0.' } })
      ],
      hint:['Before and after contact the spring is relaxed, so \u0394<i>E</i> = \u0394<i>K</i> = <i>W</i><sub>f</sub>.', '<i>W</i><sub>f</sub> = \u2212\u03BC<sub>k</sub><i>Mg</i>(2<i>d</i>).'],
      wrap:'<p>\u0394<i>K</i> = \u00BD(5.00)(2.00\u00B2 \u2212 3.00\u00B2) = \u221212.5 J = \u2212\u03BC<sub>k</sub><i>Mg</i>(2<i>d</i>), so <b><i>d</i> = 0.425 m</b>. At maximum compression <i>U</i><sub>s</sub> = 22.5 \u2212 6.25 = 16.3 J, giving <i>k</i> = 180 N/m.</p>' },
      G.scene(G.hspring({ rough:true, vlab:F_v1() }), { states:[ { name:'Touches spring', v:{ K:22.5, Us:0, Th:0 } }, { name:'Max compression', v:{ K:0, Us:sUs, Th:22.5 - sUs } }, { name:'Leaves spring', v:{ K:10, Us:0, Th:12.5 } } ] })),

    mk({ tab:'Two springs', title:'Two springs and a rough patch',
      given:'<p>Identical springs (<span class="utm"><i>k</i> = 250 N/m</span>) sit at the two ends of a level track. A 4.00-kg block is pressed against the left spring, compressing it <span class="utm">0.120 m</span>, and released from rest. The track is frictionless except between <i>A</i> and <i>B</i> (<span class="utm"><i>AB</i> = 0.250 m</span>, \u03BC<sub>k</sub> = 0.150).</p>',
      fields:[
        num('Energy stored in the left spring at the start:', tE, { unit:J }),
        num('Energy removed by friction in one crossing of <i>AB</i>:', tLoss, { unit:J, traps:[ { v:0.15 * 4 * 0.25, msg:'<i>f</i><sub>k</sub> = \u03BC<sub>k</sub><i>mg</i>: include <i>g</i>.' } ] }),
        num('Maximum compression of the right spring:', tD2, { unit:M, traps:[ { v:0.12, msg:'Friction on <i>AB</i> removed energy before the block reached the right spring.' }, { v:Math.sqrt((tE - tLoss) / 250), msg:'\u00BD<i>kd</i><sub>2</sub>\u00B2 = 0.330 J: keep the \u00BD.' } ] }),
        num('Total distance the block slides on the rough patch before stopping:', tX, { unit:M, traps:[ { v:2 * tX, msg:'\u03BC<sub>k</sub><i>mgs</i> = \u00BD<i>kd</i><sub>1</sub>\u00B2: check the \u00BD.' } ] }),
        ch('So where does the block stop?', [['back','On AB, after bouncing off the right spring once'],['first','On AB, during its first crossing'],['left','On AB, after bouncing off the left spring again']], 'back',
          { fb:{ first:'0.306 m is more than one crossing (0.250 m): it gets through <i>AB</i> once.', left:'It only has 0.056 m left on the way back from <i>B</i>: it never reaches <i>A</i> again.' } }),
        num('Distance of the stopping point from <i>A</i>:', tPos, { unit:M, traps:[
          { v:tX - 0.25, msg:'0.056 m is measured from <i>B</i> (the block re-enters <i>AB</i> at <i>B</i> moving left). Measure from <i>A</i>.' },
          { v:tX, msg:'The rough patch is only 0.250 m long: the block turns around at the right spring.' } ] })
      ],
      hint:['Friction only acts on <i>AB</i>, so the energy lost is \u03BC<sub>k</sub><i>mg</i> \u00D7 (total distance travelled on <i>AB</i>).', 'Total rough distance = 0.250 m (first crossing) + the distance travelled back in from <i>B</i>.'],
      wrap:'<p>\u00BD<i>kd</i><sub>1</sub>\u00B2 = 1.80 J and each crossing costs 1.47 J, so <i>d</i><sub>2</sub> = 0.051 m. The block slides 0.306 m on <i>AB</i> in all: one full crossing, a bounce off the <b>right</b> spring, then 0.056 m back in from <i>B</i>. It stops <b>0.194 m from <i>A</i></b>.</p>' },
      G.scene(G.twoSprings(), { states:[ { name:'Released', v:{ K:0, Us:tE, Th:0 } }, { name:'Right spring, max', v:{ K:0, Us:tE - tLoss, Th:tLoss } }, { name:'At rest', v:{ K:0, Us:0, Th:tE } } ] }))
    ] }
  ]
};
function F_v1(){ return G.v('v', '1'); }
U.start(thisq, TUT);
})();
