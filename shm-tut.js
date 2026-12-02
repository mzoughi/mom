/* =====================================================================
   WAVES TUTORIAL 2 — HARMONIC MOTION AND THE WAVE EQUATION  (shm-tut.js)
   Load after unc-tut-core.js, en-tut-figs.js and wv-tut-figs.js.
   Stage 1: reading the position equation (linear and angular SHM), in its
            different forms: (wt + phi), (2 pi f t + phi), (2 pi t/T + phi), sine
   Stage 2: velocity and acceleration equations (linear and angular)
   Stage 3: the travelling-wave equation y(x, t) in its different forms
   Energy is not covered here. Calculators must be in RADIAN mode.
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore, W = window.WVFig; if (!U || !W) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function mk(item, sc){ if (sc){ item.fig = sc.fig; item.figInit = sc.figInit; } return item; }
function both(a, b){ return W.scene(function(t){ return a.fig(t) + b; }, a.figInit); }
function stat(h){ return W.scene(function(){ return h; }, null); }
var PI = Math.PI, g = 9.8, SQ = '<sup>2</sup>';
var M = 'm', CM = 'cm', MS = 'm/s', MS2 = 'm/s<sup>2</sup>', RS = 'rad/s', HZ = 'Hz', S = 's', RAD = 'rad';
var DEG = 'Your calculator is in <b>degree</b> mode. The argument of cos or sin here is in <b>radians</b>.';
var INSTR = 'Work through the boxes in order. Give at least three significant figures. Angles and phases are in radians: set your calculator to <b>radian mode</b>. Use g = 9.80 m/s\u00B2.';
var POS_RULE =
  EQ('<i>x</i>(<i>t</i>) = <i>A</i> cos(\u03C9<i>t</i> + \u03C6)')
  + '<p>The <b>same</b> motion can be written with the frequency or the period instead of \u03C9:</p>'
  + EQ('<i>x</i>(<i>t</i>) = <i>A</i> cos(2\u03C0<i>ft</i> + \u03C6) = <i>A</i> cos(' + fr('2\u03C0<i>t</i>', '<i>T</i>') + ' + \u03C6)')
  + '<ul><li><b><i>A</i>, amplitude</b>: the factor in front; the largest displacement. Same units as <i>x</i>.</li>'
  + '<li><b>\u03C9, angular frequency</b> (rad/s): <i>everything</i> that multiplies <i>t</i>, including any \u03C0. In 4.50\u03C0<i>t</i>, \u03C9 = 4.50\u03C0 rad/s.</li>'
  + '<li>\u03C9 = 2\u03C0<i>f</i> = ' + fr('2\u03C0', '<i>T</i>') + ', &nbsp;<i>f</i> = ' + fr('1', '<i>T</i>') + '.</li>'
  + '<li><b>\u03C6, phase constant</b> (rad): the number added inside. It sets where the motion starts: <i>x</i>(0) = <i>A</i> cos \u03C6.</li>'
  + '<li>A <b>sine</b> is a shifted cosine: sin \u03B8 = cos(\u03B8 \u2212 \u03C0/2).</li></ul>'
  + '<p><b>Angular SHM</b> (pendulum, twisting wheel) has the same form, \u03B8(<i>t</i>) = \u03B8<sub>max</sub> cos(\u03C9<i>t</i> + \u03C6). For a simple pendulum \u03C9 = ' + sq(fr('<i>g</i>', '<i>L</i>')) + '. Careful: here \u03C9 is how often the motion repeats, <b>not</b> how fast the pendulum turns.</p>';
var VA_RULE =
  EQ('<i>x</i> = <i>A</i> cos(\u03C9<i>t</i> + \u03C6)')
  + EQ('<i>v</i> = ' + fr('<i>dx</i>', '<i>dt</i>') + ' = \u2212<i>A</i>\u03C9 sin(\u03C9<i>t</i> + \u03C6)')
  + EQ('<i>a</i> = ' + fr('<i>dv</i>', '<i>dt</i>') + ' = \u2212<i>A</i>\u03C9' + SQ + ' cos(\u03C9<i>t</i> + \u03C6) = \u2212\u03C9' + SQ + '<i>x</i>')
  + '<ul><li>Each derivative brings out one factor of \u03C9. Same \u03C9 and \u03C6 in all three.</li>'
  + '<li><i>v</i><sub>max</sub> = <i>A</i>\u03C9, at <i>x</i> = 0. &nbsp;<i>a</i><sub>max</sub> = <i>A</i>\u03C9' + SQ + ', at <i>x</i> = \u00B1<i>A</i>.</li>'
  + '<li>If <i>x</i> is a sine, <i>v</i> = <i>A</i>\u03C9 cos(\u2026) and <i>a</i> = \u2212<i>A</i>\u03C9' + SQ + ' sin(\u2026).</li>'
  + '<li><b>Angular:</b> angular velocity d\u03B8/d<i>t</i> = \u2212\u03B8<sub>max</sub>\u03C9 sin(\u03C9<i>t</i> + \u03C6), angular acceleration = \u2212\u03B8<sub>max</sub>\u03C9' + SQ + ' cos(\u03C9<i>t</i> + \u03C6). \u03C9 stays constant; d\u03B8/d<i>t</i> changes all the time.</li></ul>';
var WAVE_RULE =
  EQ('<i>y</i>(<i>x</i>, <i>t</i>) = <i>A</i> sin(<i>kx</i> \u2212 \u03C9<i>t</i> + \u03C6)')
  + '<ul><li><b><i>A</i></b>: amplitude. <b><i>k</i></b> = ' + fr('2\u03C0', '\u03BB') + ': wave number (rad/m), the factor of <i>x</i>. <b>\u03C9</b> = 2\u03C0<i>f</i> = ' + fr('2\u03C0', '<i>T</i>') + ': the factor of <i>t</i>.</li>'
  + '<li>Wave speed: <i>v</i> = ' + fr('\u03C9', '<i>k</i>') + ' = \u03BB<i>f</i> = ' + fr('\u03BB', '<i>T</i>') + '.</li>'
  + '<li><b>Direction:</b> <i>kx</i> \u2212 \u03C9<i>t</i> (opposite signs) \u2192 moves toward +<i>x</i>; <i>kx</i> + \u03C9<i>t</i> (same signs) \u2192 toward \u2212<i>x</i>.</li></ul>'
  + '<p>The same wave in other forms:</p>'
  + EQ('<i>A</i> sin[2\u03C0(' + fr('<i>x</i>', '\u03BB') + ' \u2212 ' + fr('<i>t</i>', '<i>T</i>') + ')] = <i>A</i> sin[' + fr('2\u03C0', '\u03BB') + '(<i>x</i> \u2212 <i>vt</i>)]')
  + '<p>Expand the brackets to see <i>k</i> and \u03C9. A cosine instead of a sine only changes \u03C6.</p>';

/* ---- figures ---- */
function xplot(A, w, phi, aria, unit, sine){
  var T = 2 * PI / w;
  return '<p class="utfigcap"><b>Graph of <i>x</i>(<i>t</i>)</b>: two periods.</p>' + W.plot({ x1:2 * T, ymax:A, xlab:'t', ylab:'x', aLab:'A', tLab:[0, T, 'T'], aria:aria,
    curves:[{ fn:function(t){ return sine ? A * Math.sin(w * t + phi) : A * Math.cos(w * t + phi); }, col:'--ut-accent' }] });
}
function xva(phi, aria, sine){
  var f = sine ? Math.sin : Math.cos, fd = sine ? Math.cos : function(u){ return -Math.sin(u); }, fdd = sine ? function(u){ return -Math.sin(u); } : function(u){ return -Math.cos(u); };
  return '<p class="utfigcap"><b><i>x</i>, <i>v</i> and <i>a</i></b> over two periods, each scaled to the same height to compare their shapes. <span style="color:var(--ut-accent)">x: solid</span>, <span style="color:var(--ut-info)">v: dashed</span>, <span style="color:var(--ut-bad)">a: solid</span>.</p>'
    + W.plot({ x1:4 * PI, ymax:1.05, xlab:'t', ylab:'', aria:aria + ' Velocity is a quarter cycle ahead of position, and acceleration is always opposite to position.',
      curves:[ { fn:function(u){ return f(u + phi); }, col:'--ut-accent', lab:'x', lx:44, ly:22 },
               { fn:function(u){ return fd(u + phi); }, col:'--ut-info', dash:true, lab:'v', lx:60, ly:22 },
               { fn:function(u){ return fdd(u + phi); }, col:'--ut-bad', lab:'a', lx:76, ly:22 } ] });
}

var TUT = {
id:'w2', title:'Waves Tutorial 2: Harmonic motion and the wave equation', grade:'sf', challenge:true,
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Reading the position equation',
    subtitle:'Every SHM equation is a cosine (or sine) with three numbers in it. Learn where each one hides, whatever form the equation is written in.',
    instr:INSTR, ruleTitle:'The position equation', rule:POS_RULE,
    doneMsg:'You can read an SHM equation in any form. Next: velocity and acceleration.',
    items:[
    mk({ tab:'\u03C9t form', title:'Amplitude, angular frequency and phase',
      given:'<p>A block on a spring moves according to</p>' + EQ('<i>x</i>(<i>t</i>) = (0.0520 m) cos[(12.0 rad/s)<i>t</i> + 0.600]') + '<p>with <i>t</i> in seconds.</p>',
      fields:[
        num('Amplitude <i>A</i>:', 0.052, { unit:M }),
        num('Angular frequency \u03C9:', 12, { unit:RS, traps:[ { v:0.6, msg:'0.600 is added, not multiplied by <i>t</i>: that is the phase constant.' } ] }),
        num('Frequency <i>f</i>:', 12 / (2 * PI), { unit:HZ, traps:[ { v:12, msg:'12.0 rad/s is \u03C9, not <i>f</i>. Use <i>f</i> = \u03C9/(2\u03C0).' }, { v:24 * PI, msg:'Divide by 2\u03C0, do not multiply.' } ] }),
        num('Period <i>T</i>:', 2 * PI / 12, { unit:S, traps:[ { v:1 / 12, msg:'<i>T</i> = 1/<i>f</i> = 2\u03C0/\u03C9, not 1/\u03C9.' } ] }),
        num('Phase constant \u03C6:', 0.6, { unit:RAD }),
        num('Position at <i>t</i> = 0:', 0.052 * Math.cos(0.6), { unit:M, traps:[ { v:0.052 * Math.cos(0.6 * PI / 180), msg:DEG }, { v:0.052, msg:'At <i>t</i> = 0 the block is at <i>A</i> cos \u03C6, not at <i>A</i> (unless \u03C6 = 0).' } ] })
      ],
      hint:['Match term by term with <i>A</i> cos(\u03C9<i>t</i> + \u03C6).', '<i>f</i> = \u03C9/(2\u03C0), <i>T</i> = 1/<i>f</i>.'],
      wrap:'<p><i>A</i> = 0.0520 m, \u03C9 = 12.0 rad/s, \u03C6 = 0.600 rad. Then <b><i>f</i> = 1.91 Hz</b>, <b><i>T</i> = 0.524 s</b>, and <i>x</i>(0) = (0.0520 m) cos(0.600) = <b>0.0429 m</b>: the block starts short of +<i>A</i>.</p>' },
      both(W.springMass({ phi:0.6 }), xplot(0.052, 12, 0.6, 'Graph of x versus t: a cosine of amplitude A shifted slightly left, so it starts just below plus A.'))),
    mk({ tab:'\u03C0 inside', title:'When \u03C0 is part of \u03C9',
      given:'<p>The position of an oscillating object is</p>' + EQ('<i>x</i>(<i>t</i>) = (6.40 cm) cos(4.50\u03C0<i>t</i>)') + '<p>with <i>t</i> in seconds.</p>',
      fields:[
        num('Amplitude:', 6.4, { unit:CM }),
        num('Angular frequency \u03C9:', 4.5 * PI, { unit:RS, traps:[ { v:4.5, msg:'\u03C9 is <i>everything</i> that multiplies <i>t</i>: 4.50\u03C0, not 4.50.' } ] }),
        num('Frequency:', 2.25, { unit:HZ, traps:[ { v:4.5 / (2 * PI), msg:'\u03C9 = 4.50\u03C0 rad/s, so <i>f</i> = 4.50\u03C0/(2\u03C0) = 4.50/2.' }, { v:4.5, msg:'4.50 is not <i>f</i>: compare 4.50\u03C0<i>t</i> with 2\u03C0<i>ft</i>.' } ] }),
        num('Period:', 1 / 2.25, { unit:S }),
        num('Phase constant:', 0, { unit:RAD, miss:'Nothing is added to 4.50\u03C0<i>t</i>.' }),
        num('Position at <i>t</i> = 2.10 s:', 6.4 * Math.cos(4.5 * PI * 2.1), { unit:CM, traps:[ { v:6.4 * Math.cos(4.5 * PI * 2.1 * PI / 180), msg:DEG }, { v:6.4 * Math.cos(4.5 * 2.1), msg:'You left out the \u03C0: the argument is 4.50\u03C0(2.10).' } ] })
      ],
      hint:['Compare 4.50\u03C0<i>t</i> with 2\u03C0<i>ft</i>: what is <i>f</i>?', 'The argument is 4.50 \u00D7 \u03C0 \u00D7 2.10 = 29.7 rad.'],
      wrap:'<p>\u03C9 = 4.50\u03C0 = <b>14.1 rad/s</b>, so <b><i>f</i> = 2.25 Hz</b> and <b><i>T</i> = 0.444 s</b>. At 2.10 s the argument is 29.7 rad, and <i>x</i> = (6.40 cm) cos(29.7) = <b>\u22121.00 cm</b>.</p>' },
      stat(xplot(6.4, 4.5 * PI, 0, 'Graph of x versus t: a cosine of amplitude A starting at plus A, period T marked.'))),
    mk({ tab:'f form, sine', title:'Frequency form and sine form',
      given:'<p>An oscillation is written as</p>' + EQ('<i>x</i>(<i>t</i>) = (0.150 m) sin[2\u03C0(3.00 Hz)<i>t</i> + ' + fr('\u03C0', '4') + ']'),
      fields:[
        num('Frequency:', 3, { unit:HZ, traps:[ { v:6 * PI, msg:'That is \u03C9. Compare with 2\u03C0<i>ft</i>: the number next to 2\u03C0 is <i>f</i>.' } ] }),
        num('Angular frequency:', 6 * PI, { unit:RS, traps:[ { v:3, msg:'\u03C9 = 2\u03C0<i>f</i>.' } ] }),
        num('Period:', 1 / 3, { unit:S }),
        num('Position at <i>t</i> = 0:', 0.15 * Math.sin(PI / 4), { unit:M }),
        num('The same motion written as a <b>cosine</b>, <i>A</i> cos(\u03C9<i>t</i> + \u03C6): what is \u03C6?', -PI / 4, { unit:RAD, traps:[ { v:3 * PI / 4, msg:'sin \u03B8 = cos(\u03B8 \u2212 \u03C0/2): <b>subtract</b> \u03C0/2.' }, { v:PI / 4, msg:'Changing sine to cosine shifts the phase by \u03C0/2.' } ] })
      ],
      hint:['2\u03C0<i>ft</i>: the number multiplying 2\u03C0<i>t</i> is <i>f</i>.', 'sin(\u03B8) = cos(\u03B8 \u2212 \u03C0/2), so \u03C6 = \u03C0/4 \u2212 \u03C0/2.'],
      wrap:'<p><b><i>f</i> = 3.00 Hz</b>, \u03C9 = 6\u03C0 = <b>18.8 rad/s</b>, <i>T</i> = 0.333 s, <i>x</i>(0) = 0.106 m. As a cosine, \u03C6 = \u03C0/4 \u2212 \u03C0/2 = <b>\u22120.785 rad</b>. Same motion, different-looking equation.</p>' },
      stat(xplot(0.15, 6 * PI, PI / 4, 'Graph of x versus t: a sine of amplitude A shifted left by pi over 4.', null, true))),
    mk({ tab:'Pendulum', title:'Angular SHM: a pendulum',
      given:'<p>The angle of a simple pendulum from the vertical is</p>' + EQ('\u03B8(<i>t</i>) = (0.120 rad) cos[(3.13 rad/s)<i>t</i> + \u03C0]'),
      fields:[
        num('Angular amplitude \u03B8<sub>max</sub>:', 0.12, { unit:RAD }),
        ch('What does the 3.13 rad/s tell you?', [['w','how often the swing repeats: \u03C9 = 2\u03C0f'],['spin','how fast the pendulum turns at the bottom'],['max','the largest angle per second it can swing']], 'w',
          { fb:{ spin:'The turning rate is d\u03B8/d<i>t</i>, which changes all the time (zero at the ends). 3.13 rad/s is the constant \u03C9 = 2\u03C0<i>f</i> of the oscillation.', max:'3.13 rad/s is the constant angular frequency \u03C9 = 2\u03C0<i>f</i>. The largest turning rate is \u03B8<sub>max</sub>\u03C9 (Stage 2).' } }),
        num('Frequency:', 3.13 / (2 * PI), { unit:HZ }),
        num('Period:', 2 * PI / 3.13, { unit:S }),
        num('Length of the pendulum:', g / (3.13 * 3.13), { unit:M, traps:[ { v:g / 3.13, msg:'\u03C9 = \u221A(<i>g</i>/<i>L</i>), so <i>L</i> = <i>g</i>/\u03C9\u00B2: square \u03C9.' } ] }),
        num('Angle at <i>t</i> = 0:', -0.12, { unit:RAD, traps:[ { v:0.12, msg:'cos \u03C0 = \u22121: the pendulum starts at the <b>other</b> side.' } ] })
      ],
      hint:['Match with \u03B8<sub>max</sub> cos(\u03C9<i>t</i> + \u03C6).', '<i>L</i> = <i>g</i>/\u03C9\u00B2.'],
      wrap:'<p>\u03B8<sub>max</sub> = 0.120 rad (6.9\u00B0), <i>f</i> = 0.498 Hz, <b><i>T</i> = 2.01 s</b>, <b><i>L</i> = 9.80/3.13\u00B2 = 1.00 m</b>. With \u03C6 = \u03C0 it starts at \u03B8 = \u22120.120 rad. \u03C9 is a property of the pendulum; d\u03B8/d<i>t</i> is how fast it swings at a given instant.</p>' },
      stat(W.pendulum())),
    mk({ tab:'T form', title:'Period form with a negative phase',
      given:'<p>A mass on a spring moves according to</p>' + EQ('<i>x</i>(<i>t</i>) = (0.250 m) cos(' + fr('2\u03C0<i>t</i>', '0.400 s') + ' \u2212 ' + fr('\u03C0', '3') + ')'),
      fields:[
        num('Period:', 0.4, { unit:S, traps:[ { v:2.5, msg:'That is the frequency. In 2\u03C0<i>t</i>/<i>T</i>, the number under <i>t</i> is <i>T</i>.' } ] }),
        num('Frequency:', 2.5, { unit:HZ }),
        num('Angular frequency:', 2 * PI / 0.4, { unit:RS }),
        num('Phase constant:', -PI / 3, { unit:RAD, traps:[ { v:PI / 3, msg:'Keep the sign: \u03C6 = \u2212\u03C0/3.' } ] }),
        num('Position at <i>t</i> = 0:', 0.125, { unit:M, traps:[ { v:0.25 * Math.cos(PI / 3 * PI / 180), msg:DEG } ] })
      ],
      hint:'Compare with <i>A</i> cos(2\u03C0<i>t</i>/<i>T</i> + \u03C6).',
      wrap:'<p><b><i>T</i> = 0.400 s</b>, <i>f</i> = 2.50 Hz, \u03C9 = <b>15.7 rad/s</b>, \u03C6 = <b>\u22121.05 rad</b>, <i>x</i>(0) = (0.250) cos(\u2212\u03C0/3) = <b>0.125 m</b>.</p>' },
      stat(xplot(0.25, 2 * PI / 0.4, -PI / 3, 'Graph of x versus t: a cosine of amplitude A shifted right by pi over 3, starting at half the amplitude and rising.')))
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Velocity and acceleration',
    subtitle:'Take a derivative and you pick up a factor of \u03C9 and a quarter-cycle shift. Learn to go from x to v to a, and back.',
    instr:INSTR, ruleTitle:'Velocity and acceleration in SHM', rule:VA_RULE,
    doneMsg:'You can move between x, v and a. Last stage: waves, where the same ideas depend on position as well as time.',
    items:[
    mk({ tab:'x \u2192 v, a', title:'From position to velocity and acceleration',
      given:'<p>A glider on an air track moves according to</p>' + EQ('<i>x</i>(<i>t</i>) = (0.0800 m) cos[(5.00 rad/s)<i>t</i>]'),
      fields:[
        ch('Its velocity is <i>v</i>(<i>t</i>) =', [['a','\u2212(0.400 m/s) sin[(5.00 rad/s)t]'],['b','(0.400 m/s) sin[(5.00 rad/s)t]'],['c','\u2212(0.0800 m/s) sin[(5.00 rad/s)t]'],['d','\u2212(0.400 m/s) sin[(25.0 rad/s)t]']], 'a',
          { fb:{ b:'The derivative of cos is <b>\u2212</b>sin.', c:'The chain rule brings out a factor \u03C9 = 5.00 rad/s: (0.0800)(5.00) = 0.400 m/s.', d:'\u03C9 inside the sine does not change: the motion still repeats at the same rate.' } }),
        num('Maximum speed:', 0.4, { unit:MS, traps:[ { v:0.08, msg:'That is <i>A</i>. <i>v</i><sub>max</sub> = <i>A</i>\u03C9.' }, { v:2, msg:'That is <i>A</i>\u03C9\u00B2, the maximum acceleration.' } ] }),
        num('Maximum acceleration:', 2, { unit:MS2, traps:[ { v:0.4, msg:'<i>a</i><sub>max</sub> = <i>A</i>\u03C9\u00B2: one more factor of \u03C9.' } ] }),
        num('Velocity at <i>t</i> = 0.500 s:', -0.4 * Math.sin(2.5), { unit:MS, traps:[ { v:-0.4 * Math.sin(2.5 * PI / 180), msg:DEG }, { v:0.4 * Math.sin(2.5), msg:'Keep the minus sign: <i>v</i> = \u2212<i>A</i>\u03C9 sin(\u03C9<i>t</i>).' } ] }),
        num('Acceleration at <i>t</i> = 0.500 s:', -2 * Math.cos(2.5), { unit:MS2, traps:[ { v:2 * Math.cos(2.5), msg:'<i>a</i> = \u2212<i>A</i>\u03C9\u00B2 cos(\u03C9<i>t</i>): cos(2.50) is negative, so <i>a</i> is positive.' } ] }),
        ch('Where is the glider when its speed is largest?', [['0','at x = 0, the equilibrium position'],['A','at x = \u00B1A, the turning points']], '0',
          { fb:{ A:'At the turning points the glider stops: <i>v</i> = 0. There the <b>acceleration</b> is largest.' } })
      ],
      hint:['Differentiate: d/d<i>t</i>[cos(\u03C9<i>t</i>)] = \u2212\u03C9 sin(\u03C9<i>t</i>).', 'The argument at 0.500 s is (5.00)(0.500) = 2.50 rad.'],
      wrap:'<p><i>v</i> = \u2212(0.400 m/s) sin(5.00<i>t</i>), <i>a</i> = \u2212(2.00 m/s\u00B2) cos(5.00<i>t</i>). At 0.500 s: <b><i>v</i> = \u22120.239 m/s</b> and <b><i>a</i> = +1.60 m/s\u00B2</b>. The glider is at <i>x</i> = \u22120.0641 m, moving left and being pushed back to the right: <i>a</i> = \u2212\u03C9\u00B2<i>x</i>.</p>' },
      stat(xva(0, 'Graphs of position, velocity and acceleration for x = A cos(omega t).'))),
    mk({ tab:'v \u2192 x', title:'From velocity back to position',
      given:'<p>The velocity of an oscillating object is</p>' + EQ('<i>v</i>(<i>t</i>) = \u2212(1.80 m/s) sin[(6.00 rad/s)<i>t</i> + 0.400]'),
      fields:[
        num('Angular frequency:', 6, { unit:RS }),
        num('Amplitude of the <b>position</b>:', 0.3, { unit:M, traps:[ { v:1.8, msg:'1.80 m/s is <i>v</i><sub>max</sub> = <i>A</i>\u03C9, not <i>A</i>.' }, { v:10.8, msg:'Divide by \u03C9: <i>A</i> = <i>v</i><sub>max</sub>/\u03C9.' } ] }),
        num('Position at <i>t</i> = 0, if <i>x</i> = <i>A</i> cos(\u03C9<i>t</i> + \u03C6):', 0.3 * Math.cos(0.4), { unit:M, traps:[ { v:0.3 * Math.cos(0.4 * PI / 180), msg:DEG } ] }),
        num('Maximum acceleration:', 10.8, { unit:MS2, traps:[ { v:0.3 * 6, msg:'<i>a</i><sub>max</sub> = <i>A</i>\u03C9\u00B2 = <i>v</i><sub>max</sub>\u03C9.' } ] }),
        ch('Its acceleration is <i>a</i>(<i>t</i>) =', [['a','\u2212(10.8 m/s\u00B2) cos[(6.00 rad/s)t + 0.400]'],['b','(10.8 m/s\u00B2) cos[(6.00 rad/s)t + 0.400]'],['c','\u2212(10.8 m/s\u00B2) sin[(6.00 rad/s)t + 0.400]'],['d','\u2212(0.300 m/s\u00B2) cos[(6.00 rad/s)t + 0.400]']], 'a',
          { fb:{ b:'d/d<i>t</i>[\u2212sin] = \u2212cos.', c:'Differentiating a sine gives a cosine.', d:'Multiply <i>v</i><sub>max</sub> by \u03C9: (1.80)(6.00) = 10.8 m/s\u00B2.' } })
      ],
      hint:['Compare with <i>v</i> = \u2212<i>A</i>\u03C9 sin(\u03C9<i>t</i> + \u03C6): <i>A</i>\u03C9 = 1.80 m/s.', 'Same \u03C9 and \u03C6 in <i>x</i>, <i>v</i> and <i>a</i>.'],
      wrap:'<p>\u03C9 = 6.00 rad/s and <i>A</i>\u03C9 = 1.80 m/s, so <b><i>A</i> = 0.300 m</b> and <i>x</i> = (0.300 m) cos(6.00<i>t</i> + 0.400). <i>x</i>(0) = <b>0.276 m</b>, <b><i>a</i><sub>max</sub> = 10.8 m/s\u00B2</b>.</p>' },
      stat(xva(0.4, 'Graphs of position, velocity and acceleration with phase 0.400 rad.'))),
    mk({ tab:'a \u2192 A', title:'From acceleration to amplitude',
      given:'<p>An accelerometer on a vibrating platform records</p>' + EQ('<i>a</i>(<i>t</i>) = \u2212(14.4 m/s\u00B2) cos[2\u03C0(1.50 Hz)<i>t</i>]'),
      fields:[
        num('Angular frequency:', 3 * PI, { unit:RS, traps:[ { v:1.5, msg:'1.50 Hz is <i>f</i>. \u03C9 = 2\u03C0<i>f</i>.' } ] }),
        num('Amplitude of the motion:', 14.4 / (9 * PI * PI), { unit:M, traps:[ { v:14.4 / 2.25, msg:'Use \u03C9, not <i>f</i>: <i>A</i> = <i>a</i><sub>max</sub>/\u03C9\u00B2.' }, { v:14.4 / (3 * PI), msg:'Divide by \u03C9 <b>squared</b>.' } ] }),
        num('Maximum speed:', 14.4 / (3 * PI), { unit:MS }),
        ch('At every instant, <i>a</i>/<i>x</i> equals\u2026', [['m','\u2212\u03C9\u00B2'],['p','+\u03C9\u00B2'],['w','\u2212\u03C9']], 'm',
          { fb:{ p:'Acceleration always points back toward equilibrium, opposite to <i>x</i>.', w:'Two derivatives: \u03C9 appears twice.' } })
      ],
      hint:'<i>a</i><sub>max</sub> = <i>A</i>\u03C9\u00B2 and <i>v</i><sub>max</sub> = <i>A</i>\u03C9.',
      wrap:'<p>\u03C9 = 3.00\u03C0 = 9.42 rad/s, <b><i>A</i> = 14.4/9.42\u00B2 = 0.162 m</b>, <b><i>v</i><sub>max</sub> = 1.53 m/s</b>. The defining property of SHM: <i>a</i> = \u2212\u03C9\u00B2<i>x</i>.</p>' },
      stat(xva(0, 'Graphs of position, velocity and acceleration; acceleration is the mirror image of position.'))),
    mk({ tab:'Balance wheel', title:'Angular velocity of a twisting wheel',
      given:'<p>The balance wheel of a mechanical watch twists back and forth:</p>' + EQ('\u03B8(<i>t</i>) = (1.50 rad) cos(4.00\u03C0<i>t</i>)'),
      fields:[
        num('Frequency of the oscillation:', 2, { unit:HZ, traps:[ { v:4 * PI, msg:'4.00\u03C0 rad/s is \u03C9. <i>f</i> = \u03C9/(2\u03C0).' } ] }),
        num('Maximum angular <b>speed</b> of the wheel, |d\u03B8/d<i>t</i>|<sub>max</sub>:', 6 * PI, { unit:RS, traps:[ { v:4 * PI, msg:'4.00\u03C0 rad/s is \u03C9, the angular <i>frequency</i>. The wheel\u2019s angular speed peaks at \u03B8<sub>max</sub>\u03C9.' } ] }),
        num('Maximum angular acceleration:', 1.5 * 16 * PI * PI, { unit:'rad/s<sup>2</sup>' }),
        num('Angular velocity d\u03B8/d<i>t</i> at <i>t</i> = 0.125 s:', -6 * PI, { unit:RS, traps:[ { v:6 * PI, msg:'d\u03B8/d<i>t</i> = \u2212\u03B8<sub>max</sub>\u03C9 sin(\u03C9<i>t</i>): keep the minus sign.' }, { v:-6 * PI * Math.sin(0.5 * PI * PI / 180), msg:DEG } ] })
      ],
      hint:['d\u03B8/d<i>t</i> = \u2212\u03B8<sub>max</sub>\u03C9 sin(\u03C9<i>t</i>).', 'At 0.125 s, \u03C9<i>t</i> = \u03C0/2.'],
      wrap:'<p><i>f</i> = <b>2.00 Hz</b>. The wheel turns fastest, <b>18.8 rad/s</b>, as it passes \u03B8 = 0, e.g. at 0.125 s (where d\u03B8/d<i>t</i> = <b>\u221218.8 rad/s</b>). Peak angular acceleration \u03B8<sub>max</sub>\u03C9\u00B2 = <b>237 rad/s\u00B2</b>. Note 18.8 rad/s \u2260 \u03C9 = 12.6 rad/s.</p>' },
      stat(W.wheel())),
    mk({ tab:'Spring', title:'Everything about one spring oscillator',
      given:'<p>A 0.250-kg block on a spring moves according to</p>' + EQ('<i>x</i>(<i>t</i>) = (5.00 cm) cos(3.60\u03C0<i>t</i>)') + '<p>with <i>t</i> in seconds.</p>',
      fields:[
        num('Angular frequency:', 3.6 * PI, { unit:RS, traps:[ { v:3.6, msg:'Include the \u03C0.' } ] }),
        num('Maximum speed:', 0.05 * 3.6 * PI, { unit:MS, traps:[ { v:5 * 3.6 * PI, msg:'Convert 5.00 cm to metres first.' }, { v:0.05 * 3.6, msg:'Include the \u03C0 in \u03C9.' } ] }),
        num('Maximum acceleration:', 0.05 * 12.96 * PI * PI, { unit:MS2 }),
        num('Spring constant (\u03C9 = \u221A(<i>k</i>/<i>m</i>)):', 0.25 * 12.96 * PI * PI, { unit:'N/m', traps:[ { v:0.25 * 3.6 * PI, msg:'<i>k</i> = <i>m</i>\u03C9\u00B2: square \u03C9.' } ] }),
        num('Velocity at <i>t</i> = 1.00 s:', -0.05 * 3.6 * PI * Math.sin(3.6 * PI), { unit:MS, traps:[ { v:-0.05 * 3.6 * PI * Math.sin(3.6 * PI * PI / 180), msg:DEG }, { v:0.05 * 3.6 * PI * Math.sin(3.6 * PI), msg:'Watch the signs: \u2212<i>A</i>\u03C9 sin(3.60\u03C0), and sin(3.60\u03C0) is negative.' } ] })
      ],
      hint:['\u03C9 = 3.60\u03C0 rad/s; <i>A</i> = 0.0500 m.', '<i>v</i>(<i>t</i>) = \u2212<i>A</i>\u03C9 sin(\u03C9<i>t</i>).'],
      wrap:'<p>\u03C9 = <b>11.3 rad/s</b>, <i>v</i><sub>max</sub> = <b>0.565 m/s</b>, <i>a</i><sub>max</sub> = <b>6.40 m/s\u00B2</b>, <i>k</i> = <i>m</i>\u03C9\u00B2 = <b>32.0 N/m</b>, and at 1.00 s, <b><i>v</i> = +0.538 m/s</b>.</p>' },
      both(W.springMass(), xva(0, 'Graphs of position, velocity and acceleration for a cosine motion.')))
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'The wave equation',
    subtitle:'A travelling wave oscillates in time at every point and repeats in space at every instant. Its equation has one number for each: k for space, \u03C9 for time.',
    instr:INSTR, ruleTitle:'Travelling-wave equation', rule:WAVE_RULE,
    doneMsg:'',
    items:[
    mk({ tab:'kx \u2212 \u03C9t', title:'Reading k and \u03C9',
      given:'<p>A wave on a rope is described by</p>' + EQ('<i>y</i>(<i>x</i>, <i>t</i>) = (0.0300 m) sin[(4.00 rad/m)<i>x</i> \u2212 (20.0 rad/s)<i>t</i>]'),
      fields:[
        num('Wave number <i>k</i>:', 4, { unit:'rad/m' }),
        num('Wavelength:', PI / 2, { unit:M, traps:[ { v:4, msg:'<i>k</i> is not \u03BB: \u03BB = 2\u03C0/<i>k</i>.' }, { v:0.25, msg:'\u03BB = 2\u03C0/<i>k</i>, not 1/<i>k</i>.' } ] }),
        num('Frequency:', 20 / (2 * PI), { unit:HZ, traps:[ { v:20, msg:'20.0 rad/s is \u03C9. <i>f</i> = \u03C9/(2\u03C0).' } ] }),
        num('Period:', 2 * PI / 20, { unit:S }),
        num('Wave speed:', 5, { unit:MS, traps:[ { v:80, msg:'<i>v</i> = \u03C9/<i>k</i>: divide.' }, { v:0.2, msg:'Upside down: <i>v</i> = \u03C9/<i>k</i>.' } ] }),
        ch('The wave travels toward\u2026', [['p','+x'],['m','\u2212x']], 'p',
          { fb:{ m:'<i>kx</i> and \u03C9<i>t</i> have opposite signs: the wave moves toward +<i>x</i>.' } })
      ],
      hint:['Match with <i>A</i> sin(<i>kx</i> \u2212 \u03C9<i>t</i>).', '\u03BB = 2\u03C0/<i>k</i>, <i>f</i> = \u03C9/(2\u03C0), <i>v</i> = \u03C9/<i>k</i>.'],
      wrap:'<p><b>\u03BB = 2\u03C0/4.00 = 1.57 m</b>, <b><i>f</i> = 3.18 Hz</b>, <i>T</i> = 0.314 s, <b><i>v</i> = 20.0/4.00 = 5.00 m/s</b> toward +<i>x</i>. Check: \u03BB<i>f</i> = (1.571)(3.183) = 5.00 m/s.</p>' },
      stat('<p class="utfigcap"><b>Snapshot at <i>t</i> = 0</b>.</p>' + W.snap({ lam:PI / 2, A:0.03, dir:1, x1:3.6, aria:'Snapshot of the rope at t equal to zero: a sine wave of amplitude A and wavelength lambda, moving to the right.' }))),
    mk({ tab:'x/\u03BB, t/T', title:'Wavelength and period form',
      given:'<p>A wave is written as</p>' + EQ('<i>y</i>(<i>x</i>, <i>t</i>) = (2.50 cm) sin[2\u03C0(' + fr('<i>x</i>', '0.800 m') + ' + ' + fr('<i>t</i>', '0.0500 s') + ')]'),
      fields:[
        num('Wavelength:', 0.8, { unit:M }),
        num('Period:', 0.05, { unit:S }),
        num('Frequency:', 20, { unit:HZ }),
        num('Wave number <i>k</i>:', 2 * PI / 0.8, { unit:'rad/m', traps:[ { v:0.8, msg:'Expand the bracket: <i>k</i> = 2\u03C0/(0.800 m).' } ] }),
        num('Wave speed:', 16, { unit:MS, traps:[ { v:0.04, msg:'<i>v</i> = \u03BB/<i>T</i> = \u03BB<i>f</i>.' }, { v:0.0625, msg:'<i>v</i> = \u03BB/<i>T</i>, not <i>T</i>/\u03BB.' } ] }),
        ch('The wave travels toward\u2026', [['m','\u2212x'],['p','+x']], 'm',
          { fb:{ p:'The <i>x</i> and <i>t</i> terms have the <b>same</b> sign: the wave moves toward \u2212<i>x</i>.' } })
      ],
      hint:'Expand: 2\u03C0<i>x</i>/\u03BB + 2\u03C0<i>t</i>/<i>T</i>, so <i>k</i> = 2\u03C0/\u03BB and \u03C9 = 2\u03C0/<i>T</i>.',
      wrap:'<p>\u03BB = 0.800 m, <i>T</i> = 0.0500 s, <i>f</i> = 20.0 Hz, <b><i>k</i> = 7.85 rad/m</b>, \u03C9 = 126 rad/s, <b><i>v</i> = 16.0 m/s</b> toward <b>\u2212<i>x</i></b> (same signs).</p>' },
      stat('<p class="utfigcap"><b>Snapshot at <i>t</i> = 0</b>.</p>' + W.snap({ lam:0.8, A:2.5, dir:-1, x1:1.85, aria:'Snapshot at t equal to zero: a sine wave of amplitude A and wavelength lambda, moving to the left.' }))),
    mk({ tab:'x \u2212 vt', title:'Speed inside the bracket',
      given:'<p>A wave is written as</p>' + EQ('<i>y</i>(<i>x</i>, <i>t</i>) = (0.240 m) sin[' + fr('2\u03C0', '2.60 m') + '(<i>x</i> \u2212 (13.0 m/s)<i>t</i>)]'),
      fields:[
        num('Amplitude:', 0.24, { unit:M }),
        num('Wavelength:', 2.6, { unit:M }),
        num('Wave speed:', 13, { unit:MS }),
        num('Frequency:', 5, { unit:HZ, traps:[ { v:33.8, msg:'<i>f</i> = <i>v</i>/\u03BB: divide.' } ] }),
        num('Period:', 0.2, { unit:S }),
        num('Angular frequency \u03C9:', 10 * PI, { unit:RS, traps:[ { v:13, msg:'13.0 m/s is a speed. Expand: \u03C9 = (2\u03C0/\u03BB)<i>v</i> = <i>kv</i>.' } ] })
      ],
      hint:'Expand: (2\u03C0/\u03BB)<i>x</i> \u2212 (2\u03C0/\u03BB)<i>v t</i>, so <i>k</i> = 2\u03C0/\u03BB and \u03C9 = <i>kv</i>.',
      wrap:'<p>Read directly: <i>A</i> = 0.240 m, \u03BB = 2.60 m, <i>v</i> = 13.0 m/s (toward +<i>x</i>). Then <b><i>f</i> = 5.00 Hz</b>, <i>T</i> = 0.200 s, <i>k</i> = 2.42 rad/m, <b>\u03C9 = 31.4 rad/s</b>.</p>' },
      stat('<p class="utfigcap"><b>Snapshot at <i>t</i> = 0</b>.</p>' + W.snap({ lam:2.6, A:0.24, dir:1, x1:6, aria:'Snapshot at t equal to zero: a sine wave moving to the right.' }))),
    mk({ tab:'Snapshot', title:'From a picture to an equation',
      given:'<p>The snapshot shows a wave on a string at <i>t</i> = 0. Neighbouring crests are 1.20 m apart and each crest is 4.00 cm above the rest position. The wave moves toward <b>\u2212<i>x</i></b> with frequency 2.50 Hz.</p>',
      fields:[
        num('Wave number:', 2 * PI / 1.2, { unit:'rad/m' }),
        num('Angular frequency:', 5 * PI, { unit:RS }),
        num('Wave speed:', 3, { unit:MS }),
        ch('Which equation describes the wave? (<i>x</i> in m, <i>t</i> in s)', [['a','y = (4.00 cm) sin(5.24x + 15.7t)'],['b','y = (4.00 cm) sin(5.24x \u2212 15.7t)'],['c','y = (4.00 cm) sin(1.20x + 2.50t)'],['d','y = (8.00 cm) sin(5.24x + 15.7t)']], 'a',
          { fb:{ b:'Opposite signs mean motion toward +<i>x</i>. This wave goes toward \u2212<i>x</i>.', c:'The numbers in front of <i>x</i> and <i>t</i> are <i>k</i> and \u03C9, not \u03BB and <i>f</i>.', d:'The amplitude is measured from the rest position to a crest: 4.00 cm.' } })
      ],
      hint:'<i>k</i> = 2\u03C0/\u03BB, \u03C9 = 2\u03C0<i>f</i>, and \u2212<i>x</i> means the same sign on both terms.',
      wrap:'<p><i>k</i> = <b>5.24 rad/m</b>, \u03C9 = <b>15.7 rad/s</b>, <i>v</i> = <b>3.00 m/s</b>: <i>y</i> = (4.00 cm) sin(5.24<i>x</i> + 15.7<i>t</i>).</p>' },
      stat('<p class="utfigcap"><b>Snapshot at <i>t</i> = 0</b>.</p>' + W.snap({ lam:1.2, A:4, dir:-1, x1:2.7, lamLab:'1.20 m', aLab:'4.00 cm', aria:'Snapshot of a string at t equal to zero: crests 1.20 m apart, 4.00 cm high, the wave moving to the left.' }))),
    mk({ tab:'Build it', title:'Writing a wave equation',
      given:'<p>A wave on a string has amplitude 1.50 cm and wavelength 0.500 m, and travels toward <b>+<i>x</i></b> at 200 m/s. At <i>x</i> = 0, <i>t</i> = 0 the string is at rest position.</p>',
      fields:[
        num('Frequency:', 400, { unit:HZ, traps:[ { v:100, msg:'<i>f</i> = <i>v</i>/\u03BB: divide by 0.500, which doubles it.' } ] }),
        num('Period:', 0.0025, { unit:S }),
        num('Angular frequency:', 800 * PI, { unit:RS }),
        num('Wave number:', 4 * PI, { unit:'rad/m' }),
        ch('The equation is\u2026', [['a','y = (1.50 cm) sin(12.6x \u2212 2510t)'],['b','y = (1.50 cm) sin(12.6x + 2510t)'],['c','y = (1.50 cm) sin(0.500x \u2212 400t)'],['d','y = (1.50 cm) sin(2510x \u2212 12.6t)']], 'a',
          { fb:{ b:'Same signs would send it toward \u2212<i>x</i>.', c:'Use <i>k</i> and \u03C9, not \u03BB and <i>f</i>.', d:'<i>k</i> goes with <i>x</i> and \u03C9 with <i>t</i>.' } })
      ],
      hint:'<i>f</i> = <i>v</i>/\u03BB, \u03C9 = 2\u03C0<i>f</i>, <i>k</i> = 2\u03C0/\u03BB.',
      wrap:'<p><b><i>f</i> = 400 Hz</b>, <i>T</i> = 2.50 ms, \u03C9 = <b>2510 rad/s</b>, <i>k</i> = <b>12.6 rad/m</b>: <i>y</i> = (1.50 cm) sin(12.6<i>x</i> \u2212 2510<i>t</i>). Check: \u03C9/<i>k</i> = 200 m/s.</p>' },
      stat('<p class="utfigcap"><b>Snapshot at <i>t</i> = 0</b>.</p>' + W.snap({ lam:0.5, A:1.5, dir:1, x1:1.15, aria:'Snapshot at t equal to zero: a sine wave starting at zero at x equal zero, moving to the right.' })))
    ] }
  ]
};
U.start(thisq, TUT);
})();
