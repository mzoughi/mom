/* =====================================================================
   WAVES TUTORIAL 1 — STANDING WAVES  (sw-tut.js)
   Load after unc-tut-core.js, en-tut-figs.js and wv-tut-figs.js.
   Stage 1: boundary conditions (fixed and free ends of strings, closed and
            open ends of tubes; nodes and antinodes)
   Stage 2: the wavelength from the size of the vibrating body
   Stage 3: fundamental frequency and harmonics
   Uses v(sound) = 343 m/s throughout.
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, W = window.WVFig; if (!U || !W) return;
var thisq = window.utThisq, fr = U.fr, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function mk(item, sc){ if (sc){ item.fig = sc.fig; item.figInit = sc.figInit; } return item; }
var L_ = '\u03BB', M = 'm', HZ = 'Hz', MS = 'm/s';
var INSTR = 'Work through the boxes in order. Use 343 m/s for the speed of sound. Give at least three significant figures for calculated values; counts (nodes, harmonic numbers) are whole numbers.';
var LAM = '<i>\u03BB</i>';

var BC_RULE =
  '<p>A <b>standing wave</b> is two identical waves travelling in opposite directions. Some points never move (<b>nodes</b>, N); halfway between them are points that move the most (<b>antinodes</b>, A).</p>'
  + '<p>The <b>ends</b> decide what happens there:</p>'
  + '<ul><li><b>String, fixed end</b> (clamped): it cannot move \u2192 <b>node</b>.</li>'
  + '<li><b>String, free end</b> (a light ring sliding on a frictionless pole): it moves the most \u2192 <b>antinode</b>.</li>'
  + '<li><b>Tube, closed end</b>: the wall stops the air from moving back and forth \u2192 <b>displacement node</b>.</li>'
  + '<li><b>Tube, open end</b>: the air moves freely and the pressure stays at atmospheric \u2192 <b>displacement antinode</b> (and a pressure node).</li></ul>'
  + '<p>Spacing: neighbouring nodes are ' + fr('<i>\u03BB</i>', '2') + ' apart, and a node is ' + fr('<i>\u03BB</i>', '4') + ' from the next antinode.</p>'
  + '<p>Tube pictures show the <b>displacement</b> of the air unless they say otherwise.</p>';

var WL_RULE =
  '<p>Count the pieces in the picture: one <b>loop</b> (node to node) is ' + fr(LAM, '2') + '; node to antinode is ' + fr(LAM, '4') + '.</p>'
  + '<p><b>Same type at both ends</b> (fixed\u2013fixed string, open\u2013open tube, also closed\u2013closed):</p>'
  + EQ('<i>L</i> = <i>n</i>' + fr(LAM, '2') + ' &nbsp;\u21D2&nbsp; <i>\u03BB</i><sub><i>n</i></sub> = ' + fr('2<i>L</i>', '<i>n</i>') + ', &nbsp;<i>n</i> = 1, 2, 3, \u2026')
  + '<p><b>Different ends</b> (closed\u2013open tube, fixed\u2013free string):</p>'
  + EQ('<i>L</i> = <i>n</i>' + fr(LAM, '4') + ' &nbsp;\u21D2&nbsp; <i>\u03BB</i><sub><i>n</i></sub> = ' + fr('4<i>L</i>', '<i>n</i>') + ', &nbsp;<i>n</i> = 1, 3, 5, \u2026 (odd only)')
  + '<p>The <b>fundamental</b> (<i>n</i> = 1) is the simplest pattern that fits the ends: half a wavelength (same ends) or a quarter wavelength (different ends).</p>';

var FQ_RULE =
  '<p>The medium sets the wave speed <i>v</i>; the length sets the wavelength. Then</p>'
  + EQ('<i>f</i> = ' + fr('<i>v</i>', LAM) + ', &nbsp;&nbsp;<i>T</i> = ' + fr('1', '<i>f</i>'))
  + '<ul><li><b>Same ends:</b> <i>f</i><sub>1</sub> = ' + fr('<i>v</i>', '2<i>L</i>') + ', and <i>f</i><sub><i>n</i></sub> = <i>nf</i><sub>1</sub> for <b>every</b> <i>n</i> = 1, 2, 3, \u2026</li>'
  + '<li><b>Different ends:</b> <i>f</i><sub>1</sub> = ' + fr('<i>v</i>', '4<i>L</i>') + ', and <i>f</i><sub><i>n</i></sub> = <i>nf</i><sub>1</sub> for <b>odd</b> <i>n</i> only.</li></ul>'
  + '<p>The <b>harmonic number</b> is <i>n</i> = <i>f</i>/<i>f</i><sub>1</sub>. All harmonics in the same string or tube travel at the same speed <i>v</i>.</p>'
  + '<p>For a string, <i>v</i> = \u221A(<i>F</i><sub>T</sub>/\u03BC) depends on the tension and the mass per length, not on the frequency.</p>';

var TUT = {
id:'w1', title:'Waves Tutorial 1: Standing waves', grade:'sf', challenge:true,
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Boundary conditions',
    subtitle:'What an end can or cannot do decides whether it is a node or an antinode. Get the ends right and the rest of the pattern follows.',
    instr:INSTR, ruleTitle:'Nodes, antinodes and ends', rule:BC_RULE,
    doneMsg:'You can read the ends. Next: use the pattern and the length to find the wavelength.',
    items:[
    mk({ tab:'Fixed ends', title:'A string clamped at both ends',
      given:'<p>A guitar string is clamped at both ends and vibrates in the pattern shown.</p>',
      fields:[
        ch('At a clamped end, the string is\u2026', [['node','always a node: it cannot move'],['anti','always an antinode: it moves the most'],['either','either one, depending on the frequency']], 'node',
          { fb:{ anti:'A clamped point is held in place: its displacement is always zero. That is a node.', either:'The frequency changes the pattern in the middle, but a clamped end can never move: always a node.' } }),
        num('Number of nodes in the pattern, counting the two ends:', 3, { traps:[ { v:1, msg:'Count the ends too: each clamped end is a node.' }, { v:2, msg:'Count the node in the middle as well as the two ends.' } ] }),
        num('Number of antinodes:', 2, { traps:[ { v:3, msg:'Antinodes are where the motion is largest: the middle of each loop.' } ] }),
        ch('The distance between two neighbouring nodes is\u2026', [['h','\u03BB/2'],['w','\u03BB'],['q','\u03BB/4']], 'h',
          { fb:{ w:'One loop (node to node) is only half of a wavelength. A full wavelength is two loops.', q:'\u03BB/4 is node to antinode. Node to node is twice that.' } }),
        ch('The distance from a node to the next antinode is\u2026', [['q','\u03BB/4'],['h','\u03BB/2'],['w','\u03BB']], 'q',
          { fb:{ h:'\u03BB/2 is node to node. The antinode is halfway, so \u03BB/4.', w:'Much less: an antinode sits halfway between two nodes that are \u03BB/2 apart.' } })
      ],
      hint:['A loop starts and ends at a node.', 'Each loop has one antinode at its middle.'],
      wrap:'<p>The clamped ends are nodes. This pattern has <b>3 nodes</b> (both ends and the middle) and <b>2 antinodes</b>. Node to node is \u03BB/2, so the string holds exactly one wavelength.</p>' },
      W.mode({ kind:'string', left:'fixed', right:'fixed', n:2, aria:'A string clamped at both ends vibrating in two loops.' })),
    mk({ tab:'Free end', title:'A rope with a free end',
      given:'<p>One end of a rope is tied to a wall. The other end is tied to a light ring that slides without friction on a vertical pole, so that end can move up and down freely. The rope vibrates in the pattern shown.</p>',
      fields:[
        ch('At the ring end, the rope is\u2026', [['anti','an antinode: nothing holds it, so it moves the most'],['node','a node: it is tied to something']], 'anti',
          { fb:{ node:'The ring slides freely up and down the pole: nothing stops it moving. A free end is an antinode.' } }),
        num('Number of nodes, counting the ends:', 2, { traps:[ { v:3, msg:'The ring end is not a node. Count the wall end and the node in between.' }, { v:1, msg:'There is also a node between the ends. Watch the points that never move.' } ] }),
        num('Number of antinodes, counting the ends:', 2, { traps:[ { v:1, msg:'Count the ring end too: a free end is an antinode.' } ] }),
        ch('Could this rope ever vibrate with a node at the ring?', [['no','No: the ring end is always an antinode'],['yes','Yes, at a high enough frequency']], 'no',
          { fb:{ yes:'At any frequency the ring is still free to move, so it is always an antinode. Only the pattern in between changes.' } })
      ],
      hint:'Wall end: node. Ring end: antinode. Then count the points in between that stay still.',
      wrap:'<p>Fixed end \u2192 node, free end \u2192 antinode, always. This pattern has <b>2 nodes</b> and <b>2 antinodes</b>: N A N A from the wall to the ring. The rope holds three quarter-wavelengths.</p>' },
      W.mode({ kind:'string', left:'fixed', right:'free', n:3, aria:'A rope fixed to a wall at the left and attached to a free ring on a pole at the right, vibrating in a standing-wave pattern.' })),
    mk({ tab:'Tubes', title:'Sound in a tube: closed and open ends',
      given:'<p>A tube is closed at the left end and open at the right end. A sound wave sets up the standing wave shown. The curves show how far the <b>air molecules</b> move back and forth along the tube.</p>',
      fields:[
        ch('At the closed end, the air molecules\u2026', [['node','cannot move back and forth: a displacement node'],['anti','move the most: a displacement antinode']], 'node',
          { fb:{ anti:'Air cannot move into the wall. The displacement there is zero: a node.' } }),
        ch('At the open end, the air molecules\u2026', [['anti','move freely: a displacement antinode'],['node','cannot move: a displacement node']], 'anti',
          { fb:{ node:'Nothing blocks the air at an open end. It moves the most there: an antinode.' } }),
        ch('The <b>pressure</b> at the open end\u2026', [['pn','stays at atmospheric pressure: a pressure node'],['pa','changes the most: a pressure antinode']], 'pn',
          { fb:{ pa:'The open end touches the outside air, which keeps the pressure there at atmospheric. Displacement antinode = pressure node.' } }),
        num('Number of displacement nodes in the tube, counting the closed end:', 2, { traps:[ { v:3, msg:'The open end is an antinode, not a node.' }, { v:1, msg:'Count the node inside the tube as well as the closed end.' } ] }),
        ch('In a tube open at <b>both</b> ends, the two ends are\u2026', [['aa','both displacement antinodes'],['nn','both displacement nodes'],['na','one node and one antinode']], 'aa',
          { fb:{ nn:'Nodes are at closed ends. Open ends are antinodes.', na:'That is a tube closed at one end. Both ends open means both are antinodes.' } })
      ],
      hint:['Closed end: the air is stopped by the wall. Open end: the air is free.', 'A displacement node is a pressure antinode, and the other way round.'],
      wrap:'<p>Closed end \u2192 displacement node; open end \u2192 displacement antinode (pressure node). This pattern is N A N A from the closed end: <b>2 nodes</b>. A tube open at both ends has antinodes at both ends, just like a closed\u2013closed tube has nodes at both.</p>' },
      W.mode({ kind:'tube', left:'closed', right:'open', n:3, aria:'A tube closed at the left and open at the right. The displacement envelope is zero at the closed end, has one more node inside, and is largest at the open end.' })),
    mk({ tab:'Read it', title:'Reading a tube pattern',
      given:'<p>The standing wave shown is set up in a tube. The curves show the displacement of the air.</p>',
      fields:[
        ch('The left end of the tube is\u2026', [['open','open: the air moves the most there'],['closed','closed: the air cannot move there']], 'open',
          { fb:{ closed:'The envelope is widest at the left end: the air moves the most, so it is an open end.' } }),
        ch('The right end of the tube is\u2026', [['open','open'],['closed','closed']], 'open',
          { fb:{ closed:'The envelope is widest at the right end too: an antinode, so the end is open.' } }),
        num('Number of displacement nodes:', 3, { traps:[ { v:4, msg:'Those are the antinodes (widest points). Nodes are where the curves cross.' } ] }),
        num('Number of displacement antinodes, counting the ends:', 4, { traps:[ { v:2, msg:'Count the two open ends: they are antinodes too.' }, { v:3, msg:'Count the open ends as antinodes too.' } ] }),
        num('How many wavelengths fit in the tube? (decimal)', 1.5, { traps:[ { v:3, msg:'There are 3 node-to-node spacings in total, but each is only half a wavelength.' }, { v:6, msg:'Six quarter-wavelengths make 1.5 wavelengths.' } ] })
      ],
      hint:['Widest point = antinode, crossing point = node.', 'Count quarter-wavelengths: from one end to the other the pattern goes A N A N A N A, which is 6 quarters.'],
      wrap:'<p>Both ends are antinodes, so the tube is <b>open at both ends</b>. A N A N A N A: <b>3 nodes, 4 antinodes</b>, six quarter-wavelengths, so <b>1.5 wavelengths</b> fit in the tube.</p>' },
      W.mode({ kind:'tube', left:'open', right:'open', n:3, aria:'A tube showing a displacement envelope that is widest at both ends, with three crossing points inside.' }))
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Wavelength from size',
    subtitle:'The length of the string or tube has to hold a whole number of half (or quarter) wavelengths. Count the pieces and you have the wavelength.',
    instr:INSTR, ruleTitle:'Fitting waves into a length', rule:WL_RULE,
    doneMsg:'You can get the wavelength from the length. Last stage: frequencies and harmonics.',
    items:[
    mk({ tab:'Count loops', title:'Loops on a string',
      given:'<p>A string 2.40 m long is fixed at both ends and vibrates in the pattern shown.</p>',
      fields:[
        num('Number of loops:', 3),
        ch('Each loop is how much of a wavelength?', [['h','half a wavelength'],['w','one wavelength'],['q','a quarter wavelength']], 'h',
          { fb:{ w:'A full wavelength has a crest <i>and</i> a trough: two loops.', q:'A quarter wavelength is node to antinode: half a loop.' } }),
        num('Wavelength:', 1.6, { unit:M, traps:[ { v:0.8, msg:'0.800 m is the length of one loop, which is only \u03BB/2.' }, { v:2.4, msg:'The wave does not fit exactly once on the string: count the loops.' }, { v:7.2, msg:'Divide, do not multiply: \u03BB = 2<i>L</i>/<i>n</i>.' } ] }),
        num('How many wavelengths fit on the string?', 1.5, { traps:[ { v:3, msg:'There are 3 loops, but each loop is only half a wavelength.' } ] })
      ],
      hint:'<i>L</i> = 3(\u03BB/2), so \u03BB = 2<i>L</i>/3.',
      wrap:'<p>Three loops: <i>L</i> = 3(\u03BB/2), so <b>\u03BB = 2(2.40 m)/3 = 1.60 m</b>, and 1.5 wavelengths fit on the string.</p>' },
      W.mode({ kind:'string', left:'fixed', right:'fixed', n:3, lab:'L = 2.40 m', aria:'A string 2.40 m long fixed at both ends, vibrating in three loops.' })),
    mk({ tab:'Open pipe', title:'A pipe open at both ends',
      given:'<p>An organ pipe 0.850 m long is open at both ends. The displacement pattern is shown.</p>',
      fields:[
        num('Number of displacement nodes:', 2),
        ch('For this pattern, the pipe length equals\u2026', [['w','\u03BB'],['h','\u03BB/2'],['2w','2\u03BB']], 'w',
          { fb:{ h:'\u03BB/2 is one node-to-node spacing. Count the quarter-wavelengths from end to end: A N A N A is four quarters.', '2w':'Count the quarter-wavelengths: A N A N A is four quarters, one wavelength.' } }),
        num('Wavelength:', 0.85, { unit:M, traps:[ { v:1.7, msg:'That would be the fundamental, with only one node. Here there are two nodes.' }, { v:0.425, msg:'0.425 m is the node-to-node spacing, \u03BB/2.' } ] })
      ],
      hint:'Open\u2013open: <i>L</i> = <i>n</i>(\u03BB/2), and <i>n</i> equals the number of nodes.',
      wrap:'<p>A N A N A: two nodes, so <i>n</i> = 2 and <i>L</i> = 2(\u03BB/2) = \u03BB. <b>\u03BB = 0.850 m</b>.</p>' },
      W.mode({ kind:'tube', left:'open', right:'open', n:2, lab:'L = 0.850 m', aria:'A pipe 0.850 m long open at both ends; the displacement envelope has antinodes at both ends and two nodes inside.' })),
    mk({ tab:'Closed pipe', title:'A pipe closed at one end',
      given:'<p>A test tube 0.600 m long is closed at the left end and open at the right. The displacement pattern is shown.</p>',
      fields:[
        num('How many quarter-wavelengths fit in the tube?', 5, { traps:[ { v:3, msg:'Count each node-to-antinode piece: N A N A N A has five pieces.' }, { v:2.5, msg:'That is the number of half-wavelengths. Each half is two quarters.' } ] }),
        num('Wavelength:', 0.48, { unit:M, traps:[ { v:0.24, msg:'Use \u03BB = 4<i>L</i>/<i>n</i>: the tube holds quarter-wavelengths.' }, { v:0.4, msg:'Do not count only full loops. Count quarter-wavelengths: \u03BB = 4<i>L</i>/5.' }, { v:2.4, msg:'\u03BB = 4<i>L</i>/<i>n</i>: divide by the number of quarters.' } ] }),
        ch('Which values of <i>n</i> are possible for this tube?', [['odd','only odd: 1, 3, 5, \u2026'],['all','all: 1, 2, 3, \u2026'],['even','only even: 2, 4, 6, \u2026']], 'odd',
          { fb:{ all:'A node at one end and an antinode at the other needs an odd number of quarter-wavelengths.', even:'An even number of quarters would put the same type at both ends.' } })
      ],
      hint:'Closed\u2013open: <i>L</i> = <i>n</i>(\u03BB/4), <i>n</i> odd.',
      wrap:'<p>N A N A N A: five quarter-wavelengths, so <i>L</i> = 5\u03BB/4 and <b>\u03BB = 4(0.600 m)/5 = 0.480 m</b>. With a node at one end and an antinode at the other, only odd <i>n</i> fit.</p>' },
      W.mode({ kind:'tube', left:'closed', right:'open', n:5, lab:'L = 0.600 m', aria:'A tube 0.600 m long, closed at the left and open at the right, with three displacement nodes counting the closed end.' })),
    mk({ tab:'Rope and ring', title:'A rope with one free end',
      given:'<p>A rope 1.50 m long is fixed to a wall at one end and tied to a ring that slides freely on a pole at the other. It vibrates in the pattern shown.</p>',
      fields:[
        ch('For this pattern, the rope length equals\u2026', [['3q','3\u03BB/4'],['3h','3\u03BB/2'],['w','\u03BB'],['3w','3\u03BB']], '3q',
          { fb:{ '3h':'Count quarter-wavelengths, not loops: N A N A is three quarters.', w:'N A N A is three node-to-antinode pieces: three quarters.', '3w':'Each node-to-antinode piece is only a quarter wavelength.' } }),
        num('Wavelength:', 2, { unit:M, traps:[ { v:1, msg:'That uses 3\u03BB/2. Count quarter-wavelengths.' }, { v:1.125, msg:'Solve 1.50 = 3\u03BB/4 for \u03BB: \u03BB = 4(1.50)/3.' } ] }),
        num('Number of nodes, counting the ends:', 2),
        num('Wavelength of the <b>fundamental</b> for this rope:', 6, { unit:M, traps:[ { v:3, msg:'With one free end the simplest pattern is a quarter wavelength: \u03BB<sub>1</sub> = 4<i>L</i>.' } ] })
      ],
      hint:['Fixed end: node. Free end: antinode. So <i>L</i> = <i>n</i>\u03BB/4.', 'The fundamental has just one quarter-wavelength on the rope.'],
      wrap:'<p>N A N A is three quarters: <i>L</i> = 3\u03BB/4, so <b>\u03BB = 2.00 m</b>. The fundamental fits a single quarter-wavelength: \u03BB<sub>1</sub> = 4<i>L</i> = <b>6.00 m</b>.</p>' },
      W.mode({ kind:'string', left:'fixed', right:'free', n:3, lab:'L = 1.50 m', aria:'A rope 1.50 m long, fixed at the left and attached to a free ring at the right, vibrating in a standing-wave pattern.' }))
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'Fundamental and harmonics',
    subtitle:'Once you know the wavelength, the speed gives the frequency. Each allowed pattern is a harmonic, a whole-number multiple of the fundamental.',
    instr:INSTR, ruleTitle:'Frequencies of standing waves', rule:FQ_RULE,
    doneMsg:'',
    items:[
    mk({ tab:'String', title:'Harmonics on a string',
      given:'<p>A string 2.00 m long is fixed at both ends. When it is driven at <span class="utm">270 Hz</span>, it vibrates in the pattern shown.</p>',
      fields:[
        num('Wavelength:', 4 / 3, { unit:M, traps:[ { v:2, msg:'Count the loops: <i>L</i> = 3(\u03BB/2).' }, { v:2 / 3, msg:'2/3 m is one loop, \u03BB/2.' } ] }),
        num('Speed of the waves on the string:', 360, { unit:MS, traps:[ { v:540, msg:'You used \u03BB = <i>L</i>. Use the wavelength from step 1.' }, { v:180, msg:'You used one loop for \u03BB. A loop is only half a wavelength.' } ] }),
        num('Period of the oscillation:', 1 / 270, { unit:'s', traps:[ { v:270, msg:'<i>T</i> = 1/<i>f</i>.' } ] }),
        num('Harmonic number of this pattern:', 3, { traps:[ { v:4, msg:'That is the number of nodes. For a string fixed at both ends, <i>n</i> is the number of loops.' } ] }),
        num('Fundamental frequency:', 90, { unit:HZ, traps:[ { v:270, msg:'270 Hz is the third harmonic. <i>f</i><sub>1</sub> = <i>f</i><sub>3</sub>/3.' }, { v:810, msg:'Divide by <i>n</i>, do not multiply.' } ] }),
        num('Frequency that produces <b>four</b> loops:', 360, { unit:HZ, traps:[ { v:1080, msg:'Four loops is the 4th harmonic: 4<i>f</i><sub>1</sub>, not 4 \u00D7 270 Hz.' } ] })
      ],
      hint:['\u03BB = 2<i>L</i>/3, then <i>v</i> = <i>f</i>\u03BB.', 'The tension (and so <i>v</i>) does not change: <i>f</i><sub>n</sub> = <i>nf</i><sub>1</sub>.'],
      wrap:'<p>\u03BB = 1.33 m, <i>v</i> = (270 Hz)(1.333 m) = <b>360 m/s</b>, <i>T</i> = 3.70 ms. This is the 3rd harmonic, so <b><i>f</i><sub>1</sub> = 90.0 Hz</b> and four loops need <b>360 Hz</b>.</p>' },
      W.mode({ kind:'string', left:'fixed', right:'fixed', n:3, lab:'L = 2.00 m', aria:'A string 2.00 m long fixed at both ends, vibrating in three loops at 270 hertz.' })),
    mk({ tab:'Open pipe', title:'Harmonics of an open pipe',
      given:'<p>A pipe <span class="utm">1.60 m</span> long is open at both ends. The fundamental pattern is shown.</p>',
      fields:[
        num('Wavelength of the fundamental:', 3.2, { unit:M, traps:[ { v:1.6, msg:'The fundamental holds only half a wavelength (A N A): \u03BB<sub>1</sub> = 2<i>L</i>.' }, { v:6.4, msg:'That is 4<i>L</i>, for a pipe closed at one end. Both ends are open here.' } ] }),
        num('Fundamental frequency:', 343 / 3.2, { unit:HZ, traps:[ { v:343 / 1.6, msg:'Use \u03BB<sub>1</sub> = 2<i>L</i> = 3.20 m.' }, { v:343 / 6.4, msg:'An open\u2013open pipe has <i>f</i><sub>1</sub> = <i>v</i>/(2<i>L</i>).' } ] }),
        ch('Which harmonics can this pipe produce?', [['all','all of them: n = 1, 2, 3, \u2026'],['odd','only the odd ones']], 'all',
          { fb:{ odd:'Only odd harmonics is for a pipe closed at one end. With the same type at both ends, every <i>n</i> fits.' } }),
        num('Frequency of the third harmonic:', 3 * 343 / 3.2, { unit:HZ }),
        num('Wavelength of the third harmonic:', 3.2 / 3, { unit:M, traps:[ { v:4.8, msg:'Higher harmonics have <b>shorter</b> wavelengths: \u03BB<sub>3</sub> = 2<i>L</i>/3.' } ] })
      ],
      hint:'<i>f</i><sub><i>n</i></sub> = <i>n</i><i>v</i>/(2<i>L</i>), \u03BB<sub><i>n</i></sub> = 2<i>L</i>/<i>n</i>.',
      wrap:'<p><b><i>f</i><sub>1</sub> = 343/(3.20 m) = 107 Hz</b>. Every whole-number multiple is allowed: 214 Hz, <b>322 Hz</b>, \u2026 with \u03BB<sub>3</sub> = 1.07 m. Check: (322 Hz)(1.067 m) = 343 m/s.</p>' },
      W.mode({ kind:'tube', left:'open', right:'open', n:1, lab:'L = 1.60 m', aria:'A pipe 1.60 m long open at both ends, vibrating in its fundamental: antinodes at both ends and one node in the middle.' })),
    mk({ tab:'Closed pipe', title:'Harmonics of a pipe closed at one end',
      given:'<p>A tube <span class="utm">1.75 m</span> long is closed at the left end and open at the right. The displacement pattern of one of its resonances is shown.</p>',
      fields:[
        num('Harmonic number of the pattern shown:', 7, { traps:[ { v:4, msg:'That is the number of nodes (or antinodes). For a closed\u2013open tube, <i>n</i> is the number of quarter-wavelengths.' }, { v:3.5, msg:'That is the number of half-wavelengths. <i>n</i> counts quarter-wavelengths here.' } ] }),
        num('Fundamental frequency:', 49, { unit:HZ, traps:[ { v:98, msg:'A closed\u2013open tube has <i>f</i><sub>1</sub> = <i>v</i>/(4<i>L</i>).' } ] }),
        num('Frequency that produces the pattern shown:', 343, { unit:HZ }),
        ch('Can this tube resonate at 98.0 Hz?', [['no','No: 98.0 Hz would be the 2nd harmonic, and even harmonics are missing'],['yes','Yes: it is 2f\u2081']], 'no',
          { fb:{ yes:'The 2nd harmonic would need an even number of quarter-wavelengths, which puts the same type at both ends. A closed\u2013open tube has only odd harmonics.' } }),
        num('Next resonance frequency above the one shown:', 441, { unit:HZ, traps:[ { v:392, msg:'The next allowed harmonic after 7 is 9, not 8.' } ] })
      ],
      hint:['Count from the closed end: N A N A N A N A is seven quarter-wavelengths.', '<i>f</i><sub>1</sub> = <i>v</i>/(4<i>L</i>), and <i>f</i><sub>7</sub> = 7<i>f</i><sub>1</sub>.'],
      wrap:'<p>Seven quarter-wavelengths: <i>n</i> = 7. <b><i>f</i><sub>1</sub> = 343/(4 \u00D7 1.75) = 49.0 Hz</b>, so this pattern is at <b>343 Hz</b>. The tube resonates at 49, 147, 245, 343, <b>441 Hz</b>, \u2026: odd multiples only.</p>' },
      W.mode({ kind:'tube', left:'closed', right:'open', n:7, lab:'L = 1.75 m', aria:'A tube 1.75 m long, closed at the left and open at the right, with four displacement nodes counting the closed end and four antinodes counting the open end.' })),
    mk({ tab:'Which pipe?', title:'Identifying a pipe from its resonances',
      given:'<p>A pipe has two <b>consecutive</b> resonance frequencies at <span class="utm">375 Hz</span> and <span class="utm">625 Hz</span>, with nothing in between.</p>',
      fields:[
        num('Difference between the two resonances:', 250, { unit:HZ }),
        ch('The pipe is\u2026', [['co','closed at one end'],['oo','open at both ends']], 'co',
          { fb:{ oo:'If both ends were open, consecutive harmonics would differ by <i>f</i><sub>1</sub> = 250 Hz, and 375 Hz would be harmonic 1.5, which is impossible. With only odd harmonics, the gap is 2<i>f</i><sub>1</sub>.' } }),
        num('Fundamental frequency:', 125, { unit:HZ, traps:[ { v:250, msg:'For a closed\u2013open pipe, consecutive resonances (n and n + 2) differ by 2<i>f</i><sub>1</sub>.' } ] }),
        num('Harmonic number of the 375-Hz resonance:', 3),
        num('Length of the pipe:', 0.686, { unit:M, traps:[ { v:1.372, msg:'Closed at one end: <i>L</i> = <i>v</i>/(4<i>f</i><sub>1</sub>).' }, { v:0.343, msg:'Use <i>f</i><sub>1</sub> = 125 Hz, and <i>L</i> = <i>v</i>/(4<i>f</i><sub>1</sub>).' } ] })
      ],
      hint:['Try open\u2013open first: is 375 Hz a whole-number multiple of the gap?', 'Odd harmonics only: neighbours differ by 2<i>f</i><sub>1</sub>.'],
      wrap:'<p>375/250 = 1.5 is not a whole number, so the pipe is <b>closed at one end</b>: 2<i>f</i><sub>1</sub> = 250 Hz, <b><i>f</i><sub>1</sub> = 125 Hz</b>, and 375 Hz and 625 Hz are harmonics 3 and 5. <b><i>L</i> = 343/(4 \u00D7 125) = 0.686 m</b>.</p>' },
      W.scene(function(){ return '<p class="utfigcap">Same ends (open\u2013open): resonances at <i>f</i><sub>1</sub>, 2<i>f</i><sub>1</sub>, 3<i>f</i><sub>1</sub>, \u2026, spaced by <i>f</i><sub>1</sub>.<br>Different ends (closed\u2013open): resonances at <i>f</i><sub>1</sub>, 3<i>f</i><sub>1</sub>, 5<i>f</i><sub>1</sub>, \u2026, spaced by 2<i>f</i><sub>1</sub>.</p>'; }, null))
    ] }
  ]
};
U.start(thisq, TUT);
})();
