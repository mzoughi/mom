/* =====================================================================
   ENERGY TUTORIAL 3 \u2014 SYSTEMS AND ROTATIONAL KINETIC ENERGY
   (en-tut-t3.js)  Load after unc-tut-core.js and en-tut-figs.js.
Stage 1: systems of connected objects (Atwood machine in two steps: the system
            and its energies, then the motion; block on a table,
            incline + pulley + spring)
   Stage 2: rolling objects (spinning up a sphere, cylinder down a ramp,
            ring up a ramp, the rolling race)
   Stage 3: pulleys and flywheels with inertia (falling mass on a flywheel,
            how long it takes, a massive pulley between two blocks)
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

var SYS_RULE =
  '<p>Treat everything that moves as <b>one system</b>. Add up the energy of every part:</p>'
  + EQ('<i>E</i> = \u00BD<i>m</i><sub>1</sub><i>v</i><sub>1</sub>' + SQ + ' + \u00BD<i>m</i><sub>2</sub><i>v</i><sub>2</sub>' + SQ + ' + <i>m</i><sub>1</sub><i>gy</i><sub>1</sub> + <i>m</i><sub>2</sub><i>gy</i><sub>2</sub> + \u00BD<i>kx</i>' + SQ + ' + \u2026')
  + '<ul><li>Objects joined by a taut string move with the <b>same speed</b> and through the <b>same distance</b>.</li>'
  + '<li>Each object can have its own reference level. Only changes matter.</li>'
  + '<li>An object moving horizontally has no change in <i>U</i><sub>g</sub>. On an incline, a distance <i>d</i> along the slope is a height change <i>d</i> sin \u03B8.</li>'
  + '<li>Tension is internal to the system: for a light string over a light, frictionless pulley it does zero net work.</li></ul>';
var ROLL_RULE =
  EQ('<i>K</i> = \u00BD<i>Mv</i><sub>CM</sub>' + SQ + ' + \u00BD<i>I</i><sub>CM</sub>\u03C9' + SQ)
  + '<p><b>Rolling without slipping:</b> <i>v</i><sub>CM</sub> = \u03C9<i>R</i>, with <i>R</i> the radius it rolls on. Then</p>'
  + EQ('<i>K</i> = \u00BD(<i>M</i> + ' + fr('<i>I</i><sub>CM</sub>', '<i>R</i>' + SQ) + ')<i>v</i><sub>CM</sub>' + SQ)
  + '<ul><li>Thin hoop: <i>I</i> = <i>MR</i>' + SQ + '</li><li>Thick ring: <i>I</i> = \u00BD<i>M</i>(<i>R</i><sub>i</sub>' + SQ + ' + <i>R</i><sub>o</sub>' + SQ + ')</li>'
  + '<li>Solid disk or cylinder: <i>I</i> = \u00BD<i>MR</i>' + SQ + '</li><li>Solid sphere: <i>I</i> = \u2156<i>MR</i>' + SQ + '</li></ul>'
  + '<p>The static friction that makes it roll does <b>no work</b> (the contact point is momentarily at rest), so mechanical energy is conserved.</p>';
var PUL_RULE =
  '<p>A string that does not slip on a pulley or flywheel of radius <i>R</i> ties the motions together: <i>v</i> = \u03C9<i>R</i>. The wheel\u2019s kinetic energy is</p>'
  + EQ('\u00BD<i>I</i>\u03C9' + SQ + ' = \u00BD(' + fr('<i>I</i>', '<i>R</i>' + SQ) + ')<i>v</i>' + SQ)
  + '<p>so the wheel acts like an extra mass <i>I</i>/<i>R</i>' + SQ + ' that moves without changing height. For a uniform disk, <i>I</i>/<i>R</i>' + SQ + ' = <i>M</i>/2.</p>'
  + '<p><b>Time from energy:</b> the energy equation gives <i>v</i> after a distance <i>L</i>. If the acceleration is constant and the start is from rest, <i>v</i>' + SQ + ' = 2<i>aL</i> gives <i>a</i>, and then <i>t</i> = <i>v</i>/<i>a</i> = 2<i>L</i>/<i>v</i>.</p>';

/* ---------------- numbers ---------------- */
var aV = Math.sqrt(2 * 1 * g * 1.2 / 5);
var bV = Math.sqrt(2 * 1.5 * g * 0.8 / 5.5), bWf = -0.15 * 4 * g * 0.8, bV2 = Math.sqrt(2 * (1.5 * g * 0.8 + bWf) / 5.5);
var cU1 = -25 * g * 0.25, cU2 = 15 * g * 0.25 * Math.sin(35 * R), cUs = -0.5 * 300 * 0.0625, cV = Math.sqrt(2 * (-cU1 - cU2 - cUs) / 40);
var yV = Math.sqrt(4 / 3 * g * 2 * Math.sin(20 * R));
var rI = 0.5 * 1.5 * (0.0016 + 0.0025), rK = 0.5 * (rI / 0.0025 + 1.5) * 6.25, rD = rK / (1.5 * g * Math.sin(25 * R));
var fV = Math.sqrt(2 * g * 1.5 / (1 + 6 / 4));
var tA = g * 0.5 * 0.01 / (0.5 * 0.01 + 0.08), tV = Math.sqrt(2 * tA * 1.2), tT = Math.sqrt(2 * 1.2 / tA);
var mV = Math.sqrt(2 * 1.5 * g * 0.8 / 6.5);

var TUT = {
id:'e3', title:'Energy Tutorial 3: Systems and rotational kinetic energy', grade:'sf', challenge:true,
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Systems of connected objects',
    subtitle:'When objects are tied together, energy flows between them. Write the energy of the whole system: every mass, every height, every spring.',
    instr:INSTR, ruleTitle:'Energy of a system', rule:SYS_RULE,
    doneMsg:'You can handle several objects at once. Next: objects that roll, which store energy in their spin as well.',
    items:[
    mk({ tab:'Atwood: system', title:'An Atwood machine: what is in the system?',
      given:'<p>A 3.00-kg block (<i>m</i><sub>1</sub>) hangs <span class="utm"><i>h</i> = 1.20 m</span> above the floor, tied by a light string over a light, frictionless pulley to a 2.00-kg block (<i>m</i><sub>2</sub>) resting on the floor. The system is released from rest. Use the floor as the reference level for both blocks.</p>',
      fields:[
        ch('To use gravitational potential energy, the system should be\u2026', [['all','both blocks, the string, the pulley and the Earth'],['blocks','the two blocks only'],['m1','the falling block m\u2081 only']], 'all',
          { fb:{ blocks:'Without the Earth in the system, gravity is an outside force: you would have to calculate its work instead of using <i>U</i><sub>g</sub> = <i>mgy</i>. Include the Earth.',
                 m1:'<i>m</i><sub>1</sub> alone does not keep its energy: the string pulls up on it and passes energy to <i>m</i><sub>2</sub>. Include everything that moves together, and the Earth.' } }),
        ch('Which kinds of energy does this system have?', [['kug','kinetic energy of each block and gravitational potential energy of each block'],['k1u1','kinetic and potential energy of m\u2081 only'],['spring','kinetic, gravitational and spring potential energy'],['rot','kinetic energy of the blocks and rotational kinetic energy of the pulley']], 'kug',
          { fb:{ k1u1:'<i>m</i><sub>2</sub> also moves and rises: it gains both kinds of energy.', spring:'There is no spring in this system.', rot:'The pulley is <b>light</b> (negligible mass), so its rotational kinetic energy is negligible. Pulleys with mass come in Stage 3.' } }),
        ch('Does any nonconservative force do net work on the system?', [['none','No: no friction or air resistance, and the string tension is internal'],['tension','Yes: the tension does work on both blocks'],['grav','Yes: gravity does work']], 'none',
          { fb:{ tension:'The tension does positive work on <i>m</i><sub>2</sub> and an equal amount of negative work on <i>m</i><sub>1</sub> (same force, same distance, opposite directions). Its net work is zero: it only moves energy from <i>m</i><sub>1</sub> to <i>m</i><sub>2</sub>.',
                 grav:'With the Earth inside the system, gravity is accounted for by the potential energy. So mechanical energy is conserved.' } }),
        num('At release: kinetic energy of <i>m</i><sub>1</sub>, <i>K</i><sub>1</sub>:', 0, { unit:J, miss:'Released from rest: <i>v</i> = 0.' }),
        num('At release: kinetic energy of <i>m</i><sub>2</sub>, <i>K</i><sub>2</sub>:', 0, { unit:J, miss:'Released from rest: <i>v</i> = 0.' }),
        num('At release: gravitational potential energy of <i>m</i><sub>1</sub>, <i>U</i><sub>1</sub>:', 3 * g * 1.2, { unit:J, traps:[ { v:3.6, msg:'<i>U</i> = <i>mgy</i>: include <i>g</i>.' } ] }),
        num('At release: gravitational potential energy of <i>m</i><sub>2</sub>, <i>U</i><sub>2</sub>:', 0, { unit:J, traps:[ { v:2 * g * 1.2, msg:'<i>m</i><sub>2</sub> starts on the floor, the reference level: <i>y</i> = 0.' } ], miss:'<i>m</i><sub>2</sub> starts on the floor, the reference level: <i>y</i> = 0.' }),
        num('Mechanical energy of the system, <i>E</i> = <i>K</i><sub>1</sub> + <i>K</i><sub>2</sub> + <i>U</i><sub>1</sub> + <i>U</i><sub>2</sub>:', 3 * g * 1.2, { unit:J, traps:[ { v:5 * g * 1.2, msg:'<i>m</i><sub>2</sub> starts on the floor: its <i>U</i><sub>g</sub> is zero.' } ] })
      ],
      hint:['Released from rest means both kinetic energies are zero.', '<i>U</i> = <i>mgy</i>, with <i>y</i> measured up from the floor.'],
      wrap:'<p>The system is the two blocks, the string, the light pulley and the Earth. At release, all <b>35.3 J</b> is <i>m</i><sub>1</sub>\u2019s gravitational potential energy. Only conservative forces do net work, so <i>E</i> stays 35.3 J as the blocks move: next we follow where it goes.</p>' },
      G.scene(G.atwood(), { states:[ { name:'Release', v:{ K:0, Ug:3 * g * 1.2 } } ], note:'All the energy starts as gravitational potential energy of m\u2081.' })),

    mk({ tab:'Atwood: motion', title:'An Atwood machine: when m\u2081 reaches the floor',
      given:'<p>The same Atwood machine: <i>m</i><sub>1</sub> = 3.00 kg released from rest 1.20 m above the floor, <i>m</i><sub>2</sub> = 2.00 kg starting on the floor, light pulley, floor as the reference level. You found <i>E</i> = 35.3 J. Follow the system to the instant <i>m</i><sub>1</sub> reaches the floor.</p>',
      fields:[
        num('Potential energy of <i>m</i><sub>1</sub> then, <i>U</i><sub>1</sub>:', 0, { unit:J, traps:[ { v:3 * g * 1.2, msg:'<i>m</i><sub>1</sub> is now on the floor: <i>y</i> = 0.' } ] }),
        num('Potential energy of <i>m</i><sub>2</sub> then, <i>U</i><sub>2</sub>:', 2 * g * 1.2, { unit:J, traps:[ { v:0, msg:'The string is taut: <i>m</i><sub>2</sub> has risen the same 1.20 m that <i>m</i><sub>1</sub> fell.' } ], miss:'The string is taut: <i>m</i><sub>2</sub> has risen the same 1.20 m that <i>m</i><sub>1</sub> fell.' }),
        ch('How do the speeds of the two blocks compare?', [['same','They are equal: the string makes them move together'],['m2','m\u2082 is faster because it is lighter'],['m1','m\u2081 is faster because it is falling']], 'same',
          { fb:{ m2:'A taut string makes both blocks move the same distance in the same time: same speed.', m1:'A taut string makes both blocks move the same distance in the same time: same speed.' } }),
        num('Total kinetic energy of the system, <i>K</i><sub>1</sub> + <i>K</i><sub>2</sub>:', 3 * g * 1.2 - 2 * g * 1.2, { unit:J, traps:[ { v:3 * g * 1.2, msg:'Not all of the 35.3 J is kinetic: <i>m</i><sub>2</sub> now has 23.5 J of potential energy. <i>K</i> = <i>E</i> \u2212 <i>U</i><sub>2</sub>.' } ] }),
        num('Speed of the blocks:', aV, { unit:MS, traps:[
          { v:Math.sqrt(2 * g * 1.2), msg:'That is free fall. <i>m</i><sub>1</sub> has to lift <i>m</i><sub>2</sub> and speed it up too.' },
          { v:Math.sqrt(2 * g * 1.2 * 3 / 5), msg:'Include the potential energy <i>m</i><sub>2</sub> gains: \u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>v</i>\u00B2 = <i>E</i> \u2212 <i>U</i><sub>2</sub>.' },
          { v:Math.sqrt(2 * g * 0.4), msg:'Both blocks share the kinetic energy: use <i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> = 5.00 kg in \u00BD<i>mv</i>\u00B2.' } ] }),
        num('Kinetic energy of <i>m</i><sub>1</sub>, <i>K</i><sub>1</sub>:', 1.5 * aV * aV, { unit:J }),
        num('Kinetic energy of <i>m</i><sub>2</sub>, <i>K</i><sub>2</sub>:', aV * aV, { unit:J }),
        num('After <i>m</i><sub>1</sub> lands, the string goes slack and <i>m</i><sub>2</sub> keeps rising. Maximum height of <i>m</i><sub>2</sub> above the floor:', 1.44, { unit:M, traps:[
          { v:1.2, msg:'<i>m</i><sub>2</sub> is still moving upward at 2.17 m/s when <i>m</i><sub>1</sub> lands.' },
          { v:0.24, msg:'That is the extra rise. Add the 1.20 m it had already risen.' } ] })
      ],
      hint:['<i>E</i> is still 35.3 J, and now <i>E</i> = <i>K</i><sub>1</sub> + <i>K</i><sub>2</sub> + <i>U</i><sub>2</sub>.', '\u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>v</i>\u00B2 = 11.8 J gives <i>v</i>. Then <i>K</i><sub>1</sub> = \u00BD<i>m</i><sub>1</sub><i>v</i>\u00B2 and <i>K</i><sub>2</sub> = \u00BD<i>m</i><sub>2</sub><i>v</i>\u00B2.', 'For <i>m</i><sub>2</sub> alone after the string goes slack: extra rise = <i>v</i>\u00B2/(2<i>g</i>).'],
      wrap:'<p>Of the 35.3 J, 23.5 J is now <i>m</i><sub>2</sub>\u2019s potential energy and 11.8 J is kinetic (7.06 J in <i>m</i><sub>1</sub>, 4.70 J in <i>m</i><sub>2</sub>), so <b><i>v</i> = 2.17 m/s</b>. Then <i>m</i><sub>2</sub> rises another 0.240 m, to <b>1.44 m</b>. When <i>m</i><sub>1</sub> hits the floor, its 7.06 J of kinetic energy is lost in the collision.</p>' },
      G.scene(G.atwood(), { states:[ { name:'Release', v:{ K:0, Ug:3 * g * 1.2, Th:0 } }, { name:'m\u2081 lands', v:{ K:2.5 * aV * aV, Ug:2 * g * 1.2, Th:0 } }, { name:'m\u2082 at top', v:{ K:0, Ug:2 * g * 1.44, Th:1.5 * aV * aV } } ], note:'The red bar on the right is m\u2081\u2019s kinetic energy, lost when it hits the floor.' })),

    mk({ tab:'Table', title:'A block on a table pulled by a hanging block',
      given:'<p>A 4.00-kg block (<i>m</i><sub>1</sub>) on a horizontal table is tied by a string over a light pulley to a hanging 1.50-kg block (<i>m</i><sub>2</sub>). Released from rest, <i>m</i><sub>2</sub> falls <span class="utm"><i>h</i> = 0.800 m</span>.</p>',
fields:[
        ch('As <i>m</i><sub>2</sub> falls, which energies of the system change?', [['a','kinetic energy of both blocks; gravitational potential energy of m\u2082 only'],['b','kinetic energy of both blocks; gravitational potential energy of both blocks'],['c','kinetic and gravitational potential energy of m\u2082 only']], 'a',
          { fb:{ b:'<i>m</i><sub>1</sub> slides horizontally: its height, and so its <i>U</i><sub>g</sub>, never changes.', c:'<i>m</i><sub>1</sub> speeds up too: it gains kinetic energy.' } }),
        num('If the table is frictionless, the speed after <i>m</i><sub>2</sub> falls 0.800 m:', bV, { unit:MS, traps:[
          { v:Math.sqrt(2 * g * 0.8), msg:'That is free fall. <i>m</i><sub>2</sub> also has to speed up <i>m</i><sub>1</sub>.' },
          { v:Math.sqrt(2 * 1.5 * g * 0.8 / 4), msg:'Both blocks move at <i>v</i>: the kinetic energy is \u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>v</i>\u00B2.' } ] }),
        num('Now the table is rough, \u03BC<sub>k</sub> = 0.150. Work done by friction on <i>m</i><sub>1</sub>:', bWf, { unit:J, traps:[
          { v:-bWf, msg:'Friction removes energy: its work is negative.' },
          { v:-0.15 * 1.5 * g * 0.8, msg:'Friction acts on <i>m</i><sub>1</sub>, the block on the table: <i>F</i><sub>N</sub> = <i>m</i><sub>1</sub><i>g</i>.' } ] }),
        num('Speed after <i>m</i><sub>2</sub> falls 0.800 m on the rough table:', bV2, { unit:MS, traps:[ { v:bV, msg:'That is the frictionless result. Include <i>W</i><sub>f</sub>: \u0394<i>K</i> + \u0394<i>U</i> = <i>W</i><sub>f</sub>.' } ] })
      ],
      hint:['<i>m</i><sub>2</sub><i>gh</i> = \u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>v</i>\u00B2 without friction.', 'With friction: <i>m</i><sub>2</sub><i>gh</i> \u2212 \u03BC<sub>k</sub><i>m</i><sub>1</sub><i>gh</i> = \u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>v</i>\u00B2.'],
      wrap:'<p>Frictionless: <i>v</i> = \u221A(2<i>m</i><sub>2</sub><i>gh</i>/(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)) = <b>2.07 m/s</b>. With friction, 4.70 J of the 11.76 J released becomes thermal energy and <b><i>v</i> = 1.60 m/s</b>.</p>' },
      G.scene(G.table({ rough:true }), { states:[ { name:'Release', v:{ K:0, Ug:1.5 * g * 0.8, Th:0 } }, { name:'After 0.800 m (rough)', v:{ K:2.75 * bV2 * bV2, Ug:0, Th:-bWf } } ], note:'U = 0 at the final position of m\u2082; m\u2081 never changes height.' })),

    mk({ tab:'Incline + spring', title:'Two blocks, an incline and a spring',
      given:'<p>A 25.0-kg block (<i>m</i><sub>1</sub>) hangs from a string that passes over a light, frictionless pulley to a 15.0-kg block (<i>m</i><sub>2</sub>) on a frictionless 35.0\u00B0 incline. Below <i>m</i><sub>1</sub>, a spring (<span class="utm"><i>k</i> = 300 N/m</span>) connects it to the floor. The spring starts <b>stretched</b> by 0.250 m, and the system is released from rest. Find the speed of the blocks when the spring reaches its natural length (so <i>m</i><sub>1</sub> has moved down 0.250 m).</p>',
fields:[
        ch('Which energies change as the blocks move?', [['all','kinetic and gravitational potential energy of both blocks, and the spring potential energy'],['nos','kinetic and gravitational potential energy of both blocks only'],['m1','kinetic, gravitational and spring potential energy of m\u2081 only']], 'all',
          { fb:{ nos:'The spring goes from stretched to relaxed: its energy changes too.', m1:'<i>m</i><sub>2</sub> speeds up and moves up the incline: its <i>K</i> and <i>U</i><sub>g</sub> change as well.' } }),
        num('Change in gravitational potential energy of <i>m</i><sub>1</sub>:', cU1, { unit:J, traps:[ { v:-cU1, msg:'<i>m</i><sub>1</sub> moves <b>down</b>: its potential energy decreases.' } ] }),
        num('Change in gravitational potential energy of <i>m</i><sub>2</sub>:', cU2, { unit:J, traps:[ { v:15 * g * 0.25, msg:'<i>m</i><sub>2</sub> moves 0.250 m <i>along the incline</i>; it rises only 0.250 sin 35.0\u00B0.' }, { v:-cU2, msg:'<i>m</i><sub>2</sub> moves up the incline: its potential energy increases.' } ] }),
        num('Change in spring potential energy:', cUs, { unit:J, traps:[ { v:-cUs, msg:'The spring goes from stretched to relaxed: it <i>releases</i> its energy.' } ] }),
        num('Speed of the blocks:', cV, { unit:MS, traps:[
          { v:Math.sqrt(2 * (-cU1 - cU2) / 40), msg:'You left out the spring. It starts stretched and helps pull <i>m</i><sub>1</sub> down.' },
          { v:Math.sqrt(2 * (-cU1 - 15 * g * 0.25 - cUs) / 40), msg:'<i>m</i><sub>2</sub> rises only <i>d</i> sin \u03B8.' },
          { v:Math.sqrt(2 * (-cU1 - cU2 - cUs) / 25), msg:'Both blocks move: the kinetic energy is \u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>v</i>\u00B2.' } ] })
      ],
      hint:['\u0394<i>K</i> + \u0394<i>U</i><sub>g1</sub> + \u0394<i>U</i><sub>g2</sub> + \u0394<i>U</i><sub>s</sub> = 0.', '\u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>v</i>\u00B2 = <i>m</i><sub>1</sub><i>gd</i> \u2212 <i>m</i><sub>2</sub><i>gd</i> sin \u03B8 + \u00BD<i>kd</i>\u00B2.'],
      wrap:'<p>61.25 J (from <i>m</i><sub>1</sub>) + 9.38 J (from the spring) \u2212 21.08 J (to <i>m</i><sub>2</sub>) = 49.55 J of kinetic energy shared by 40.0 kg, so <b><i>v</i> = 1.57 m/s</b>.</p>' },
      G.scene(G.inclineSpring(), { states:[ { name:'Release', v:{ K:0, Ug:-cU1, Us:-cUs } }, { name:'Spring relaxed', v:{ K:-cU1 - cU2 - cUs, Ug:cU2, Us:0 } } ], note:'U references: m\u2081 at its final position, m\u2082 at its starting position.' }))
    ] },

  /* ================================ STAGE 2 ================================ */
  { name:'Rolling objects',
    subtitle:'A rolling object moves and spins at once, so its kinetic energy has two parts. The spin takes a share of the energy and slows the object down.',
    instr:INSTR, ruleTitle:'Rolling kinetic energy', rule:ROLL_RULE,
    doneMsg:'Rolling objects done. Last stage: pulleys and flywheels, where a wheel spins without rolling.',
    items:[
    mk({ tab:'Spin it up', title:'Getting a sphere rolling',
      given:'<p>A solid sphere (<span class="utm"><i>M</i> = 12.0 kg</span>, <span class="utm"><i>R</i> = 0.150 m</span>) starts from rest on a level floor and is set rolling without slipping at <span class="utm">\u03C9 = 40.0 rad/s</span>.</p>',
      fields:[
        num('Speed of its centre, <i>v</i><sub>CM</sub>:', 6, { unit:MS }),
        num('Translational kinetic energy:', 216, { unit:J }),
        num('Rotational kinetic energy:', 86.4, { unit:J, traps:[ { v:216, msg:'For a solid sphere <i>I</i> = \u2156<i>MR</i>\u00B2, not <i>MR</i>\u00B2.' }, { v:172.8, msg:'Remember the \u00BD in \u00BD<i>I</i>\u03C9\u00B2.' } ] }),
        num('Work needed to get it rolling:', 302.4, { unit:J, traps:[ { v:216, msg:'Include the rotational kinetic energy.' }, { v:86.4, msg:'Include the translational kinetic energy too.' } ] }),
        ch('What fraction of a rolling solid sphere\u2019s kinetic energy is rotational?', [['27','2/7'],['25','2/5'],['12','1/2']], '27',
          { fb:{ '25':'2/5 is <i>I</i>/(<i>MR</i>\u00B2). The fraction is (2/5)/(1 + 2/5) = 2/7.', '12':'That would need <i>I</i> = <i>MR</i>\u00B2 (a hoop).' } })
      ],
      hint:'<i>v</i><sub>CM</sub> = \u03C9<i>R</i>; <i>W</i> = \u0394<i>K</i> = \u00BD<i>Mv</i>\u00B2 + \u00BD(\u2156<i>MR</i>\u00B2)\u03C9\u00B2 = (7/10)<i>MR</i>\u00B2\u03C9\u00B2.',
      wrap:'<p><i>W</i> = 216 J + 86.4 J = <b>302 J</b> = (7/10)<i>MR</i>\u00B2\u03C9\u00B2. Two sevenths of it is spin.</p>' },
      G.scene(G.rollSphere(), { states:[ { name:'At rest', v:{ K:0, Kr:0 } }, { name:'Rolling', v:{ K:216, Kr:86.4 } } ], note:'The 302 J is supplied by the work done on the sphere.' })),

    mk({ tab:'Cylinder down', title:'A solid cylinder rolls down a ramp',
      given:'<p>A solid cylinder starts from rest and rolls without slipping <span class="utm"><i>d</i> = 2.00 m</span> down a ramp inclined at <span class="utm">20.0\u00B0</span>.</p>',
      fields:[
        num('Speed of its centre after 2.00 m:', yV, { unit:MS, traps:[ { v:Math.sqrt(2 * g * 2 * Math.sin(20 * R)), msg:'That is a block sliding without friction. The cylinder also spins: <i>Mgh</i> = \u00BEMv\u00B2 for a solid cylinder.' } ] }),
        num('Ratio of translational to rotational kinetic energy, <i>K</i><sub>trans</sub>/<i>K</i><sub>rot</sub>:', 2, { tol:0.005, traps:[ { v:0.5, tol:0.005, msg:'Upside down: \u00BD<i>Mv</i>\u00B2 is twice \u00BC<i>Mv</i>\u00B2.' } ] }),
        num('Its (constant) acceleration down the ramp:', 2 / 3 * g * Math.sin(20 * R), { unit:'m/s<sup>2</sup>', traps:[ { v:g * Math.sin(20 * R), msg:'<i>g</i> sin \u03B8 is for sliding without friction. Use <i>v</i>\u00B2 = 2<i>ad</i> with your rolling speed.' } ] }),
        ch('Does the friction from the ramp take mechanical energy away?', [['no','No: it is static friction at a point that is momentarily at rest'],['yes','Yes: friction always removes energy']], 'no',
          { fb:{ yes:'In rolling without slipping the contact point does not slide, so this static friction does no work. It only shares the energy between translation and rotation.' } })
      ],
      hint:['<i>Mgd</i> sin \u03B8 = \u00BD<i>Mv</i>\u00B2 + \u00BD(\u00BD<i>MR</i>\u00B2)(<i>v</i>/<i>R</i>)\u00B2 = \u00BE<i>Mv</i>\u00B2.', '<i>a</i> = <i>v</i>\u00B2/(2<i>d</i>).'],
      wrap:'<p><b><i>v</i> = \u221A(4<i>gd</i> sin \u03B8/3) = 2.99 m/s</b>, versus 3.66 m/s for a frictionless block. <i>K</i><sub>trans</sub> = 2<i>K</i><sub>rot</sub>, and <i>a</i> = \u2154<i>g</i> sin \u03B8 = 2.23 m/s\u00B2. <i>M</i> and <i>R</i> cancel.</p>' },
      G.scene(G.incline({ theta:20, obj:'ball', at:0.12, end:0.88, vdir:'down', dlab:'d = 2.00 m', hlab:'h', h0:0.12, h1:0.88, aria:'A solid cylinder rolls 2.00 m down a 20 degree ramp.' }),
        { unit:'J/kg', states:[ { name:'Top', v:{ K:0, Kr:0, Ug:g * 2 * Math.sin(20 * R) } }, { name:'After 2.00 m', v:{ K:0.5 * yV * yV, Kr:0.25 * yV * yV, Ug:0 } } ], note:'Energies per kilogram.' })),

    mk({ tab:'Ring up', title:'A thick ring rolls up a ramp',
      given:'<p>A ring (<span class="utm"><i>M</i> = 1.50 kg</span>, inner radius 4.00 cm, outer radius 5.00 cm) rolls without slipping <b>up</b> a 25.0\u00B0 ramp, on its outer surface. When it is <span class="utm"><i>x</i> = 1.50 m</span> up the ramp its speed is <span class="utm">2.50 m/s</span>.</p>',
      fields:[
        num('Moment of inertia of the ring about its centre:', rI, { unit:'kg\u00B7m<sup>2</sup>', traps:[
          { v:1.5 * 0.0025, msg:'<i>MR</i>\u00B2 is for a thin hoop. A thick ring has <i>I</i> = \u00BD<i>M</i>(<i>R</i><sub>i</sub>\u00B2 + <i>R</i><sub>o</sub>\u00B2).' },
          { v:0.5 * 1.5 * (0.04 * 0.04 + 0.05 * 0.05) * 10000, msg:'Use the radii in metres: 0.0400 m and 0.0500 m.' } ] }),
        num('Total kinetic energy at <i>x</i> = 1.50 m:', rK, { unit:J, traps:[
          { v:0.5 * 1.5 * 6.25, msg:'Include the rotational kinetic energy, with \u03C9 = <i>v</i>/<i>R</i><sub>o</sub>.' },
          { v:0.5 * (rI / 0.0016 + 1.5) * 6.25, msg:'The ring rolls on its <b>outer</b> surface: \u03C9 = <i>v</i>/<i>R</i><sub>o</sub>.' } ] }),
        num('How much farther up the ramp does it roll?', rD, { unit:M, traps:[ { v:6.25 / (2 * g * Math.sin(25 * R)), msg:'That ignores the spin. The rotational energy also turns into height.' } ] }),
        num('Total distance up the ramp from the bottom:', 1.5 + rD, { unit:M, traps:[ { v:rD, msg:'That is the extra distance. Add the 1.50 m it has already covered.' } ] })
      ],
      hint:['\u03C9 = <i>v</i>/<i>R</i><sub>o</sub>, and <i>K</i> = \u00BD(<i>M</i> + <i>I</i>/<i>R</i><sub>o</sub>\u00B2)<i>v</i>\u00B2.', 'All of that kinetic energy becomes <i>Mgd</i> sin \u03B8.'],
      wrap:'<p><i>I</i> = 3.08\u00D710<sup>\u22123</sup> kg\u00B7m\u00B2, <i>K</i> = 4.69 J + 3.84 J = 8.53 J, so it rolls <b>1.37 m</b> farther, <b>2.87 m</b> from the bottom. Without the spin it would get only 0.75 m farther.</p>' },
      G.scene(G.incline({ theta:25, obj:'ring', at:0.62, end:0.25, vdir:'up', dlab:'d = ?', d0:0.62, d1:0.25, aria:'A ring rolls up a 25 degree ramp. A dashed ring marks where it stops.' }),
        { states:[ { name:'At x = 1.50 m', v:{ K:0.5 * 1.5 * 6.25, Kr:0.5 * rI * 2500, Ug:0 } }, { name:'Highest point', v:{ K:0, Kr:0, Ug:rK } } ], note:'U = 0 at the 1.50 m mark.' })),

    mk({ tab:'The race', title:'The rolling race',
      given:'<p>A hoop, a solid disk and a solid sphere are released together from rest at the top of a ramp of height <span class="utm"><i>h</i> = 1.00 m</span> and roll without slipping. A block slides down beside them without friction.</p>',
      fields:[
        ch('For a solid sphere, <i>I</i>/(<i>MR</i>\u00B2) =', [['25','2/5'],['12','1/2'],['1','1']], '25', { fb:{ '12':'1/2 is the disk.', '1':'1 is the hoop: all its mass is at the rim.' } }),
        num('Speed of the sphere at the bottom:', Math.sqrt(2 * g / 1.4), { unit:MS, traps:[ { v:Math.sqrt(2 * g), msg:'That is the sliding block. For rolling, <i>v</i> = \u221A[2<i>gh</i>/(1 + <i>I</i>/<i>MR</i>\u00B2)].' } ] }),
        num('Speed of the hoop at the bottom:', Math.sqrt(g), { unit:MS }),
        ch('Order of arrival, first to last:', [['a','block, sphere, disk, hoop'],['b','hoop, disk, sphere, block'],['c','all four tie'],['d','sphere, disk, hoop, block']], 'a',
          { fb:{ b:'The hoop puts the most energy into spin, so it is slowest.', c:'They lose the same <i>U</i>, but share it differently between translation and rotation.', d:'The block wastes nothing on spin, so it is fastest.' } }),
        ch('Would a bigger, heavier solid sphere beat a small light one?', [['tie','No: they tie'],['big','Yes'],['small','No, the small one wins']], 'tie',
          { fb:{ big:'<i>M</i> and <i>R</i> cancel: only the shape factor <i>I</i>/(<i>MR</i>\u00B2) matters.', small:'<i>M</i> and <i>R</i> cancel: only the shape factor matters.' } })
      ],
      hint:'<i>Mgh</i> = \u00BD<i>Mv</i>\u00B2(1 + <i>c</i>), with <i>c</i> = <i>I</i>/(<i>MR</i>\u00B2): 1 (hoop), \u00BD (disk), \u2156 (sphere), 0 (sliding block).',
      wrap:'<p>Speeds at the bottom: block 4.43, sphere 3.74, disk 3.61, hoop 3.13 m/s. <b>The smaller the shape factor, the faster it arrives</b>, regardless of mass or size.</p>' },
      G.scene(G.race(), { unit:'J/kg', states:[ { name:'Top', v:{ K:0, Kr:0, Ug:g } }, { name:'Sphere, bottom', v:{ K:7, Kr:2.8, Ug:0 } }, { name:'Hoop, bottom', v:{ K:4.9, Kr:4.9, Ug:0 } } ], note:'Energies per kilogram. The hoop splits its energy equally; the sphere keeps 5/7 as translation.' }))
    ] },

  /* ================================ STAGE 3 ================================ */
  { name:'Pulleys and flywheels with inertia',
    subtitle:'A real pulley or flywheel spins as the string unwinds. Its rotational kinetic energy comes out of the falling mass\u2019s share.',
    instr:INSTR, ruleTitle:'Pulleys with inertia', rule:PUL_RULE,
    doneMsg:'',
    items:[
    mk({ tab:'Flywheel', title:'A mass unwinding a flywheel',
      given:'<p>A string wound on a flywheel (a uniform disk, <span class="utm"><i>M</i> = 6.00 kg</span>, <span class="utm"><i>R</i> = 0.250 m</span>) holds a 2.00-kg mass. Released from rest, the mass falls <span class="utm"><i>h</i> = 1.50 m</span>. The string does not slip.</p>',
      fields:[
        num('Speed of the mass after falling 1.50 m:', fV, { unit:MS, traps:[
          { v:Math.sqrt(2 * g * 1.5), msg:'That is free fall. The flywheel takes part of the energy.' },
          { v:Math.sqrt(2 * g * 1.5 / 4), msg:'For a disk, <i>I</i> = \u00BD<i>MR</i>\u00B2, so <i>I</i>/<i>R</i>\u00B2 = <i>M</i>/2, not <i>M</i>.' } ] }),
        num('Angular speed of the flywheel then:', fV / 0.25, { unit:'rad/s' }),
        num('Fraction of the released energy that ends up in the flywheel:', 0.6, { tol:0.01, traps:[ { v:0.4, tol:0.01, msg:'That is the falling mass\u2019s share. The question asks for the flywheel.' } ] })
      ],
      hint:'<i>mgh</i> = \u00BD<i>mv</i>\u00B2 + \u00BD(\u00BD<i>MR</i>\u00B2)(<i>v</i>/<i>R</i>)\u00B2 = \u00BD(<i>m</i> + <i>M</i>/2)<i>v</i>\u00B2.',
      wrap:'<p><b><i>v</i> = \u221A[2<i>gh</i>/(1 + <i>M</i>/2<i>m</i>)] = 3.43 m/s</b>, \u03C9 = 13.7 rad/s. The flywheel behaves like an extra 3.00 kg that does not fall, and takes 3/5 of the energy.</p>' },
      G.scene(G.flywheel(), { states:[ { name:'Release', v:{ K:0, Kr:0, Ug:2 * g * 1.5 } }, { name:'After 1.50 m', v:{ K:fV * fV, Kr:1.5 * fV * fV, Ug:0 } } ] })),

    mk({ tab:'How long?', title:'Timing the fall from energy',
      given:'<p>A 0.500-kg mass hangs from a string wound around a pulley of radius <span class="utm"><i>R</i> = 0.100 m</span> fixed to a heavy flywheel. Together they have <span class="utm"><i>I</i> = 0.0800 kg\u00B7m\u00B2</span>. Starting from rest, how long does the mass take to fall <span class="utm"><i>L</i> = 1.20 m</span>?</p>',
      fields:[
        num('Speed of the mass after falling 1.20 m:', tV, { unit:MS, traps:[ { v:Math.sqrt(2 * g * 1.2), msg:'Most of the energy goes into the flywheel: <i>I</i>/<i>R</i>\u00B2 = 8.00 kg compared with <i>m</i> = 0.500 kg.' } ] }),
        num('Acceleration of the mass:', tA, { unit:'m/s<sup>2</sup>', traps:[ { v:g, msg:'Not free fall: <i>a</i> = <i>v</i>\u00B2/(2<i>L</i>).' } ] }),
        num('Time to fall 1.20 m:', tT, { unit:'s', traps:[
          { v:Math.sqrt(2 * 1.2 / g), msg:'That is free fall.' },
          { v:1.2 / tV, msg:'<i>L</i>/<i>v</i> uses the final speed for the whole trip. Starting from rest, the average speed is <i>v</i>/2: <i>t</i> = 2<i>L</i>/<i>v</i>.' } ] }),
        ch('What does increasing the pulley radius <i>R</i> (same <i>I</i>) do?', [['fast','Shortens the time: I/R\u00B2 gets smaller'],['slow','Lengthens the time'],['none','Nothing']], 'fast',
          { fb:{ slow:'The flywheel\u2019s effective mass is <i>I</i>/<i>R</i>\u00B2, which decreases as <i>R</i> grows.', none:'The effective mass <i>I</i>/<i>R</i>\u00B2 depends on <i>R</i>.' } })
      ],
      hint:['<i>mgL</i> = \u00BD(<i>m</i> + <i>I</i>/<i>R</i>\u00B2)<i>v</i>\u00B2.', 'Constant acceleration from rest: <i>a</i> = <i>v</i>\u00B2/(2<i>L</i>), then <i>t</i> = <i>v</i>/<i>a</i>.'],
      wrap:'<p><i>v</i> = 1.18 m/s, <i>a</i> = <i>g</i>/(1 + <i>I</i>/<i>mR</i>\u00B2) = 0.576 m/s\u00B2, and <b><i>t</i> = 2.04 s</b>, about four times longer than free fall (0.49 s).</p>' },
      G.scene(G.flywheel({ inner:true }), { states:[ { name:'Release', v:{ K:0, Kr:0, Ug:0.5 * g * 1.2 } }, { name:'After 1.20 m', v:{ K:0.25 * tV * tV, Kr:0.5 * g * 1.2 - 0.25 * tV * tV, Ug:0 } } ] })),

    mk({ tab:'Massive pulley', title:'Two blocks and a pulley that is not light',
      given:'<p>Same set-up as before: a 4.00-kg block on a <b>frictionless</b> table, tied over a pulley to a hanging 1.50-kg block that falls <span class="utm">0.800 m</span>. This time the pulley is a uniform disk of mass <span class="utm"><i>M</i> = 2.00 kg</span>, and the string does not slip on it.</p>',
      fields:[
        num('Speed of the blocks after the 0.800-m fall:', mV, { unit:MS, traps:[
          { v:bV, msg:'That is the light-pulley answer (2.07 m/s). Add the pulley\u2019s \u00BD<i>I</i>\u03C9\u00B2 = \u00BC<i>Mv</i>\u00B2.' },
          { v:Math.sqrt(2 * 1.5 * g * 0.8 / 7.5), msg:'For a disk, <i>I</i>/<i>R</i>\u00B2 = <i>M</i>/2 = 1.00 kg, not 2.00 kg.' } ] }),
        num('Kinetic energy of the pulley:', 0.25 * 2 * mV * mV, { unit:J }),
        ch('Did you need the pulley\u2019s radius?', [['no','No: R cancels'],['yes','Yes']], 'no',
          { fb:{ yes:'\u00BD(\u00BD<i>MR</i>\u00B2)(<i>v</i>/<i>R</i>)\u00B2 = \u00BC<i>Mv</i>\u00B2: the radius cancels.' } })
      ],
      hint:'<i>m</i><sub>2</sub><i>gh</i> = \u00BD(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + <i>M</i>/2)<i>v</i>\u00B2.',
      wrap:'<p><b><i>v</i> = \u221A[2<i>m</i><sub>2</sub><i>gh</i>/(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + <i>M</i>/2)] = 1.90 m/s</b>, compared with 2.07 m/s for a light pulley. The pulley stores 1.81 J of the 11.76 J released.</p>' },
      G.scene(G.table({ massive:true }), { states:[ { name:'Release', v:{ K:0, Kr:0, Ug:1.5 * g * 0.8 } }, { name:'After 0.800 m', v:{ K:2.75 * mV * mV, Kr:0.5 * mV * mV, Ug:0 } } ] }))
    ] }
  ]
};
U.start(thisq, TUT);
})();
