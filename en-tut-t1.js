/* =====================================================================
   ENERGY TUTORIAL 1 — WORK AND CONSERVATION OF MECHANICAL ENERGY
   (en-tut-t1.js)  Load after unc-tut-core.js and en-tut-figs.js.
   Stage 1: work done by a force (angle, incline, vectors, work-energy theorem)
   Stage 2: kinetic energy, potential energy and the reference level
   Stage 3: conservation of mechanical energy with gravity only
            (vertical toss, pendulum, ramp, projectile, water slide)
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
var SIGN = 'Check the sign: work is negative when the force has a component opposite to the motion.';

/* ---------------- rule cards ---------------- */
var WORK_RULE =
  EQ('<i>W</i> = <i>F d</i> cos \u03C6')
  + '<p>\u03C6 is the angle between the force and the displacement. Only the component of the force <b>along</b> the motion does work.</p><ul>'
  + '<li>\u03C6 &lt; 90\u00B0: <i>W</i> &gt; 0 (the force speeds the object up).</li>'
  + '<li>\u03C6 = 90\u00B0: <i>W</i> = 0 (normal force, tension in a pendulum).</li>'
  + '<li>\u03C6 &gt; 90\u00B0: <i>W</i> &lt; 0 (friction, braking).</li></ul>'
  + '<p>With components: <i>W</i> = <b>F</b>\u00B7<b>d</b> = <i>F<sub>x</sub></i>\u0394<i>x</i> + <i>F<sub>y</sub></i>\u0394<i>y</i>.</p>'
  + '<p><b>Work\u2013energy theorem:</b> <i>W</i><sub>net</sub> = \u0394<i>K</i> = \u00BD<i>mv</i><sub>f</sub>' + SQ + ' \u2212 \u00BD<i>mv</i><sub>i</sub>' + SQ + '.</p>';
var ENERGY_RULE =
  '<ul><li><b>Kinetic energy:</b> <i>K</i> = \u00BD<i>mv</i>' + SQ + ', with <i>v</i> the <i>speed</i> (all components).</li>'
  + '<li><b>Gravitational potential energy:</b> <i>U</i><sub>g</sub> = <i>mgy</i>, with <i>y</i> measured <b>up</b> from a reference level that you choose. Below the reference, <i>U</i><sub>g</sub> is negative.</li>'
  + '<li><b>Mechanical energy:</b> <i>E</i> = <i>K</i> + <i>U</i>.</li></ul>'
  + '<p>Only <b>changes</b> in potential energy have physical meaning: \u0394<i>U</i><sub>g</sub> = <i>mg</i>\u0394<i>y</i> = \u2212<i>W</i><sub>gravity</sub>. The reference level is a bookkeeping choice.</p>'
  + '<p>At the top of a projectile\u2019s flight, only the vertical velocity is zero: <i>v</i><sub>top</sub> = <i>v<sub>x</sub></i>.</p>';
var CONS_RULE =
  '<p>If only gravity (or other conservative forces) does work, <b>mechanical energy is conserved</b>:</p>'
  + EQ('<i>K</i><sub>i</sub> + <i>U</i><sub>i</sub> = <i>K</i><sub>f</sub> + <i>U</i><sub>f</sub>')
  + '<p><b>Strategy.</b> (1) Choose the system and check that nonconservative work is zero. (2) Choose a reference level. (3) Write <i>K</i> and <i>U</i> at the two instants. (4) Solve.</p><ul>'
  + '<li>Incline: <i>h</i> = <i>d</i> sin \u03B8.</li>'
  + '<li>Pendulum: <i>h</i> = <i>L</i>(1 \u2212 cos \u03B8).</li>'
  + '<li>Forces perpendicular to the motion (normal force, string tension in a pendulum) do no work.</li></ul>';

/* ---------------- numbers (computed, not typed) ---------------- */
var sledW = 50 * 8 * Math.cos(30 * R);
var tE = 0.5 * 0.25 * 324 + 0.25 * g * 1.5, tVx = 18 * Math.cos(50 * R), tK = 0.5 * 0.25 * tVx * tVx, tY = (tE - tK) / (0.25 * g);
var pH = 1.5 * (1 - Math.cos(40 * R)), pE = 0.2 * g * pH, pV = Math.sqrt(2 * g * pH), pV2 = Math.sqrt(2 * g * 1.5 * (Math.cos(20 * R) - Math.cos(40 * R)));
var rH = 3 * Math.sin(25 * R), rV = Math.sqrt(2 * g * rH);
var cVy = Math.sqrt(2 * g * 15), cV0 = Math.sqrt(625 + cVy * cVy), cK = 0.5 * 0.4 * cV0 * cV0, cVq = Math.sqrt(cV0 * cV0 + 2 * g * 45);
var sV = Math.sqrt(1.6 * g * 6), sVx = sV * Math.cos(35 * R), sY = 1.2 * (5 - 4 * Math.pow(Math.cos(35 * R), 2));

var TUT = {
  id:'e1', grade:'sf', challenge:true, title:'Energy Tutorial 1: Work and conservation of mechanical energy',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Work done by a force',
    subtitle:'Work is how a force transfers energy to (or from) an object as it moves. Only the part of the force along the motion counts.',
    instr:INSTR, ruleTitle:'Work and the work\u2013energy theorem', rule:WORK_RULE,
    doneMsg:'You can find the work done by a force, including its sign. Next: the energies themselves, and why the choice of the zero of potential energy does not matter.',
    items:[
    mk({ tab:'At an angle', title:'Pulling a sled with a rope at an angle',
      given:'<p>A rope pulls a sled with a force <span class="utm"><i>F</i> = 50.0 N</span> directed 30.0\u00B0 above the horizontal. The sled moves <span class="utm"><i>d</i> = 8.00 m</span> along level ground.</p>',
      fields:[
        ch('Angle \u03C6 between the force and the displacement:', [['30','30.0\u00B0'],['60','60.0\u00B0'],['90','90\u00B0']], '30',
          { fb:{ '60':'60\u00B0 is the angle between the rope and the vertical. The displacement is horizontal.', '90':'The rope is not perpendicular to the motion; only the vertical direction is.' } }),
        num('Work done by the rope, <i>W</i><sub>F</sub>:', sledW, { unit:J, traps:[
          { v:400, msg:'<i>F d</i> = 400 J would be the work if the rope were horizontal. Only the component along the motion, <i>F</i> cos 30\u00B0, does work.' },
          { v:200, msg:'You used sin 30\u00B0. The component along the (horizontal) displacement is <i>F</i> cos 30\u00B0.' } ] }),
        ch('Work done by gravity and by the normal force on the sled:', [['zero','Both zero'],['gn','Gravity negative, normal force positive'],['pos','Both positive']], 'zero',
          { fb:{ gn:'Both forces are vertical and the motion is horizontal: \u03C6 = 90\u00B0, so cos \u03C6 = 0.', pos:'Both forces are vertical and the motion is horizontal: \u03C6 = 90\u00B0.' } })
      ],
      hint:'<i>W</i> = <i>F d</i> cos \u03C6, with \u03C6 the angle between the rope and the ground.',
      wrap:'<p><i>W</i> = (50.0 N)(8.00 m) cos 30.0\u00B0 = <b>346 J</b>. The vertical part of the pull (25 N) does no work; it only reduces the normal force.</p>' }, { fig:G.sled }),

    mk({ tab:'On an incline', title:'Three forces on a block sliding down an incline',
      given:'<p>A block of weight <span class="utm"><i>F</i><sub>g</sub> = 120.0 N</span> slides <span class="utm"><i>d</i> = 8.00 m</span> down an incline, dropping a vertical height <span class="utm"><i>L</i> = 2.40 m</span>. A kinetic friction force <span class="utm"><i>F</i><sub>f</sub> = 25.0 N</span> acts on it.</p>',
      fields:[
        num('Work done by the normal force, <i>W</i><sub>N</sub>:', 0, { unit:J, atol:0.01, miss:'The normal force is perpendicular to the surface, and so to the motion: \u03C6 = 90\u00B0.' }),
        num('Work done by friction, <i>W</i><sub>f</sub>:', -200, { unit:J, traps:[ { v:200, msg:SIGN + ' Friction points up the incline while the block moves down: \u03C6 = 180\u00B0.' } ] }),
        num('Work done by gravity, <i>W</i><sub>g</sub>:', 288, { unit:J, traps:[
          { v:960, msg:'<i>F</i><sub>g</sub><i>d</i> assumes gravity points along the incline. The angle between the (vertical) weight and the displacement has cos \u03C6 = <i>L</i>/<i>d</i>, so <i>W</i><sub>g</sub> = <i>F</i><sub>g</sub><i>L</i>.' },
          { v:-288, msg:'The block moves down, the same way gravity pulls: the work is positive.' } ] }),
        num('Net work on the block, <i>W</i><sub>net</sub>:', 88, { unit:J, traps:[ { v:488, msg:'Friction work is negative: add \u2212200 J, not +200 J.' } ] }),
        ch('So, while sliding the 8.00 m, the block\u2019s kinetic energy\u2026', [['up','increases by 88 J'],['down','decreases by 88 J'],['same','stays the same']], 'up',
          { fb:{ down:'<i>W</i><sub>net</sub> is positive, so \u0394<i>K</i> is positive.', same:'<i>W</i><sub>net</sub> = \u0394<i>K</i> is not zero.' } })
      ],
      hint:['The angle between the weight and the displacement is not the incline angle. Use the geometry: cos \u03C6 = <i>L</i>/<i>d</i>.', 'Then add the three works, keeping their signs.'],
      wrap:'<p><i>W</i><sub>N</sub> = 0, <i>W</i><sub>f</sub> = \u2212200 J, <i>W</i><sub>g</sub> = <i>F</i><sub>g</sub><i>L</i> = 288 J, so <b><i>W</i><sub>net</sub> = 88 J = \u0394<i>K</i></b>. Gravity\u2019s work depends only on the vertical drop, not on the path length.</p>' },
      G.scene(G.incline({ theta:Math.asin(2.4 / 8) / R, obj:'block', at:0.3, end:0.92, d0:0.3, forces:['g','N','f'], vdir:'down', dlab:'d = 8.00 m', hlab:'L', h0:0.3, h1:0.92, thetaLab:'', aria:'A block slides a distance d down an incline, dropping a height L. Arrows show its weight, the normal force, and friction pointing up the incline.' }),
        { states:[ { name:'Start (at rest)', v:{ K:0, Ug:288, Th:0 } }, { name:'After 8.00 m', v:{ K:88, Ug:0, Th:200 } } ], note:'Assumes the block starts from rest; U = 0 at the end point. Friction turns 200 J into thermal energy.' })),

    mk({ tab:'Vectors', title:'Work from components',
      given:'<p>A single constant force <span class="utm"><b>F</b> = (4.00 <b>\u00EE</b> + 3.00 <b>\u0135</b>) N</span> acts on a 2.00-kg particle as it moves from the origin to <span class="utm"><b>r</b> = (2.50 <b>\u00EE</b> \u2212 5.00 <b>\u0135</b>) m</span>. Its speed at the origin is 4.00 m/s.</p>',
      fields:[
        num('Work done by the force, <i>W</i> = <b>F</b>\u00B7<b>r</b>:', -5, { unit:J, traps:[
          { v:5, msg:SIGN + ' (4.00)(2.50) + (3.00)(\u22125.00) = 10.0 \u2212 15.0.' },
          { v:25, msg:'<i>F<sub>y</sub></i>\u0394<i>y</i> = (3.00 N)(\u22125.00 m) is negative.' } ] }),
        ch('Because this is the only force, the particle\u2019s speed at <b>r</b> is\u2026', [['less','less than 4.00 m/s'],['more','more than 4.00 m/s'],['same','still 4.00 m/s']], 'less',
          { fb:{ more:'The net work is negative, so the kinetic energy decreases.', same:'The net work is not zero.' } }),
        num('Speed at <b>r</b>:', Math.sqrt(11), { unit:MS, traps:[
          { v:Math.sqrt(21), msg:'You added the work. <i>W</i> is negative: \u00BD<i>mv</i><sub>f</sub>\u00B2 = \u00BD<i>mv</i><sub>i</sub>\u00B2 + <i>W</i>.' },
          { v:Math.sqrt(6), msg:'Solve carefully: <i>v</i><sub>f</sub>\u00B2 = <i>v</i><sub>i</sub>\u00B2 + 2<i>W</i>/<i>m</i> = 16.0 + 2(\u22125.00)/2.00.' } ] }),
        num('If <b>F</b> is a conservative force, the change in potential energy \u0394<i>U</i>:', 5, { unit:J, traps:[ { v:-5, msg:'\u0394<i>U</i> = \u2212<i>W</i>: the force did negative work, so the potential energy went up.' } ] })
      ],
      hint:['Multiply matching components and add: <i>F<sub>x</sub></i>\u0394<i>x</i> + <i>F<sub>y</sub></i>\u0394<i>y</i>.', '<i>v</i><sub>f</sub> = \u221A(<i>v</i><sub>i</sub>\u00B2 + 2<i>W</i>/<i>m</i>).'],
      wrap:'<p><i>W</i> = 10.0 \u2212 15.0 = <b>\u22125.00 J</b>, so <i>v</i><sub>f</sub> = \u221A(16.0 \u2212 5.00) = <b>3.32 m/s</b> and \u0394<i>U</i> = +5.00 J. The kinetic energy lost went into potential energy.</p>' },
      G.scene(G.vecWork(), { states:[ { name:'At the origin', v:{ K:16, U:0 } }, { name:'At r', v:{ K:11, U:5 } } ], note:'U = 0 chosen at the origin.' })),

    mk({ tab:'Stopping', title:'The work\u2013energy theorem: stopping a car',
      given:'<p>A 1200-kg car moving at <span class="utm">20.0 m/s</span> brakes to a stop on a level road. The braking force is a constant <span class="utm">6000 N</span>.</p>',
      fields:[
        num('Initial kinetic energy:', 240000, { unit:J, traps:[ { v:480000, msg:'Remember the \u00BD in \u00BD<i>mv</i>\u00B2.' }, { v:12000, msg:'Square the speed.' } ] }),
        num('Net work done on the car while stopping:', -240000, { unit:J, traps:[ { v:240000, msg:SIGN + ' The car loses all its kinetic energy: <i>W</i><sub>net</sub> = 0 \u2212 <i>K</i><sub>i</sub>.' } ] }),
        num('Stopping distance:', 40, { unit:M, traps:[ { v:80, msg:'Check the \u00BD in the kinetic energy.' } ] }),
        ch('At 40.0 m/s, with the same braking force, the stopping distance would be\u2026', [['2','2 times as long'],['4','4 times as long'],['1','the same']], '4',
          { fb:{ '2':'The distance is proportional to <i>K</i>, which depends on <i>v</i>\u00B2: doubling <i>v</i> quadruples <i>K</i>.', '1':'A faster car has more kinetic energy to remove.' } })
      ],
      hint:'<i>W</i><sub>net</sub> = \u2212<i>F d</i> = \u0394<i>K</i> = 0 \u2212 \u00BD<i>mv</i><sub>i</sub>\u00B2.',
      wrap:'<p><i>K</i><sub>i</sub> = 2.40\u00D710<sup>5</sup> J, so <i>d</i> = 2.40\u00D710<sup>5</sup> J / 6000 N = <b>40.0 m</b>. Twice the speed means four times the kinetic energy and four times the stopping distance (160 m).</p>' },
      G.scene(G.car(), { states:[ { name:'Braking starts', v:{ K:240000, Th:0 } }, { name:'Stopped', v:{ K:0, Th:240000 } } ], note:'The kinetic energy ends up as thermal energy, mostly in the brakes.' }))
    ] },

  /* ================================ STAGE 2 ================================ */
  { name:'Kinetic energy, potential energy and the reference level',
    subtitle:'Write down each kind of energy at each instant. The zero of potential energy is your choice; the physics is in the changes.',
    instr:INSTR, ruleTitle:'K, U and E', rule:ENERGY_RULE,
    doneMsg:'You can write the energy of a system at any instant. Next: use conservation of mechanical energy to solve for speeds and heights.',
    items:[
    mk({ tab:'Tossed ball', title:'A ball tossed at an angle',
      given:'<p>A 0.250-kg ball is tossed at <span class="utm">18.0 m/s</span>, 50.0\u00B0 above the horizontal, from <span class="utm">1.50 m</span> above the ground. Ignore air resistance. Use the ground as the reference level.</p>',
      fields:[
        num('Mechanical energy the instant it is tossed, <i>E</i><sub>i</sub>:', tE, { unit:J, traps:[
          { v:40.5, msg:'That is the kinetic energy only. The ball starts 1.50 m above the reference level: add <i>mgy</i><sub>i</sub>.' },
          { v:0.25 * 324 + 0.25 * g * 1.5, msg:'Remember the \u00BD in \u00BD<i>mv</i>\u00B2.' } ] }),
        ch('Mechanical energy at the highest point:', [['same','The same as at the start'],['less','Less than at the start: some became height'],['zero','Zero']], 'same',
          { fb:{ less:'Kinetic energy becomes potential energy, but their sum does not change: no air resistance.', zero:'Only the vertical velocity is zero at the top. And <i>E</i> is conserved anyway.' } }),
        num('Speed at the highest point:', tVx, { unit:MS, traps:[
          { v:0, atol:0.01, msg:'Only the <i>vertical</i> velocity is zero at the top. The horizontal velocity, <i>v</i> cos 50.0\u00B0, never changes.' },
          { v:18 * Math.sin(50 * R), msg:'The horizontal component is <i>v</i> cos 50.0\u00B0.' } ] }),
        num('Kinetic energy at the highest point:', tK, { unit:J, traps:[ { v:0, atol:0.01, msg:'The ball is still moving horizontally at the top.' } ] }),
        num('Highest point above the ground, <i>y</i><sub>max</sub>:', tY, { unit:M, traps:[
          { v:tE / (0.25 * g), msg:'That assumes all the energy is potential at the top. Subtract the kinetic energy that remains.' },
          { v:tY - 1.5, msg:'That is the height above the launch point. The question asks relative to the ground.' } ] })
      ],
      hint:['<i>E</i><sub>i</sub> = \u00BD<i>mv</i><sub>i</sub>\u00B2 + <i>mgy</i><sub>i</sub>.', 'At the top: <i>E</i><sub>i</sub> = \u00BD<i>mv</i><sub>top</sub>\u00B2 + <i>mgy</i><sub>max</sub>, with <i>v</i><sub>top</sub> = <i>v</i><sub>i</sub> cos 50.0\u00B0.'],
      wrap:'<p><i>E</i> = 40.5 + 3.68 = <b>44.2 J</b> at every instant. At the top, <i>v</i> = 11.6 m/s, <i>K</i> = 16.7 J, so <i>U</i> = 27.4 J and <b><i>y</i><sub>max</sub> = 11.2 m</b>. (Kinematics gives the same: 1.50 + (13.79)\u00B2/(2\u00B79.8).)</p>' },
      G.scene(G.toss({ v:18, a:50, y0:1.5, aria:'A ball is tossed at 50 degrees above the horizontal from 1.50 m above the ground. At the top of its path it still moves horizontally.' }),
        { states:[ { name:'Tossed', v:{ K:40.5, Ug:3.675 } }, { name:'Highest point', v:{ K:tK, Ug:tE - tK } } ] })),

    mk({ tab:'Reference level', title:'Where is U = 0? It does not matter',
      given:'<p>A 1.50-kg book is moved from a shelf 2.20 m above the floor to a table 0.80 m above the floor. Move the dashed <b>U = 0</b> line with the slider and watch the bars.</p>',
      fields:[
        num('<i>U</i><sub>i</sub> (on the shelf), with <i>U</i> = 0 at the floor:', 1.5 * g * 2.2, { unit:J }),
        num('<i>U</i><sub>f</sub> (on the table), with <i>U</i> = 0 at the floor:', 1.5 * g * 0.8, { unit:J }),
        num('\u0394<i>U</i> = <i>U</i><sub>f</sub> \u2212 <i>U</i><sub>i</sub>, with <i>U</i> = 0 at the floor:', -1.5 * g * 1.4, { unit:J, traps:[ { v:1.5 * g * 1.4, msg:'Final minus initial: the book went down, so its potential energy decreased.' } ] }),
        num('<i>U</i><sub>i</sub> with <i>U</i> = 0 at the <b>table</b>:', 1.5 * g * 1.4, { unit:J }),
        num('<i>U</i><sub>f</sub> with <i>U</i> = 0 at the <b>shelf</b>:', -1.5 * g * 1.4, { unit:J, traps:[ { v:1.5 * g * 1.4, msg:'The table is 1.40 m <i>below</i> the reference level, so <i>y</i> = \u22121.40 m and <i>U</i> is negative.' } ] }),
        ch('Changing the reference level\u2026', [['u','changes the values of U, but not \u0394U'],['both','changes both U and \u0394U'],['none','changes neither']], 'u',
          { fb:{ both:'Watch the red bar as you move the slider: its length never changes.', none:'Watch the U bars as you move the slider: the values do change.' } })
      ],
      hint:'<i>U</i> = <i>mgy</i>, with <i>y</i> measured from the dashed line (negative below it).',
      wrap:'<p>Whatever the reference, <b>\u0394<i>U</i> = \u221220.6 J</b>. Pick the reference that makes the algebra easiest, usually the lowest point of the motion, and keep it for the whole problem.</p>' },
      G.scene(G.refScene(), null, G.refInit, G.slider('Reference level (U = 0) at:', 0, 2.4, 0.2, 0, 'm'))),

    mk({ tab:'Twice as fast', title:'How high for twice the speed?',
      given:'<p>A block released from rest slides down a frictionless ramp of height <span class="utm"><i>h</i><sub>1</sub> = 1.20 m</span> and reaches speed <i>v</i> at the bottom.</p>',
      fields:[
        num('Speed <i>v</i> at the bottom:', Math.sqrt(2 * g * 1.2), { unit:MS, traps:[ { v:2 * g * 1.2, msg:'That is <i>v</i>\u00B2. Take the square root.' }, { v:Math.sqrt(g * 1.2), msg:'<i>mgh</i> = \u00BD<i>mv</i>\u00B2 gives <i>v</i> = \u221A(2<i>gh</i>).' } ] }),
        ch('To reach speed 2<i>v</i> at the bottom, the new ramp must be\u2026', [['2','2 times as high'],['4','4 times as high'],['r2','\u221A2 times as high']], '4',
          { fb:{ '2':'<i>h</i> = <i>v</i>\u00B2/(2<i>g</i>): the height goes with the <i>square</i> of the speed.', r2:'<i>h</i> = <i>v</i>\u00B2/(2<i>g</i>): doubling <i>v</i> multiplies <i>h</i> by 2\u00B2.' } }),
        num('Check: speed at the bottom of a 4.80 m ramp:', Math.sqrt(2 * g * 4.8), { unit:MS }),
        ch('Does the shape or steepness of the frictionless ramp change the final speed?', [['no','No: only the height dropped matters'],['yes','Yes: a steeper ramp gives a larger speed']], 'no',
          { fb:{ yes:'A steeper ramp gets the block to the bottom sooner, but with the same speed: <i>mgh</i> = \u00BD<i>mv</i>\u00B2 has no angle in it.' } })
      ],
      hint:'<i>mgh</i> = \u00BD<i>mv</i>\u00B2, so <i>h</i> = <i>v</i>\u00B2/(2<i>g</i>).',
      wrap:'<p><i>v</i> = \u221A(2\u00B79.8\u00B71.20) = 4.85 m/s. From 4.80 m: 9.70 m/s, exactly twice. <b><i>h</i><sub>2</sub> = 4<i>h</i><sub>1</sub></b>: speed goes as \u221A<i>h</i>.</p>' },
      G.scene(G.twoRamps(), { unit:'J/kg', states:[ { name:'Top of 1.20 m ramp', v:{ K:0, Ug:g * 1.2 } }, { name:'Bottom', v:{ K:g * 1.2, Ug:0 } } ], note:'Energies per kilogram of block (the mass cancels).' }))
    ] },

  /* ================================ STAGE 3 ================================ */
  { name:'Conservation of mechanical energy',
    subtitle:'When only gravity does work, the energy just changes form. Find speeds and heights without ever needing the time or the path.',
    instr:INSTR, ruleTitle:'Conservation of mechanical energy', rule:CONS_RULE,
    doneMsg:'',
    items:[
    mk({ tab:'Straight up', title:'A ball thrown straight up',
      given:'<p>A ball is thrown straight up at <span class="utm"><i>v</i><sub>1</sub> = 9.00 m/s</span> from <span class="utm"><i>y</i><sub>1</sub> = 1.20 m</span> above the ground. Ignore air resistance.</p>',
      fields:[
        num('Maximum height above the ground, <i>y</i><sub>max</sub>:', 81 / 19.6 + 1.2, { unit:M, traps:[ { v:81 / 19.6, msg:'That is the rise above the release point. Add <i>y</i><sub>1</sub>.' } ] }),
        num('Speed when the ball passes <i>y</i><sub>2</sub> = 3.00 m:', Math.sqrt(81 - 19.6 * 1.8), { unit:MS, traps:[ { v:Math.sqrt(81 - 19.6 * 3), msg:'Use the change in height, <i>y</i><sub>1</sub> \u2212 <i>y</i><sub>2</sub> = \u22121.80 m, not <i>y</i><sub>2</sub> alone.' } ] }),
        num('Speed just before it hits the ground:', Math.sqrt(81 + 19.6 * 1.2), { unit:MS, traps:[ { v:9, msg:'9.00 m/s is the speed when it passes the release height on the way down. It falls 1.20 m more.' } ] }),
        ch('Would a heavier ball (same launch speed) go higher?', [['no','No: the mass cancels'],['yes','Yes'],['lower','No, it would go lower']], 'no',
          { fb:{ yes:'Every term has a factor <i>m</i>: \u00BD<i>mv</i>\u00B2 = <i>mg</i>\u0394<i>y</i>.', lower:'Every term has a factor <i>m</i>, so it cancels (without air resistance).' } })
      ],
      hint:'<i>v</i><sub>2</sub> = \u221A[<i>v</i><sub>1</sub>\u00B2 + 2<i>g</i>(<i>y</i><sub>1</sub> \u2212 <i>y</i><sub>2</sub>)]; at the top <i>v</i> = 0.',
      wrap:'<p><i>y</i><sub>max</sub> = 81/19.6 + 1.20 = <b>5.33 m</b>; at 3.00 m the speed is <b>6.76 m/s</b> (on the way up <i>and</i> on the way down); it lands at <b>10.2 m/s</b>.</p>' },
      G.scene(G.vtoss(), { unit:'J/kg', states:[ { name:'Release', v:{ K:40.5, Ug:g * 1.2 } }, { name:'At 3.00 m', v:{ K:40.5 + g * 1.2 - g * 3, Ug:g * 3 } }, { name:'Top', v:{ K:0, Ug:40.5 + g * 1.2 } } ], note:'Energies per kilogram; U = 0 at the ground.' })),

    mk({ tab:'Pendulum', title:'A simple pendulum',
      given:'<p>A 0.200-kg bob hangs on a 1.50-m string. It is pulled aside to <span class="utm">\u03B8<sub>max</sub> = 40.0\u00B0</span> from the vertical and released from rest. Use the lowest point as the reference level.</p>',
      fields:[
        num('Height of the bob above the lowest point when released, <i>h</i>:', pH, { unit:M, traps:[ { v:1.5 * Math.cos(40 * R), msg:'<i>L</i> cos \u03B8 is the distance from the pivot down to the bob. The height above the lowest point is <i>L</i> \u2212 <i>L</i> cos \u03B8.' }, { v:1.5 * Math.sin(40 * R), msg:'<i>L</i> sin \u03B8 is the sideways distance. The height is <i>L</i>(1 \u2212 cos \u03B8).' } ] }),
        num('Mechanical energy at release:', pE, { unit:J }),
        num('Speed at the lowest point:', pV, { unit:MS, traps:[ { v:Math.sqrt(2 * g * 1.5), msg:'Use the height dropped, <i>h</i>, not the string length.' } ] }),
        num('Speed when the string makes 20.0\u00B0 with the vertical:', pV2, { unit:MS, traps:[
          { v:Math.sqrt(2 * g * 1.5 * (1 - Math.cos(20 * R))), msg:'That uses only the height of the 20\u00B0 position. The bob has dropped from <i>h</i> down to <i>y</i> = <i>L</i>(1 \u2212 cos 20\u00B0): use <i>h</i> \u2212 <i>y</i>.' } ] }),
        ch('Does the string tension change the bob\u2019s mechanical energy?', [['no','No: it is always perpendicular to the motion'],['yes','Yes: it pulls on the bob the whole time']], 'no',
          { fb:{ yes:'The tension is along the string, the motion is along the arc: they are perpendicular, so the tension does no work.' } })
      ],
      hint:['<i>h</i> = <i>L</i>(1 \u2212 cos \u03B8<sub>max</sub>).', 'At any angle: <i>v</i> = \u221A[2<i>gL</i>(cos \u03B8 \u2212 cos \u03B8<sub>max</sub>)].'],
      wrap:'<p><i>h</i> = 0.351 m, <i>E</i> = 0.688 J, <b><i>v</i><sub>max</sub> = 2.62 m/s</b> at the bottom and <b>2.26 m/s</b> at 20.0\u00B0. The mass cancels in the speeds.</p>' },
      G.scene(G.pendulum({ tmax:40, t2:20 }), { states:[ { name:'Release (40\u00B0)', v:{ K:0, Ug:pE } }, { name:'At 20\u00B0', v:{ K:0.1 * pV2 * pV2, Ug:pE - 0.1 * pV2 * pV2 } }, { name:'Lowest point', v:{ K:pE, Ug:0 } } ] })),

    mk({ tab:'Ramp', title:'Sliding down a frictionless ramp',
      given:'<p>A block starts from rest and slides <span class="utm"><i>d</i> = 3.00 m</span> down a frictionless ramp inclined at <span class="utm">\u03B8 = 25.0\u00B0</span>.</p>',
      fields:[
        num('Vertical drop <i>h</i>:', rH, { unit:M, traps:[ { v:3 * Math.cos(25 * R), msg:'The vertical side is opposite the angle: <i>h</i> = <i>d</i> sin \u03B8.' }, { v:3, msg:'<i>d</i> is measured along the ramp. The drop is <i>d</i> sin \u03B8.' } ] }),
        num('Speed after sliding 3.00 m:', rV, { unit:MS, traps:[ { v:Math.sqrt(2 * g * 3 * Math.cos(25 * R)), msg:'Use <i>h</i> = <i>d</i> sin \u03B8, not cos \u03B8.' }, { v:Math.sqrt(2 * g * 3), msg:'That treats the 3.00 m as a vertical drop.' } ] }),
        ch('Why don\u2019t we need the normal force?', [['perp','It is perpendicular to the motion, so it does no work'],['small','It is small compared with gravity'],['cancel','It cancels gravity']], 'perp',
          { fb:{ small:'It is not small (it is <i>mg</i> cos \u03B8). It does no work because it is perpendicular to the motion.', cancel:'It balances only the perpendicular part of gravity. It drops out because it does no work.' } })
      ],
      hint:'<i>mgd</i> sin \u03B8 = \u00BD<i>mv</i>\u00B2, so <i>v</i> = \u221A(2<i>gd</i> sin \u03B8).',
      wrap:'<p><i>h</i> = 3.00 sin 25.0\u00B0 = 1.27 m and <b><i>v</i> = 4.98 m/s</b>, the same as falling straight down 1.27 m.</p>' },
      G.scene(G.incline({ theta:25, obj:'block', at:0.1, end:0.9, vdir:'down', dlab:'d', hlab:'h', h0:0.1, h1:0.9, aria:'A block slides a distance d down a frictionless incline at 25 degrees, dropping a height h.' }),
        { unit:'J/kg', states:[ { name:'Start', v:{ K:0, Ug:g * rH } }, { name:'After 3.00 m', v:{ K:g * rH, Ug:0 } } ], note:'Energies per kilogram.' })),

    mk({ tab:'Off a cliff', title:'A projectile from a cliff',
      given:'<p>A 0.400-kg ball is launched from point <i>P</i> with a horizontal velocity component of <span class="utm">25.0 m/s</span>. It rises to <span class="utm">15.0 m</span> above <i>P</i>, then lands at <i>Q</i>, <span class="utm">45.0 m</span> below <i>P</i>. Use <i>U</i> = 0 at the level of <i>P</i>.</p>',
      fields:[
        num('Vertical component of the launch velocity, <i>v</i><sub>0<i>y</i></sub>:', cVy, { unit:MS, traps:[ { v:Math.sqrt(625 + 2 * g * 15), msg:'At the top, the ball still has its horizontal speed. Only \u00BD<i>mv</i><sub>0<i>y</i></sub>\u00B2 turns into <i>mgh</i>.' } ] }),
        num('Launch speed <i>v</i><sub>0</sub>:', cV0, { unit:MS, traps:[ { v:25 + cVy, msg:'Components combine with Pythagoras: <i>v</i><sub>0</sub> = \u221A(<i>v</i><sub>0<i>x</i></sub>\u00B2 + <i>v</i><sub>0<i>y</i></sub>\u00B2).' } ] }),
        num('Speed at <i>Q</i>:', cVq, { unit:MS, traps:[
          { v:Math.sqrt(2 * g * 60), msg:'That ignores the horizontal motion. The ball still has \u00BD<i>mv</i><sub>0<i>x</i></sub>\u00B2 at the top and keeps it.' },
          { v:cV0, msg:'Q is 45.0 m below P: <i>U</i><sub>Q</sub> = \u2212<i>mg</i>(45.0 m), so the ball speeds up.' } ] }),
        ch('Did you need the mass, or the time of flight?', [['neither','Neither'],['mass','Only the mass'],['time','Only the time']], 'neither',
          { fb:{ mass:'The mass cancels from every term.', time:'Energy conservation never needs the time.' } })
      ],
      hint:['Between <i>P</i> and the top: \u00BD<i>mv</i><sub>0<i>y</i></sub>\u00B2 = <i>mgh</i> (the horizontal kinetic energy is the same at both instants).', 'Between <i>P</i> and <i>Q</i>: \u00BD<i>mv</i><sub>0</sub>\u00B2 = \u00BD<i>mv</i><sub>Q</sub>\u00B2 \u2212 <i>mg</i>(45.0 m).'],
      wrap:'<p><i>v</i><sub>0<i>y</i></sub> = \u221A(2\u00B79.8\u00B715.0) = 17.1 m/s, <i>v</i><sub>0</sub> = 30.3 m/s, and <b><i>v</i><sub>Q</sub> = \u221A(30.3\u00B2 + 2\u00B79.8\u00B745.0) = 42.4 m/s</b>. Below the reference level, <i>U</i> is negative.</p>' },
      G.scene(G.cliff(), { states:[ { name:'At P', v:{ K:cK, Ug:0 } }, { name:'Top', v:{ K:125, Ug:0.4 * g * 15 } }, { name:'At Q', v:{ K:cK + 0.4 * g * 45, Ug:-0.4 * g * 45 } } ], note:'U = 0 at the level of P, so U is negative at Q.' })),

    mk({ tab:'Water slide', title:'A water slide that launches the rider',
      given:'<p>A child starts from rest at the top of a frictionless water slide, <span class="utm"><i>h</i> = 6.00 m</span> above its lowest point. She leaves the slide at height <span class="utm"><i>h</i>/5 = 1.20 m</span>, moving at <span class="utm">\u03B8 = 35.0\u00B0</span> above the horizontal. Use the lowest point as the reference.</p>',
      fields:[
        num('Speed as she leaves the slide:', sV, { unit:MS, traps:[ { v:Math.sqrt(2 * g * 6), msg:'She leaves 1.20 m above the lowest point, so she has dropped only 4.80 m.' } ] }),
        num('Speed at the top of her flight:', sVx, { unit:MS, traps:[ { v:0, atol:0.01, msg:'At the top of the flight she still moves horizontally at <i>v</i> cos \u03B8.' }, { v:sV * Math.sin(35 * R), msg:'Horizontal component: <i>v</i> cos \u03B8.' } ] }),
        num('Maximum height of her flight above the lowest point, <i>y</i><sub>max</sub>:', sY, { unit:M, traps:[
          { v:6, msg:'She cannot return to <i>h</i>: she still has horizontal kinetic energy at the top.' },
          { v:sY - 1.2, msg:'That is the rise above the launch point. Measure from the lowest point (add 1.20 m).' } ] }),
        ch('Which expression matches your result?', [['a','ymax = (h/5)(5 \u2212 4 cos\u00B2\u03B8)'],['b','ymax = (h/5)(5 \u2212 4 sin\u00B2\u03B8)'],['c','ymax = (4h/5) sin\u00B2\u03B8']], 'a',
          { fb:{ b:'The kinetic energy left at the top uses the horizontal speed, so it has cos\u00B2\u03B8.', c:'That is only the rise above the launch point, and it is measured from <i>h</i>/5.' } })
      ],
      hint:['<i>mgh</i> = <i>mg</i>(<i>h</i>/5) + \u00BD<i>mv</i>\u00B2 gives <i>v</i> = \u221A(8<i>gh</i>/5).', '<i>mgh</i> = <i>mgy</i><sub>max</sub> + \u00BD<i>m</i>(<i>v</i> cos \u03B8)\u00B2.'],
      wrap:'<p><i>v</i> = \u221A(8\u00B79.8\u00B76.00/5) = 9.70 m/s; at the top of the flight she moves at 7.95 m/s, so <b><i>y</i><sub>max</sub> = (<i>h</i>/5)(5 \u2212 4 cos\u00B235.0\u00B0) = 2.78 m</b>, well below 6.00 m.</p>' },
      G.scene(G.slide(), { unit:'J/kg', states:[ { name:'Top of slide', v:{ K:0, Ug:g * 6 } }, { name:'Leaves slide', v:{ K:0.5 * sV * sV, Ug:g * 1.2 } }, { name:'Top of flight', v:{ K:0.5 * sVx * sVx, Ug:g * sY } } ], note:'Energies per kilogram; U = 0 at the lowest point of the slide.' }))
    ] }
  ]
};
U.start(thisq, TUT);
})();
