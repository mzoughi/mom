/* =====================================================================
   UNCERTAINTY TUTORIAL 2 — PROPAGATING UNCERTAINTY: THE RULES
   (unc-tut-t2.js)  Load after unc-tut-core.js.
   Stage 1: sums, differences and averages
   Stage 2: products, quotients and constants
   Stage 3: powers and roots
   Stage 4: the max–min method
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore; if (!U) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function rnd(prompt, ans, o){ o = o || {}; o.type = 'round'; o.prompt = prompt; o.ans = ans; return o; }
function rep(Z, unit, rawZ, rawDZ, dz, z, o){
  o = o || {};
  return [
    rnd('Report: round the uncertainty, \u0394' + Z + ' =', dz, { role:'unc', raw:rawDZ, unit:unit, alt:o.altDZ, place:o.place, traps:o.trapsDZ }),
    rnd('Report: round the value to the same decimal place, ' + Z + ' =', z, { role:'val', raw:rawZ, unit:unit, alt:o.altZ, place:o.place, traps:o.trapsZ })
  ];
}
var D = '\u0394', SQ = '<sup>2</sup>';
var QUAD = 'Independent uncertainties add <b>in quadrature</b> (square, add, square root), not directly: they partly cancel.';
var INSTR = 'Work through the steps in order. Keep three or four digits in the unrounded steps; round only in the last two boxes.';

var SUM_RULE =
  '<p><i>Z</i> = <i>A</i> + <i>B</i> + <i>C</i> or <i>Z</i> = <i>A</i> \u2212 <i>B</i> \u2212 <i>C</i>:</p>'
  + EQ(D + '<i>Z</i> = ' + sq(D + '<i>A</i>' + SQ + ' + ' + D + '<i>B</i>' + SQ + ' + ' + D + '<i>C</i>' + SQ))
  + '<p>The uncertainties <b>always add</b> (in quadrature), even when the values subtract.</p>'
  + '<p>A term with a constant factor: <i>Z</i> = <i>nA</i> \u21D2 ' + D + '<i>Z</i> = |<i>n</i>|' + D + '<i>A</i>.</p>'
  + '<p>Average of <i>n</i> readings, each with uncertainty ' + D + '<i>A</i>:</p>'
  + EQ(D + '<i>\u0100</i> = ' + fr(D + '<i>A</i>', sq('<i>n</i>')));

var PROD_RULE =
  '<p><i>Z</i> = <i>A</i>\u00B7<i>B</i>\u00B7<i>C</i> or <i>Z</i> = ' + fr('<i>A</i>\u00B7<i>B</i>', '<i>C</i>') + ': combine <b>relative</b> uncertainties,</p>'
  + EQ(fr(D + '<i>Z</i>', '<i>Z</i>') + ' = ' + sq('(' + fr(D + '<i>A</i>', '<i>A</i>') + ')' + SQ + ' + (' + fr(D + '<i>B</i>', '<i>B</i>') + ')' + SQ + ' + (' + fr(D + '<i>C</i>', '<i>C</i>') + ')' + SQ))
  + '<p>then ' + D + '<i>Z</i> = <i>Z</i> \u00D7 (' + D + '<i>Z</i>/<i>Z</i>).</p>'
  + '<p>Multiplication by an exact constant: <i>Z</i> = <i>nA</i> \u21D2 ' + D + '<i>Z</i> = |<i>n</i>|' + D + '<i>A</i> (the relative uncertainty does not change).</p>';

var POW_RULE =
  '<p><i>Z</i> = <i>A</i><sup><i>n</i></sup>: the power <b>multiplies</b> the relative uncertainty,</p>'
  + EQ(fr(D + '<i>Z</i>', '<i>Z</i>') + ' = |<i>n</i>| ' + fr(D + '<i>A</i>', '<i>A</i>') + '\u2003\u21D2\u2003' + D + '<i>Z</i> = |<i>n A</i><sup><i>n</i>\u22121</sup>' + D + '<i>A</i>|')
  + '<p>Square root (<i>n</i> = \u00BD): ' + fr(D + '<i>Z</i>', '<i>Z</i>') + ' = \u00BD' + fr(D + '<i>A</i>', '<i>A</i>') + '. Inverse (<i>n</i> = \u22121): ' + fr(D + '<i>Z</i>', '<i>Z</i>') + ' = ' + fr(D + '<i>A</i>', '<i>A</i>') + '.</p>'
  + '<p>General: <i>Z</i> = <i>A</i><sup><i>n</i></sup><i>B</i><sup><i>m</i></sup><i>C</i><sup>\u2212<i>l</i></sup></p>'
  + EQ(fr(D + '<i>Z</i>', '<i>Z</i>') + ' = ' + sq('(<i>n</i>' + fr(D + '<i>A</i>', '<i>A</i>') + ')' + SQ + ' + (<i>m</i>' + fr(D + '<i>B</i>', '<i>B</i>') + ')' + SQ + ' + (<i>l</i>' + fr(D + '<i>C</i>', '<i>C</i>') + ')' + SQ))
  + '<p>Exact constants (2, \u03C0, \u00BD) do not add any uncertainty.</p>';

var MM_RULE =
  '<p>Compute the largest and smallest values <i>Z</i> can take when each input is moved to the edge of its range (<i>A</i><sub>max</sub> = <i>A</i> + ' + D + '<i>A</i>, <i>A</i><sub>min</sub> = <i>A</i> \u2212 ' + D + '<i>A</i>):</p>'
  + EQ(D + '<i>Z</i> = ' + fr('<i>Z</i><sub>max</sub> \u2212 <i>Z</i><sub>min</sub>', '2'))
  + '<p>Choose each edge so that it pushes <i>Z</i> the right way. For example:</p><ul>'
  + '<li><i>Z</i> = <i>A</i> + <i>B</i>: <i>Z</i><sub>max</sub> = <i>A</i><sub>max</sub> + <i>B</i><sub>max</sub></li>'
  + '<li><i>Z</i> = <i>A</i> \u2212 <i>B</i>: <i>Z</i><sub>max</sub> = <i>A</i><sub>max</sub> \u2212 <i>B</i><sub>min</sub></li>'
  + '<li><i>Z</i> = ' + fr('<i>A</i>\u00B7<i>B</i>', '<i>C</i>') + ': <i>Z</i><sub>max</sub> = ' + fr('<i>A</i><sub>max</sub><i>B</i><sub>max</sub>', '<i>C</i><sub>min</sub>') + ', <i>Z</i><sub>min</sub> = ' + fr('<i>A</i><sub>min</sub><i>B</i><sub>min</sub>', '<i>C</i><sub>max</sub>') + '</li></ul>'
  + '<p>This is a worst case, so it usually gives a larger uncertainty than adding in quadrature.</p>';

var TUT = {
  id:'t2', title:'Uncertainty Tutorial 2: Propagating uncertainty',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Sums, differences and averages',
    subtitle:'When measured quantities are added or subtracted, their absolute uncertainties combine. Averaging many readings shrinks the uncertainty.',
    instr:INSTR, ruleTitle:'Sums & differences', rule:SUM_RULE,
    doneMsg:'Sums and differences: absolute uncertainties add in quadrature. Next: products and quotients, where relative uncertainties do.',
    items:[
    { tab:'Perimeter', title:'Perimeter of a rectangle',
      given:'<p class="utm"><i>P</i> = 2<i>L</i> + 2<i>W</i></p><p class="utm"><i>L</i> = (4.0 \u00B1 0.2) m,\u2003<i>W</i> = (5.0 \u00B1 0.2) m</p>',
      fields:[
        num('<i>P</i>, unrounded:', 18.0, { unit:'m', tol:1e-3 }),
        num('\u0394<i>P</i>, unrounded:', Math.sqrt(0.32), { unit:'m', traps:[
          { v:0.8, msg:'You added the uncertainties directly. ' + QUAD },
          { v:Math.sqrt(0.08), msg:'Remember the factor 2: the uncertainty in 2<i>L</i> is 2\u0394<i>L</i> = 0.4 m.' } ],
          help:'\u0394<i>P</i> = \u221A[(2\u0394<i>L</i>)\u00B2 + (2\u0394<i>W</i>)\u00B2].' })
      ].concat(rep('<i>P</i>', 'm', 18.0, Math.sqrt(0.32), '0.6', '18.0', { trapsZ:[ { s:'18', msg:'The uncertainty is in the tenths place, so the value keeps one decimal place: 18.0.' } ] })),
      hint:['Each term 2<i>L</i> has uncertainty 2\u0394<i>L</i>.', 'Then combine the two term uncertainties in quadrature.'],
      wrap:'<p>' + D + '<i>P</i> = \u221A[(2\u00B70.2)\u00B2 + (2\u00B70.2)\u00B2] = \u221A0.32 = 0.57 m \u2192 0.6 m, so <b><i>P</i> = (18.0 \u00B1 0.6) m</b>. Adding directly would give 0.8 m, an overestimate.</p>' },
    { tab:'Difference', title:'A distance from two positions',
      given:'<p>A cart moves from <span class="utm"><i>x</i><sub>1</sub> = (12.4 \u00B1 0.3) cm</span> to <span class="utm"><i>x</i><sub>2</sub> = (47.9 \u00B1 0.4) cm</span>.</p><p class="utm"><i>d</i> = <i>x</i><sub>2</sub> \u2212 <i>x</i><sub>1</sub></p>',
      fields:[
        num('<i>d</i>, unrounded:', 35.5, { unit:'cm', tol:1e-3 }),
        num('\u0394<i>d</i>, unrounded:', 0.5, { unit:'cm', traps:[
          { v:0.1, msg:'Uncertainties never subtract. Each position adds its own uncertainty to the result: \u0394<i>d</i> = \u221A(\u0394<i>x</i><sub>2</sub>\u00B2 + \u0394<i>x</i><sub>1</sub>\u00B2).' },
          { v:0.7, msg:'You added the uncertainties directly. ' + QUAD } ] })
      ].concat(rep('<i>d</i>', 'cm', 35.5, 0.5, '0.5', '35.5')),
      hint:'Same rule as for a sum: square, add, square root.',
      wrap:'<p>' + D + '<i>d</i> = \u221A(0.4\u00B2 + 0.3\u00B2) = 0.5 cm, so <b><i>d</i> = (35.5 \u00B1 0.5) cm</b>. A difference of two uncertain positions is <i>more</i> uncertain than either one.</p>' },
    { tab:'Three masses', title:'Total mass of three objects',
      given:'<p class="utm"><i>m</i> = <i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + <i>m</i><sub>3</sub></p><p class="utm"><i>m</i><sub>1</sub> = (125.3 \u00B1 0.2) g<br><i>m</i><sub>2</sub> = (48.72 \u00B1 0.05) g<br><i>m</i><sub>3</sub> = (210.0 \u00B1 0.3) g</p>',
      fields:[
        num('<i>m</i>, unrounded:', 384.02, { unit:'g', tol:1e-4 }),
        num('\u0394<i>m</i>, unrounded:', Math.sqrt(0.04 + 0.0025 + 0.09), { unit:'g', traps:[ { v:0.55, msg:'You added the uncertainties directly. ' + QUAD } ] })
      ].concat(rep('<i>m</i>', 'g', 384.02, Math.sqrt(0.1325), '0.4', '384.0')),
      hint:'The small uncertainty of <i>m</i><sub>2</sub> barely matters: its square (0.0025) is tiny compared with the others.',
      wrap:'<p>' + D + '<i>m</i> = \u221A(0.2\u00B2 + 0.05\u00B2 + 0.3\u00B2) = 0.36 g \u2192 0.4 g, so <b><i>m</i> = (384.0 \u00B1 0.4) g</b>. The largest uncertainty dominates. Improving the most precise measurement would not help.</p>' },
    { tab:'Average', title:'The average of repeated readings',
      given:'<p>A length is measured <span class="utm"><i>n</i> = 16</span> times. Each reading has uncertainty <span class="utm">\u0394<i>L</i><sub>i</sub> = 0.05 cm</span>, and the 16 readings add up to <span class="utm">155.00 cm</span>.</p>',
      fields:[
        num('The average <i>L\u0304</i>, unrounded:', 155 / 16, { unit:'cm', tol:1e-4 }),
        num('\u0394<i>L\u0304</i>, unrounded:', 0.05 / 4, { unit:'cm', traps:[
          { v:0.05, msg:'That is the uncertainty of a single reading. Averaging <i>n</i> readings divides it by \u221A<i>n</i>.' },
          { v:0.05 / 16, msg:'Divide by \u221A<i>n</i>, not by <i>n</i>.' } ] })
      ].concat(rep('<i>L\u0304</i>', 'cm', 155 / 16, 0.0125, '0.013', '9.688', { altDZ:['0.012'],
        trapsDZ:[ { s:'0.01', msg:'The leading digit is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'\u0394<i>L\u0304</i> = \u0394<i>L</i><sub>i</sub>/\u221A<i>n</i>, and \u221A16 = 4.',
      wrap:'<p>' + D + '<i>L\u0304</i> = 0.05/\u221A16 = 0.0125 cm \u2192 0.013 cm, so <b><i>L\u0304</i> = (9.688 \u00B1 0.013) cm</b>. Sixteen readings make the average four times more precise than one reading.</p>' }
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Products, quotients and constants',
    subtitle:'When quantities are multiplied or divided, their relative (fractional) uncertainties combine.',
    instr:INSTR, ruleTitle:'Products, divisions & \u201C\u00D7 constant\u201D', rule:PROD_RULE,
    doneMsg:'Products and quotients: relative uncertainties add in quadrature. Next: powers and roots.',
    items:[
    { tab:'Area', title:'Area of a rectangle',
      given:'<p class="utm"><i>A</i> = <i>L</i>\u00B7<i>W</i> = 20.0 m<sup>2</sup></p><p class="utm"><i>L</i> = (4.0 \u00B1 0.4) m,\u2003<i>W</i> = (5.0 \u00B1 0.4) m</p>',
      fields:[
        num('Relative uncertainty \u0394<i>L</i>/<i>L</i>:', 0.1, { tol:1e-3 }),
        num('Relative uncertainty \u0394<i>W</i>/<i>W</i>:', 0.08, { tol:1e-3 }),
        num('\u0394<i>A</i>/<i>A</i>, unrounded:', Math.sqrt(0.0164), { traps:[
          { v:0.18, msg:'You added the relative uncertainties directly. ' + QUAD },
          { v:0.0164, msg:'That is the sum of the squares. Take its square root.' } ] }),
        num('\u0394<i>A</i>, unrounded:', 20 * Math.sqrt(0.0164), { unit:'m<sup>2</sup>', traps:[
          { v:Math.sqrt(0.32), msg:'You combined the <i>absolute</i> uncertainties (m and m cannot give m<sup>2</sup>). For a product, combine the <i>relative</i> ones, then multiply by <i>A</i>.' } ] })
      ].concat(rep('<i>A</i>', 'm<sup>2</sup>', 20, 20 * Math.sqrt(0.0164), '3', '20')),
      hint:['Divide each uncertainty by its own value.', 'Combine the two relative uncertainties in quadrature, then multiply by <i>A</i> = 20.0 m\u00B2.'],
      wrap:'<p>' + D + '<i>A</i>/<i>A</i> = \u221A(0.10\u00B2 + 0.08\u00B2) = 0.128, ' + D + '<i>A</i> = 2.56 m\u00B2 \u2192 3 m\u00B2, so <b><i>A</i> = (20 \u00B1 3) m\u00B2</b>.</p>' },
    { tab:'Density', title:'Density from mass and volume',
      given:'<p class="utm">\u03C1 = <i>m</i>/<i>V</i></p><p class="utm"><i>m</i> = (11.2 \u00B1 0.2) g,\u2003<i>V</i> = (8.0 \u00B1 0.4) cm<sup>3</sup></p>',
      fields:[
        num('\u03C1, unrounded:', 1.4, { unit:'g/cm<sup>3</sup>', tol:1e-3 }),
        num('\u0394\u03C1/\u03C1, unrounded:', Math.sqrt(Math.pow(0.2/11.2, 2) + Math.pow(0.4/8, 2)), { traps:[
          { v:0.2/11.2 + 0.05, msg:'You added the relative uncertainties directly. ' + QUAD },
          { v:Math.pow(0.2/11.2, 2) + Math.pow(0.4/8, 2), msg:'That is the sum of the squares. Take its square root.' },
          { v:Math.sqrt(0.02819), msg:'Check the sum of squares: (0.2/11.2)\u00B2 + (0.4/8.0)\u00B2 = 0.000319 + 0.0025 = 0.00282.' } ] }),
        num('\u0394\u03C1, unrounded:', 1.4 * Math.sqrt(Math.pow(0.2/11.2, 2) + 0.0025), { unit:'g/cm<sup>3</sup>' })
      ].concat(rep('\u03C1', 'g/cm<sup>3</sup>', 1.4, 0.0743299, '0.07', '1.40')),
      hint:'Dividing works exactly like multiplying: the relative uncertainties combine in quadrature.',
      wrap:'<p>' + D + '\u03C1/\u03C1 = \u221A[(0.2/11.2)\u00B2 + (0.4/8.0)\u00B2] = \u221A0.00282 = 0.053, ' + D + '\u03C1 = 0.074 \u2192 0.07 g/cm\u00B3, so <b>\u03C1 = (1.40 \u00B1 0.07) g/cm\u00B3</b>. The trailing zero in 1.40 is needed: the uncertainty is in the hundredths place.</p>' },
    { tab:'\u00D7 constant', title:'Circumference: multiplying by a constant',
      given:'<p class="utm"><i>C</i> = 2\u03C0<i>r</i></p><p class="utm"><i>r</i> = (5.0 \u00B1 0.5) m</p>',
      fields:[
        num('<i>C</i>, unrounded:', 10 * Math.PI, { unit:'m', tol:1e-3 }),
        num('\u0394<i>C</i>, unrounded:', Math.PI, { unit:'m', traps:[
          { v:0.5, msg:'The constant 2\u03C0 multiplies the uncertainty too: \u0394<i>C</i> = 2\u03C0\u0394<i>r</i>.' },
          { v:1.0, msg:'\u03C0 multiplies the uncertainty too: \u0394<i>C</i> = 2\u03C0\u0394<i>r</i>.' } ] })
      ].concat(rep('<i>C</i>', 'm', 10 * Math.PI, Math.PI, '3', '31')),
      hint:'An exact constant has no uncertainty of its own, but it scales the uncertainty of what it multiplies.',
      wrap:'<p>' + D + '<i>C</i> = 2\u03C0(0.5 m) = 3.1 m \u2192 3 m, so <b><i>C</i> = (31 \u00B1 3) m</b>. The relative uncertainty is still 10%, the same as for <i>r</i>.</p>' },
    { tab:'Speed', title:'Average speed from distance and time',
      given:'<p class="utm"><i>v</i> = <i>d</i>/<i>t</i></p><p class="utm"><i>d</i> = (1.50 \u00B1 0.02) m,\u2003<i>t</i> = (0.62 \u00B1 0.03) s</p>',
      fields:[
        num('<i>v</i>, unrounded:', 1.5 / 0.62, { unit:'m/s', tol:2e-3 }),
        num('\u0394<i>v</i>/<i>v</i>, unrounded:', Math.sqrt(Math.pow(0.02/1.5, 2) + Math.pow(0.03/0.62, 2)), { traps:[
          { v:0.02/1.5 + 0.03/0.62, msg:'You added the relative uncertainties directly. ' + QUAD } ] }),
        num('\u0394<i>v</i>, unrounded:', (1.5 / 0.62) * 0.0501905, { unit:'m/s' })
      ].concat(rep('<i>v</i>', 'm/s', 1.5 / 0.62, 0.121428, '0.12', '2.42', {
        trapsDZ:[ { s:'0.1', msg:'The leading digit is a 1, so keep <b>two</b> significant figures: 0.12.' } ] })),
      hint:'The timing uncertainty (about 5%) is much larger than the distance uncertainty (about 1.3%). Which one will dominate?',
      wrap:'<p>' + D + '<i>v</i>/<i>v</i> = \u221A(0.0133\u00B2 + 0.0484\u00B2) = 0.050, ' + D + '<i>v</i> = 0.121 \u2192 0.12 m/s, so <b><i>v</i> = (2.42 \u00B1 0.12) m/s</b>. To improve this result, time more carefully. A better ruler would barely help.</p>' }
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'Powers and roots',
    subtitle:'A power multiplies the relative uncertainty. Squaring doubles it, and a square root halves it.',
    instr:INSTR, ruleTitle:'Powers and root powers', rule:POW_RULE,
    doneMsg:'Powers multiply relative uncertainties. Last stage: a different approach, the max\u2013min method.',
    items:[
    { tab:'Square', title:'Area of a square',
      given:'<p class="utm"><i>A</i> = <i>s</i><sup>2</sup></p><p class="utm"><i>s</i> = (5.0 \u00B1 0.5) m</p>',
      fields:[
        num('<i>A</i>, unrounded:', 25, { unit:'m<sup>2</sup>', tol:1e-3 }),
        num('\u0394<i>A</i>/<i>A</i>, unrounded:', 0.2, { traps:[
          { v:0.1, msg:'That is \u0394<i>s</i>/<i>s</i>. Squaring <b>doubles</b> the relative uncertainty: multiply by <i>n</i> = 2.' },
          { v:Math.sqrt(0.2), msg:'The power multiplies the relative uncertainty; it does not go under a square root: \u0394<i>A</i>/<i>A</i> = 2(\u0394<i>s</i>/<i>s</i>).' },
          { v:Math.sqrt(0.02), msg:'You treated <i>s</i>\u00B7<i>s</i> as two independent measurements. It is the same measurement twice, so the errors do not partly cancel: use <i>n</i>(\u0394<i>s</i>/<i>s</i>).' } ] }),
        num('\u0394<i>A</i>, unrounded:', 5, { unit:'m<sup>2</sup>' })
      ].concat(rep('<i>A</i>', 'm<sup>2</sup>', 25, 5, '5', '25')),
      hint:'For <i>A</i> = <i>s</i><sup>2</sup>, <i>n</i> = 2: the relative uncertainty of <i>A</i> is twice that of <i>s</i>.',
      wrap:'<p>' + D + '<i>A</i>/<i>A</i> = 2 \u00D7 0.5/5.0 = 0.2, ' + D + '<i>A</i> = 5 m\u00B2, so <b><i>A</i> = (25 \u00B1 5) m\u00B2</b>. A 10% uncertainty in a side becomes a 20% uncertainty in the area.</p>' },
    { tab:'\u03C0r\u00B2', title:'Area of a circle',
      given:'<p class="utm"><i>A</i> = \u03C0<i>r</i><sup>2</sup></p><p class="utm"><i>r</i> = (5.0 \u00B1 0.5) m</p>',
      fields:[
        num('<i>A</i>, unrounded:', 25 * Math.PI, { unit:'m<sup>2</sup>', tol:1e-3 }),
        num('\u0394<i>A</i>, unrounded:', 5 * Math.PI, { unit:'m<sup>2</sup>', traps:[
          { v:2.5 * Math.PI, msg:'Squaring doubles the relative uncertainty: \u0394(<i>r</i>\u00B2) = 2<i>r</i>\u0394<i>r</i>.' },
          { v:2 * 5 * 0.5, msg:'Do not forget the factor \u03C0: \u0394<i>A</i> = \u03C0 \u00B7 2<i>r</i>\u0394<i>r</i>.' } ],
          help:'\u0394<i>A</i> = \u03C0 \u00B7 2<i>r</i>\u0394<i>r</i>, or equivalently <i>A</i> \u00D7 2(\u0394<i>r</i>/<i>r</i>).' })
      ].concat(rep('<i>A</i>', 'm<sup>2</sup>', 25 * Math.PI, 5 * Math.PI, '16', '79', {
        trapsDZ:[ { s:'20', msg:'The leading digit of 15.7 is a 1, so keep <b>two</b> significant figures: 16.' } ] })),
      hint:'Either use ' + D + '<i>A</i> = |<i>n A</i><sup><i>n</i>\u22121</sup>' + D + '<i>r</i>| with the constant \u03C0, or the relative form: ' + D + '<i>A</i>/<i>A</i> = 2' + D + '<i>r</i>/<i>r</i>.',
      wrap:'<p>' + D + '<i>A</i> = \u03C0 \u00B7 2(5.0)(0.5) = 15.7 m\u00B2 \u2192 16 m\u00B2 (leading 1, two figures), so <b><i>A</i> = (79 \u00B1 16) m\u00B2</b>.</p>' },
    { tab:'Pendulum', title:'Period of a pendulum: a ratio inside a square root',
      given:'<p class="utm"><i>T</i> = 2\u03C0' + sq(fr('<i>L</i>', '<i>g</i>')) + '</p><p class="utm"><i>L</i> = (2.5 \u00B1 0.1) m,\u2003<i>g</i> = (9.8 \u00B1 0.2) m/s<sup>2</sup></p>',
      fields:[
        num('<i>T</i>, unrounded:', 2 * Math.PI * Math.sqrt(2.5 / 9.8), { unit:'s', tol:2e-3 }),
        num('\u0394<i>T</i>/<i>T</i>, unrounded:', Math.sqrt(Math.pow(0.5 * 0.1 / 2.5, 2) + Math.pow(0.5 * 0.2 / 9.8, 2)), { traps:[
          { v:Math.sqrt(Math.pow(0.1 / 2.5, 2) + Math.pow(0.2 / 9.8, 2)), msg:'The square root <b>halves</b> each relative uncertainty: <i>T</i> \u221D <i>L</i><sup>\u00BD</sup><i>g</i><sup>\u2212\u00BD</sup>, so use \u00BD\u0394<i>L</i>/<i>L</i> and \u00BD\u0394<i>g</i>/<i>g</i>.' },
          { v:0.02 + 0.5 * 0.2 / 9.8, msg:'You added the relative uncertainties directly. ' + QUAD } ] }),
        num('\u0394<i>T</i>, unrounded:', 3.17349 * 0.0224527, { unit:'s' })
      ].concat(rep('<i>T</i>', 's', 3.17349, 0.071254, '0.07', '3.17')),
      hint:['Write <i>T</i> = 2\u03C0 <i>L</i><sup>1/2</sup> <i>g</i><sup>\u22121/2</sup>.', 'Both powers have size \u00BD: each relative uncertainty is halved before squaring.'],
      wrap:'<p>(' + D + '<i>T</i>/<i>T</i>)\u00B2 = (\u00BD\u00B70.1/2.5)\u00B2 + (\u00BD\u00B70.2/9.8)\u00B2 = 5.04\u00D710<sup>\u22124</sup>, ' + D + '<i>T</i> = 3.17 \u00D7 0.0225 = 0.071 s \u2192 0.07 s, so <b><i>T</i> = (3.17 \u00B1 0.07) s</b>. The negative power on <i>g</i> does not change the sign of anything: it gets squared.</p>' },
    { tab:'Inverse', title:'An inverse: time constant from a rate',
      given:'<p class="utm">\u03C4 = ' + fr('1', '<i>m</i>') + '</p><p class="utm"><i>m</i> = (0.079 \u00B1 0.002) s<sup>\u22121</sup></p>',
      fields:[
        num('\u03C4, unrounded:', 1 / 0.079, { unit:'s', tol:1e-3 }),
        num('\u0394\u03C4, unrounded:', 0.002 / (0.079 * 0.079), { unit:'s', traps:[
          { v:0.002, msg:'\u0394\u03C4 is not \u0394<i>m</i>: the units do not even match. Use \u0394\u03C4 = |(\u22121)<i>m</i><sup>\u22122</sup>\u0394<i>m</i>|.' },
          { v:0.002 / 0.079, msg:'That is the relative uncertainty \u0394<i>m</i>/<i>m</i>, which equals \u0394\u03C4/\u03C4. Multiply by \u03C4.' } ] })
      ].concat(rep('\u03C4', 's', 1 / 0.079, 0.320461, '0.3', '12.7')),
      hint:'For <i>n</i> = \u22121, the relative uncertainty is unchanged: \u0394\u03C4/\u03C4 = \u0394<i>m</i>/<i>m</i>.',
      wrap:'<p>\u03C4 = 1/0.079 = 12.66 s and ' + D + '\u03C4 = (0.079)<sup>\u22122</sup>(0.002) = 0.32 s \u2192 0.3 s, so <b>\u03C4 = (12.7 \u00B1 0.3) s</b>. Both routes agree: ' + D + '\u03C4/\u03C4 = ' + D + '<i>m</i>/<i>m</i> = 2.5%.</p>' },
    { tab:'Kinetic energy', title:'Kinetic energy: a product with a power',
      given:'<p class="utm"><i>K</i> = \u00BD<i>mv</i><sup>2</sup></p><p class="utm"><i>m</i> = (0.250 \u00B1 0.005) kg,\u2003<i>v</i> = (3.2 \u00B1 0.1) m/s</p>',
      fields:[
        num('<i>K</i>, unrounded:', 0.5 * 0.25 * 3.2 * 3.2, { unit:'J', tol:1e-3 }),
        num('\u0394<i>K</i>/<i>K</i>, unrounded:', Math.sqrt(Math.pow(0.02, 2) + Math.pow(2 * 0.1 / 3.2, 2)), { traps:[
          { v:Math.sqrt(Math.pow(0.02, 2) + Math.pow(0.1 / 3.2, 2)), msg:'<i>v</i> is squared, so its relative uncertainty counts <b>twice</b>: use 2\u0394<i>v</i>/<i>v</i>.' },
          { v:0.02 + 0.0625, msg:'You added the relative uncertainties directly. ' + QUAD },
          { v:Math.sqrt(0.0004 + 2 * Math.pow(0.1 / 3.2, 2)), msg:'The factor 2 multiplies \u0394<i>v</i>/<i>v</i> <i>before</i> squaring: (2\u0394<i>v</i>/<i>v</i>)\u00B2, not 2(\u0394<i>v</i>/<i>v</i>)\u00B2.' } ] }),
        num('\u0394<i>K</i>, unrounded:', 1.28 * 0.0656203, { unit:'J' })
      ].concat(rep('<i>K</i>', 'J', 1.28, 0.0839940, '0.08', '1.28')),
      hint:'Use the general rule with <i>n</i> = 1 for <i>m</i> and <i>m</i> = 2 for <i>v</i>. The \u00BD is exact.',
      wrap:'<p>' + D + '<i>K</i>/<i>K</i> = \u221A[(0.005/0.250)\u00B2 + (2\u00B70.1/3.2)\u00B2] = 0.066, ' + D + '<i>K</i> = 0.084 J \u2192 0.08 J, so <b><i>K</i> = (1.28 \u00B1 0.08) J</b>. The squared speed dominates.</p>' }
    ] },
  /* ================================ STAGE 4 ================================ */
  { name:'The max\u2013min method',
    subtitle:'A different approach: push every input to the edge of its range in the direction that makes the result largest, then smallest.',
    instr:'Compute Z, then Z<sub>max</sub> and Z<sub>min</sub> by moving each input to the right edge of its range. Keep extra digits until the last two boxes.',
    ruleTitle:'Using max & min', rule:MM_RULE,
    doneMsg:'',
    items:[
    { tab:'Sum', title:'A sum of three lengths',
      given:'<p class="utm"><i>Z</i> = <i>A</i> + <i>B</i> + <i>C</i></p><p class="utm"><i>A</i> = (2.3 \u00B1 0.1) cm<br><i>B</i> = (4.16 \u00B1 0.04) cm<br><i>C</i> = (1.0 \u00B1 0.2) cm</p>',
      fields:[
        num('<i>Z</i>, unrounded:', 7.46, { unit:'cm', tol:1e-4 }),
        num('<i>Z</i><sub>max</sub>:', 7.80, { unit:'cm', tol:1e-4 }),
        num('<i>Z</i><sub>min</sub>:', 7.12, { unit:'cm', tol:1e-4 }),
        num('\u0394<i>Z</i> = (<i>Z</i><sub>max</sub> \u2212 <i>Z</i><sub>min</sub>)/2, unrounded:', 0.34, { unit:'cm', tol:1e-3, traps:[
          { v:0.68, msg:'Divide by 2: the range from <i>Z</i><sub>min</sub> to <i>Z</i><sub>max</sub> spans \u00B1\u0394<i>Z</i>.' } ] })
      ].concat(rep('<i>Z</i>', 'cm', 7.46, 0.34, '0.3', '7.5')),
      hint:'For a sum, <i>Z</i><sub>max</sub> uses every maximum and <i>Z</i><sub>min</sub> every minimum.',
      wrap:'<p><i>Z</i><sub>max</sub> = 2.4 + 4.20 + 1.2 = 7.80 cm, <i>Z</i><sub>min</sub> = 2.2 + 4.12 + 0.8 = 7.12 cm, ' + D + '<i>Z</i> = 0.34 \u2192 0.3 cm, so <b><i>Z</i> = (7.5 \u00B1 0.3) cm</b>.</p><p>Compare: in quadrature, ' + D + '<i>Z</i> = \u221A(0.1\u00B2 + 0.04\u00B2 + 0.2\u00B2) = 0.23 \u2192 0.2 cm. The max\u2013min method assumes all errors push the same way at once, so it overestimates.</p>' },
    { tab:'Difference', title:'A difference: careful with the edges',
      given:'<p class="utm"><i>d</i> = <i>x</i><sub>2</sub> \u2212 <i>x</i><sub>1</sub></p><p class="utm"><i>x</i><sub>2</sub> = (47.9 \u00B1 0.4) cm,\u2003<i>x</i><sub>1</sub> = (12.4 \u00B1 0.3) cm</p>',
      fields:[
        num('<i>d</i><sub>max</sub>:', 36.2, { unit:'cm', tol:1e-4, traps:[
          { v:35.6, msg:'To make a difference as large as possible, use the <b>largest</b> <i>x</i><sub>2</sub> and the <b>smallest</b> <i>x</i><sub>1</sub>.' },
          { v:35.5, msg:'To make a difference as large as possible, use the largest <i>x</i><sub>2</sub> and the smallest <i>x</i><sub>1</sub>.' } ] }),
        num('<i>d</i><sub>min</sub>:', 34.8, { unit:'cm', tol:1e-4, traps:[
          { v:35.4, msg:'To make a difference as small as possible, use the <b>smallest</b> <i>x</i><sub>2</sub> and the <b>largest</b> <i>x</i><sub>1</sub>.' } ] }),
        num('\u0394<i>d</i>, unrounded:', 0.7, { unit:'cm', tol:1e-3, traps:[ { v:0.1, msg:'Check <i>d</i><sub>max</sub> and <i>d</i><sub>min</sub>: subtracting the maximum of <i>x</i><sub>1</sub> makes <i>d</i> smaller, not larger.' } ] })
      ].concat(rep('<i>d</i>', 'cm', 35.5, 0.7, '0.7', '35.5')),
      hint:'Subtracting a bigger <i>x</i><sub>1</sub> makes <i>d</i> smaller. Which edge of <i>x</i><sub>1</sub> gives the largest <i>d</i>?',
      wrap:'<p><i>d</i><sub>max</sub> = 48.3 \u2212 12.1 = 36.2 cm, <i>d</i><sub>min</sub> = 47.5 \u2212 12.7 = 34.8 cm, so <b><i>d</i> = (35.5 \u00B1 0.7) cm</b>. In quadrature (Stage 1) it was \u00B10.5 cm.</p>' },
    { tab:'Ratio', title:'Average power: a product and a quotient',
      given:'<p class="utm"><i>P</i> = ' + fr('<i>F</i>\u00B7<i>d</i>', '<i>t</i>') + '</p><p class="utm"><i>F</i> = (12.0 \u00B1 0.5) N<br><i>d</i> = (2.50 \u00B1 0.05) m<br><i>t</i> = (4.0 \u00B1 0.2) s</p>',
      fields:[
        num('<i>P</i>, unrounded:', 7.5, { unit:'W', tol:1e-3 }),
        num('<i>P</i><sub>max</sub>:', 12.5 * 2.55 / 3.8, { unit:'W', tol:2e-3, traps:[
          { v:12.5 * 2.55 / 4.2, msg:'Dividing by a <b>larger</b> time makes <i>P</i> smaller. For <i>P</i><sub>max</sub>, divide by <i>t</i><sub>min</sub>.' } ] }),
        num('<i>P</i><sub>min</sub>:', 11.5 * 2.45 / 4.2, { unit:'W', tol:2e-3, traps:[
          { v:11.5 * 2.45 / 3.8, msg:'Dividing by a <b>smaller</b> time makes <i>P</i> larger. For <i>P</i><sub>min</sub>, divide by <i>t</i><sub>max</sub>.' } ] }),
        num('\u0394<i>P</i>, unrounded:', 0.839912, { unit:'W', tol:5e-3 })
      ].concat(rep('<i>P</i>', 'W', 7.5, 0.839912, '0.8', '7.5')),
      hint:'The denominator works backwards: the smallest <i>t</i> gives the largest <i>P</i>.',
      wrap:'<p><i>P</i><sub>max</sub> = (12.5)(2.55)/3.8 = 8.39 W, <i>P</i><sub>min</sub> = (11.5)(2.45)/4.2 = 6.71 W, ' + D + '<i>P</i> = 0.84 \u2192 0.8 W, so <b><i>P</i> = (7.5 \u00B1 0.8) W</b>. With relative uncertainties in quadrature you would get \u00B10.5 W.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
