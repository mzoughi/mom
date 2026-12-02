/* =====================================================================
   WAVES TUTORIAL 3 — DOPPLER EFFECT AND WAVE INTENSITY  (dop-tut.js)
   Load after unc-tut-core.js, en-tut-figs.js and wv-tut-figs.js.
   Stage 1: the quantities in the Doppler equation (who is the source, the
            direction of the wave, the two dot products)
   Stage 2: Doppler problems (finding f_s, f_o, or a speed)
   Stage 3: intensity and the inverse-square law (and sound level in dB)
   Uses the course form of the Doppler equation and v_w = 344 m/s.
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, W = window.WVFig; if (!U || !W) return;
var thisq = window.utThisq, fr = U.fr, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function mk(item, sc){ if (sc){ item.fig = sc.fig; item.figInit = sc.figInit; } return item; }
function stat(h){ return W.scene(function(){ return h; }, null); }
var vw = 344, PI = Math.PI, HZ = 'Hz', MS = 'm/s', I_ = 'W/m<sup>2</sup>', DB = 'dB';
var INSTR = 'Work through the boxes in order. Use 344 m/s for the speed of sound in air. Give at least three significant figures.';
var DOTS = [['p','+1'],['m','\u22121'],['z','0']];
var VO = '|<i>v</i><sub>o</sub>/<i>v</i><sub>w</sub>|', VS = '|<i>v</i><sub>s</sub>/<i>v</i><sub>w</sub>|';
var DO = '(v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub>)', DS = '(v\u0302<sub>s</sub>\u00B7v\u0302<sub>w</sub>)';
function dop(fs, vo, dO, vs, dS){ return fs * (1 - vo / vw * dO) / (1 - vs / vw * dS); }

var DOP_RULE =
  EQ('<i>f</i><sub>o</sub> = <i>f</i><sub>s</sub> \u00B7 ' + fr('1 \u2212 ' + VO + ' \u00B7 ' + DO, '1 \u2212 ' + VS + ' \u00B7 ' + DS))
  + '<ul><li><b><i>f</i><sub>s</sub></b>: frequency the <b>source</b> produces. <b><i>f</i><sub>o</sub></b>: frequency the <b>observer</b> hears.</li>'
  + '<li><b><i>v</i><sub>w</sub></b>: speed of the wave in the air (344 m/s). <b><i>v</i><sub>o</sub>, <i>v</i><sub>s</sub></b>: speeds of the observer and the source <b>relative to the air</b>.</li>'
  + '<li><b>v\u0302<sub>w</sub></b>: the direction the sound travels to reach the observer, <b>from the source toward the observer</b>.</li>'
  + '<li>Each dot product is just a sign: <b>+1</b> if that object moves the <b>same way</b> as v\u0302<sub>w</sub>, <b>\u22121</b> if it moves the <b>opposite</b> way, <b>0</b> if it is not moving.</li></ul>'
  + '<p><b>Source</b> moving toward the observer: +1, the denominator shrinks, <i>f</i><sub>o</sub> goes up. <b>Observer</b> moving toward the source: \u22121, the numerator grows, <i>f</i><sub>o</sub> goes up. <b>Toward each other \u2192 higher; apart \u2192 lower.</b></p>'
  + '<p>When the source passes the observer, v\u0302<sub>w</sub> flips direction, and so do the signs.</p>';
var INT_RULE =
  '<p><b>Intensity</b> is power per unit area, in W/m\u00B2:</p>' + EQ('<i>I</i> = ' + fr('<i>P</i>', '<i>A</i>'))
  + '<p>A <b>point source</b> radiating equally in all directions spreads its power over a sphere of area 4\u03C0<i>r</i>\u00B2:</p>'
  + EQ('<i>I</i> = ' + fr('<i>P</i>', '4\u03C0<i>r</i><sup>2</sup>') + ' &nbsp;&nbsp;\u21D2&nbsp;&nbsp; ' + fr('<i>I</i><sub>2</sub>', '<i>I</i><sub>1</sub>') + ' = (' + fr('<i>r</i><sub>1</sub>', '<i>r</i><sub>2</sub>') + ')<sup>2</sup>')
  + '<p>Twice as far \u2192 \u00BC the intensity; ten times as far \u2192 1/100.</p>'
  + '<p><b>Sound level</b> (decibels) compares <i>I</i> with the threshold of hearing <i>I</i><sub>0</sub> = 1.0\u00D710<sup>\u221212</sup> W/m\u00B2:</p>'
  + EQ('\u03B2 = (10 dB) log<sub>10</sub>' + fr('<i>I</i>', '<i>I</i><sub>0</sub>'))
  + '<p>Each factor of 10 in intensity adds 10 dB.</p>';

var fA = dop(700, 0, 0, 25, 1);
var cy1 = dop(520, 8, -1, 0, 0), cy2 = dop(520, 8, 1, 0, 0);
var tr1 = dop(400, 20, -1, 30, 1), tr2 = dop(400, 20, 1, 30, -1);
var bS = 512 * (1 - 15 / vw), bAway = dop(bS, 0, 0, 15, -1), bChase = dop(bS, 3.5, -1, 15, -1);
var jA = dop(950, 0, 0, 220, 1), jR = dop(950, 0, 0, 220, -1), jH = dop(950, 50, -1, 220, 1);
var cStat = dop(450, 0, 0, 25, 1), cRat = 500 / cStat, cV = (cRat - 1) * vw;
var sA = 4 * PI * 16, sI = 12 / sA, sI2 = 12 / (4 * PI * 64);
var jI = 150 * Math.pow(15 / 900, 2), jR1 = 15 * Math.sqrt(150), jP = 150 * 4 * PI * 225;
function beta(I){ return 10 * Math.log(I / 1e-12) / Math.LN10; }
var zI = 40 / (4 * PI * 625);

var TUT = {
id:'w3', title:'Waves Tutorial 3: Doppler effect and intensity', grade:'sf', challenge:true,
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Reading the Doppler equation',
    subtitle:'Before any number goes in, decide who is the source, who is the observer, which way the sound travels, and which way each one moves.',
    instr:INSTR, ruleTitle:'The Doppler equation', rule:DOP_RULE,
    doneMsg:'You can set up the equation. Next: use it to find unknown frequencies and speeds.',
    items:[
    mk({ tab:'Who is who', title:'An ambulance approaches',
      given:'<p>An ambulance drives at <span class="utm">25.0 m/s</span> toward a pedestrian standing on the sidewalk. Its siren produces <span class="utm">700 Hz</span>. The air is still.</p>',
      fields:[
        ch('Which frequency is 700 Hz?', [['fs','f\u209B: the frequency the source produces'],['fo','f\u2092: the frequency the pedestrian hears']], 'fs',
          { fb:{ fo:'700 Hz is what the siren itself produces. That is <i>f</i><sub>s</sub>; finding <i>f</i><sub>o</sub> is the goal.' } }),
        ch('v\u0302<sub>w</sub> points\u2026', [['so','from the ambulance toward the pedestrian'],['os','from the pedestrian toward the ambulance'],['v','in the direction the ambulance moves, whatever happens']], 'so',
          { fb:{ os:'v\u0302<sub>w</sub> is the direction the sound travels to reach the listener: from source to observer.', v:'Here they happen to agree, but v\u0302<sub>w</sub> is always from the source toward the observer, not the direction of motion.' } }),
        ch('v\u0302<sub>s</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'p', { fb:{ m:'The ambulance moves toward the pedestrian, the same way the sound travels: +1.', z:'The ambulance moves, so this is not zero.' } }),
        ch('v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'z', { fb:{ p:'The pedestrian is standing still: <i>v</i><sub>o</sub> = 0, so this term is zero.', m:'The pedestrian is standing still: the term is zero.' } }),
        num('Frequency heard by the pedestrian:', fA, { unit:HZ, traps:[ { v:dop(700, 0, 0, 25, -1), msg:'That is for a source moving <b>away</b>. Approaching: v\u0302<sub>s</sub>\u00B7v\u0302<sub>w</sub> = +1, so the denominator is 1 \u2212 25.0/344.' }, { v:700 * (1 + 25 / vw), msg:'The source speed goes in the <b>denominator</b>.' } ] })
      ],
      hint:['Source: the siren. Observer: the pedestrian.', '<i>f</i><sub>o</sub> = 700 / (1 \u2212 25.0/344).'],
      wrap:'<p>Source moving toward the observer: +1 in the denominator. <i>f</i><sub>o</sub> = 700/(1 \u2212 0.0727) = <b>755 Hz</b>, higher than 700 Hz, as expected for an approaching source.</p>' },
      stat(W.doppler({ src:{ x:80, lab:'ambulance (source)', dir:1, vlab:'25.0 m/s' }, obs:{ x:290, lab:'pedestrian' }, vs:25 / vw * 4, aria:'An ambulance on the left moves right toward a pedestrian on the right. Its sound waves are bunched up in front. An arrow from the ambulance to the pedestrian marks v hat w.' }))),
    mk({ tab:'Signs', title:'Getting the signs right',
      given:'<p>For each situation, decide the sign of the dot product. In each case, first decide which way v\u0302<sub>w</sub> points: from the source toward the observer.</p>',
      fields:[
        ch('A listener walks <b>toward</b> a parked car whose alarm is going off. v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'm',
          { fb:{ p:'The sound travels from the car to the listener; the listener walks the other way, toward the car: \u22121.', z:'The listener is moving: not zero.' } }),
        ch('A listener walks <b>away</b> from the parked car. v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'p',
          { fb:{ m:'Walking away, the listener moves in the same direction as the sound: +1.' } }),
        ch('A motorcycle drives <b>away</b> from a listener. v\u0302<sub>s</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'm',
          { fb:{ p:'The sound travels back toward the listener; the motorcycle moves the opposite way: \u22121.' } }),
        ch('A listener <b>follows</b> a truck: both move east, the truck in front. v\u0302<sub>w</sub> points\u2026', [['w','west (from the truck back to the listener)'],['e','east (the way both are moving)']], 'w',
          { fb:{ e:'The listener is behind the truck, so the sound reaching the listener travels backward, west.' } }),
        ch('For that chase, the two dot products are\u2026', [['mm','v\u0302\u2092\u00B7v\u0302w = \u22121 and v\u0302\u209B\u00B7v\u0302w = \u22121'],['pp','both +1'],['mp','v\u0302\u2092\u00B7v\u0302w = \u22121 and v\u0302\u209B\u00B7v\u0302w = +1']], 'mm',
          { fb:{ pp:'Both move east; v\u0302<sub>w</sub> points west. Both are opposite to v\u0302<sub>w</sub>: \u22121 and \u22121.', mp:'The truck moves east, away from the listener, opposite to v\u0302<sub>w</sub>: \u22121.' } })
      ],
      hint:['Draw an arrow from source to observer first. Then compare each velocity with that arrow.', 'Same direction: +1. Opposite: \u22121. Not moving: 0.'],
      wrap:'<p>Rule of thumb: <b>moving toward the other one</b> raises the frequency, <b>moving away</b> lowers it. In the chase, the listener (toward) raises it and the truck (away) lowers it; which one wins depends on their speeds.</p>' },
      stat(W.doppler({ src:{ x:220, lab:'truck (source)', dir:1, vlab:'east' }, obs:{ x:60, lab:'listener', dir:1, vlab:'east' }, vs:0.3, aria:'A truck on the right moves east, away from a listener behind it who also moves east. An arrow from the truck back to the listener marks v hat w, pointing west.' }))),
    mk({ tab:'Moving listener', title:'A cyclist passes a horn',
      given:'<p>A stationary horn produces <span class="utm">520 Hz</span>. A cyclist rides at <span class="utm">8.00 m/s</span> toward it, passes it, and rides away at the same speed.</p>',
      fields:[
        ch('Approaching: v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'm', { fb:{ p:'The sound travels from the horn to the cyclist; the cyclist rides the other way, toward the horn: \u22121.' } }),
        num('Frequency heard while approaching:', cy1, { unit:HZ, traps:[ { v:cy2, msg:'Sign: approaching gives a numerator of 1 + 8.00/344.' } ] }),
        ch('Moving away: v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'p', { fb:{ m:'Now the cyclist rides in the same direction as the sound reaching them: +1.' } }),
        num('Frequency heard while moving away:', cy2, { unit:HZ })
      ],
      hint:'The horn does not move: the denominator is 1. Numerator: 1 \u2212 (8.00/344)(\u00B11).',
      wrap:'<p>Approaching: 520(1 + 0.0233) = <b>532 Hz</b>. Moving away: 520(1 \u2212 0.0233) = <b>508 Hz</b>. The cyclist hears a drop of 24 Hz as the horn goes by.</p>' },
      stat(W.doppler({ src:{ x:70, lab:'horn (source)', icon:'speaker' }, obs:{ x:270, lab:'cyclist', dir:-1, vlab:'8.00 m/s' }, aria:'A stationary horn on the left; a cyclist on the right moves left toward it. An arrow from the horn to the cyclist marks v hat w.' }))),
    mk({ tab:'Both moving', title:'A train and a car',
      given:'<p>A train moving at <span class="utm">30.0 m/s</span> sounds a <span class="utm">400-Hz</span> horn. A car on a road beside the track moves at <span class="utm">20.0 m/s</span> in the opposite direction, toward the train.</p>',
      fields:[
        ch('Approaching: v\u0302<sub>s</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'p', { fb:{ m:'The train moves toward the car, the same way as its sound: +1.' } }),
        ch('Approaching: v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'm', { fb:{ p:'The car moves toward the train, against the sound: \u22121.' } }),
        num('Frequency the driver hears as they approach:', tr1, { unit:HZ, traps:[ { v:dop(400, 20, 1, 30, 1), msg:'The car moves <b>toward</b> the train: numerator 1 + 20.0/344.' }, { v:dop(400, 30, -1, 20, 1), msg:'You swapped the speeds: 30.0 m/s belongs to the source (train), 20.0 m/s to the observer (car).' } ] }),
        num('Frequency the driver hears after they pass each other:', tr2, { unit:HZ, traps:[ { v:tr1, msg:'After passing, v\u0302<sub>w</sub> flips: both signs change.' } ] })
      ],
      hint:['Approaching: 400(1 + 20.0/344)/(1 \u2212 30.0/344).', 'Receding: both signs flip.'],
      wrap:'<p>Approaching: <b>464 Hz</b>. Receding: 400(1 \u2212 0.0581)/(1 + 0.0872) = <b>347 Hz</b>. The drop of 117 Hz is a large one.</p>' },
      stat(W.doppler({ src:{ x:70, lab:'train (source)', dir:1, vlab:'30.0 m/s' }, obs:{ x:280, lab:'driver', dir:-1, vlab:'20.0 m/s' }, vs:30 / vw * 4, aria:'A train on the left moves right; a car driver on the right moves left toward it. An arrow from train to driver marks v hat w.' })))
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Doppler problems',
    subtitle:'The same equation answers different questions: find what the source produces, what a moving listener hears, or how fast someone is moving.',
    instr:INSTR, ruleTitle:'The Doppler equation', rule:DOP_RULE,
    doneMsg:'You can solve Doppler problems in any direction. Last stage: how loud a sound is at a distance.',
    items:[
    mk({ tab:'Find f\u209B', title:'Cranes flying overhead',
      given:'<p>A hiker standing by a lake hears a flock of cranes flying toward her at <span class="utm">15.0 m/s</span>. She hears their calls at <span class="utm">512 Hz</span>.</p>',
      fields:[
        ch('512 Hz is\u2026', [['fo','f\u2092'],['fs','f\u209B']], 'fo', { fb:{ fs:'512 Hz is what the hiker <b>hears</b>: <i>f</i><sub>o</sub>. The question is what the cranes produce.' } }),
        num('Frequency the cranes actually produce:', bS, { unit:HZ, traps:[ { v:512 / (1 - 15 / vw), msg:'Solve for <i>f</i><sub>s</sub>: <i>f</i><sub>s</sub> = <i>f</i><sub>o</sub>(1 \u2212 15.0/344). Multiply, do not divide.' } ] }),
        num('After they pass and fly on at the same speed, she hears:', bAway, { unit:HZ, traps:[ { v:dop(bS, 0, 0, 15, 1), msg:'Once they have passed, the cranes move <b>away</b>: the denominator becomes 1 + 15.0/344.' } ] })
      ],
      hint:'512 = <i>f</i><sub>s</sub>/(1 \u2212 15.0/344). Solve for <i>f</i><sub>s</sub>, then use 1 + 15.0/344 for the receding birds.',
      wrap:'<p><i>f</i><sub>s</sub> = 512(1 \u2212 0.0436) = <b>490 Hz</b>. Flying away: 490/(1 + 0.0436) = <b>469 Hz</b>.</p>' },
      stat(W.doppler({ src:{ x:70, lab:'cranes (source)', dir:1, vlab:'15.0 m/s', icon:'bird' }, obs:{ x:285, lab:'hiker' }, srcY:60, vs:15 / vw * 4, aria:'Cranes on the left fly right toward a hiker standing on the right.' }))),
    mk({ tab:'Chase', title:'Jogging after the cranes',
      given:'<p>After the cranes (still producing the frequency you found, 490 Hz, and flying at 15.0 m/s) have passed, the hiker jogs after them at <span class="utm">3.50 m/s</span>, in the same direction they fly.</p>',
      fields:[
        ch('v\u0302<sub>w</sub> now points\u2026', [['back','from the cranes back toward the hiker'],['fwd','in the direction the cranes fly']], 'back', { fb:{ fwd:'The cranes are ahead of the hiker. The sound that reaches her travels backward, from them to her.' } }),
        ch('v\u0302<sub>o</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'm', { fb:{ p:'She runs toward the cranes, against the sound coming back to her: \u22121.' } }),
        ch('v\u0302<sub>s</sub>\u00B7v\u0302<sub>w</sub> =', DOTS, 'm', { fb:{ p:'The cranes fly away from her, opposite to v\u0302<sub>w</sub>: \u22121.' } }),
        num('Frequency she hears while jogging:', bChase, { unit:HZ, traps:[ { v:bAway, msg:'That is for standing still. Include her 3.50 m/s in the numerator.' }, { v:dop(bS, 3.5, 1, 15, -1), msg:'She runs toward the source: numerator 1 + 3.50/344.' } ] })
      ],
      hint:'<i>f</i><sub>o</sub> = 490 \u00D7 (1 + 3.50/344)/(1 + 15.0/344).',
      wrap:'<p>Her jogging raises the pitch a little (\u00D71.010), the cranes flying away lowers it more (\u00F71.044): <b>474 Hz</b>, between 469 Hz (standing) and 490 Hz.</p>' },
      stat(W.doppler({ src:{ x:215, lab:'cranes (source)', dir:1, vlab:'15.0 m/s', icon:'bird' }, obs:{ x:60, lab:'hiker', dir:1, vlab:'3.50 m/s' }, srcY:60, vs:15 / vw * 4, aria:'Cranes on the right fly right, away from a hiker who jogs right behind them. v hat w points left, from cranes to hiker.' }))),
    mk({ tab:'Jet', title:'A jet: riding, standing and flying toward it',
      given:'<p>A jet flies at <span class="utm">220 m/s</span> relative to the ground (still air) and its engines emit a tone of <span class="utm">950 Hz</span>.</p>',
      fields:[
        num('Frequency heard by a passenger riding in the jet:', 950, { unit:HZ, traps:[ { v:jA, msg:'The passenger moves with the source: there is no relative motion, so no shift. In the equation, both terms are (1 \u2212 220/344) and cancel.' } ] }),
        num('Heard by a person on the ground as the jet approaches:', jA, { unit:HZ }),
        num('Heard by the same person as the jet moves away:', jR, { unit:HZ }),
        num('Heard by a helicopter pilot flying at 50.0 m/s <b>toward</b> the approaching jet:', jH, { unit:HZ, traps:[ { v:dop(950, 50, 1, 220, 1), msg:'The helicopter flies toward the jet, against the sound: numerator 1 + 50.0/344.' }, { v:jA, msg:'The helicopter is moving too: include its 50.0 m/s in the numerator.' } ] })
      ],
      hint:['Approaching ground listener: 950/(1 \u2212 220/344).', 'Helicopter: 950(1 + 50.0/344)/(1 \u2212 220/344).'],
      wrap:'<p>Passenger: <b>950 Hz</b> (no relative motion). Ground: <b>2640 Hz</b> approaching, <b>579 Hz</b> receding. Helicopter: <b>3020 Hz</b>. A fast source gives a dramatic shift.</p>' },
      stat(W.doppler({ src:{ x:80, lab:'jet (source)', dir:1, vlab:'220 m/s', icon:'plane' }, obs:{ x:285, lab:'ground listener' }, srcY:60, vs:220 / vw * 1.4, aria:'A jet on the left flies right toward a listener on the ground. Its wavefronts are tightly bunched ahead of it.' }))),
    mk({ tab:'Find a speed', title:'How fast is the cyclist?',
      given:'<p>A car moving at <span class="utm">25.0 m/s</span> sounds a <span class="utm">450-Hz</span> horn. A cyclist riding toward the car carries a frequency analyzer, which reads <span class="utm">500 Hz</span>.</p>',
      fields:[
        num('Frequency a <b>stationary</b> listener in front of the car would hear:', cStat, { unit:HZ }),
        ch('500 Hz is higher than that because\u2026', [['t','the cyclist moves toward the car'],['a','the cyclist moves away from the car']], 't', { fb:{ a:'Moving away would lower the frequency below the stationary value.' } }),
        num('Value of the numerator, 1 + ' + VO + ':', cRat, { traps:[ { v:500 / 450, msg:'Divide by the <b>stationary-listener</b> value, ' + 485.3 + ' Hz, not by 450 Hz: the car\u2019s motion is already in it.' } ] }),
        num('Speed of the cyclist:', cV, { unit:MS, traps:[ { v:(500 / 450 - 1) * vw, msg:'You left out the car\u2019s motion: divide 500 Hz by 485 Hz, not by 450 Hz.' } ] })
      ],
      hint:['500 = 450(1 + <i>v</i><sub>o</sub>/344)/(1 \u2212 25.0/344).', '1 + <i>v</i><sub>o</sub>/344 = 500/485.3.'],
      wrap:'<p>A stationary listener would hear <b>485 Hz</b>. The cyclist\u2019s own motion adds the rest: 1 + <i>v</i><sub>o</sub>/344 = 500/485.3 = 1.0304, so <b><i>v</i><sub>o</sub> = 10.4 m/s</b>.</p>' },
      stat(W.doppler({ src:{ x:70, lab:'car (source)', dir:1, vlab:'25.0 m/s' }, obs:{ x:280, lab:'cyclist', dir:-1, vlab:'v\u2092 = ?' }, vs:25 / vw * 4, aria:'A car on the left moves right; a cyclist on the right moves left toward it at an unknown speed.' })))
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'Intensity',
    subtitle:'As sound spreads out, the same power covers a bigger area. Intensity falls with the square of the distance.',
    instr:INSTR, ruleTitle:'Intensity and sound level', rule:INT_RULE,
    doneMsg:'',
    items:[
    mk({ tab:'P \u2192 I', title:'From power to intensity',
      given:'<p>A small speaker radiates <span class="utm">12.0 W</span> of sound power equally in all directions.</p>',
      fields:[
        num('Area of a sphere of radius 4.00 m:', sA, { unit:'m<sup>2</sup>', traps:[ { v:PI * 16, msg:'The sound spreads over a whole <b>sphere</b>: 4\u03C0<i>r</i>\u00B2, not \u03C0<i>r</i>\u00B2.' }, { v:4 * PI * 4, msg:'Square the radius.' } ] }),
        num('Intensity 4.00 m away:', sI, { unit:I_, traps:[ { v:12 / (PI * 16), msg:'Use the area of a sphere, 4\u03C0<i>r</i>\u00B2.' } ] }),
        num('Intensity 8.00 m away:', sI2, { unit:I_, traps:[ { v:sI / 2, msg:'Twice as far is <b>four</b> times the area: \u00BC the intensity, not \u00BD.' } ] }),
        ch('If you move 3 times farther away, the intensity becomes\u2026', [['9','1/9 as large'],['3','1/3 as large'],['6','1/6 as large']], '9', { fb:{ '3':'Intensity depends on 1/<i>r</i>\u00B2: (1/3)\u00B2 = 1/9.', '6':'Square the distance ratio: (1/3)\u00B2 = 1/9.' } })
      ],
      hint:'<i>I</i> = <i>P</i>/(4\u03C0<i>r</i>\u00B2).',
      wrap:'<p>At 4.00 m the 12.0 W covers 201 m\u00B2: <b><i>I</i> = 0.0597 W/m\u00B2</b>. At 8.00 m: <b>0.0149 W/m\u00B2</b>, a quarter as much.</p>' },
      stat(W.spheres({ r1:'4.00 m', r2:'8.00 m', src:'speaker, 12.0 W' }))),
    mk({ tab:'Inverse square', title:'A jet engine at a distance',
      given:'<p>Standing <span class="utm">15.0 m</span> from a jet engine, the sound intensity is <span class="utm">150 W/m\u00B2</span>. Treat the engine as a point source radiating equally in all directions.</p>',
      fields:[
        num('Intensity 900 m away:', jI, { unit:I_, traps:[ { v:150 * 15 / 900, msg:'Intensity goes as 1/<i>r</i>\u00B2: square the ratio 15.0/900.' }, { v:150 * Math.pow(900 / 15, 2), msg:'Farther away means <b>less</b> intensity: use (<i>r</i><sub>1</sub>/<i>r</i><sub>2</sub>)\u00B2 = (15.0/900)\u00B2.' } ] }),
        num('Distance at which the intensity drops to 1.00 W/m\u00B2:', jR1, { unit:'m', traps:[ { v:15 * 150, msg:'<i>r</i> grows as the <b>square root</b> of the intensity ratio: <i>r</i> = 15.0\u221A150.' } ] }),
        num('Total sound power of the engine:', jP, { unit:'W', traps:[ { v:150 * PI * 225, msg:'<i>P</i> = <i>I</i> \u00D7 4\u03C0<i>r</i>\u00B2.' } ] })
      ],
      hint:['<i>I</i><sub>2</sub> = <i>I</i><sub>1</sub>(<i>r</i><sub>1</sub>/<i>r</i><sub>2</sub>)\u00B2.', '<i>r</i><sub>2</sub> = <i>r</i><sub>1</sub>\u221A(<i>I</i><sub>1</sub>/<i>I</i><sub>2</sub>).'],
      wrap:'<p>60 times farther \u2192 3600 times weaker: <b>0.0417 W/m\u00B2</b> at 900 m. It drops to 1.00 W/m\u00B2 at <b>184 m</b>. Power: 150 \u00D7 4\u03C0(15.0)\u00B2 = <b>4.24\u00D710<sup>5</sup> W</b>.</p>' },
      stat(W.spheres({ r1:'15.0 m', r2:'900 m', src:'jet engine (not to scale)' }))),
    mk({ tab:'Decibels', title:'Intensity and sound level',
      given:'<p>Use the jet engine of the previous item: 150 W/m\u00B2 at 15.0 m and 0.0417 W/m\u00B2 at 900 m.</p>',
      fields:[
        num('Sound level at 15.0 m:', beta(150), { unit:DB, traps:[ { v:10 * Math.log(150) / Math.LN10, msg:'Divide by <i>I</i><sub>0</sub> = 1.0\u00D710<sup>\u221212</sup> W/m\u00B2 first.' }, { v:10 * Math.log(150 / 1e-12), msg:'Use log base 10, not the natural log.' } ] }),
        num('Sound level at 900 m:', beta(jI), { unit:DB }),
        ch('Multiplying the intensity by 10 changes the sound level by\u2026', [['10','+10 dB'],['x10','\u00D710'],['1','+1 dB']], '10', { fb:{ x10:'Decibels are logarithmic: \u00D710 in intensity adds 10 dB.', '1':'(10 dB) log 10 = 10 dB.' } }),
        num('Drop in sound level from 15.0 m to 900 m:', beta(150) - beta(jI), { unit:DB })
      ],
      hint:'\u03B2 = 10 log(<i>I</i>/1.0\u00D710<sup>\u221212</sup>).',
      wrap:'<p>142 dB at 15.0 m (above the pain threshold) and <b>106 dB</b> at 900 m. 3600 times less intensity is only a <b>35.6 dB</b> drop: (10 dB) log 3600.</p>' },
      stat(W.spheres({ r1:'15.0 m', r2:'900 m', src:'jet engine (not to scale)' }))),
    mk({ tab:'Siren', title:'A warning siren',
      given:'<p>A warning siren radiates <span class="utm">40.0 W</span> of sound equally in all directions.</p>',
      fields:[
        num('Intensity 25.0 m away:', zI, { unit:I_, traps:[ { v:40 / (PI * 625), msg:'Use 4\u03C0<i>r</i>\u00B2.' } ] }),
        num('Sound level 25.0 m away:', beta(zI), { unit:DB }),
        num('Distance where the intensity is 1/9 of its value at 25.0 m:', 75, { unit:'m', traps:[ { v:225, msg:'1/9 of the intensity needs only 3 times the distance: (1/3)\u00B2 = 1/9.' } ] }),
        num('Sound level at that distance:', beta(zI / 9), { unit:DB, traps:[ { v:beta(zI) / 9, msg:'Decibels do not scale like intensity: subtract 10 log 9 = 9.54 dB.' } ] })
      ],
      hint:['<i>I</i> = <i>P</i>/(4\u03C0<i>r</i>\u00B2), \u03B2 = 10 log(<i>I</i>/<i>I</i><sub>0</sub>).', '1/9 of the intensity: 3 times the distance, and 9.54 dB less.'],
      wrap:'<p><b><i>I</i> = 5.09\u00D710<sup>\u22123</sup> W/m\u00B2</b>, \u03B2 = <b>97.1 dB</b>. At <b>75.0 m</b> the intensity is 1/9 as large and \u03B2 = 97.1 \u2212 9.54 = <b>87.5 dB</b>.</p>' },
      stat(W.spheres({ r1:'25.0 m', r2:'75.0 m', src:'siren, 40.0 W' })))
    ] }
  ]
};
U.start(thisq, TUT);
})();
