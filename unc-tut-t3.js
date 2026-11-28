/* =====================================================================
   UNCERTAINTY TUTORIAL 3 — FUNCTIONS, THE CALCULUS METHOD, COMPARISONS
   (unc-tut-t3.js)  Load after unc-tut-core.js.
   Stage 1: logs and exponentials
   Stage 2: trig and inverse trig functions
   Stage 3: the general (calculus) method for two variables
   Stage 4: percent error, percent difference and agreement
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore; if (!U) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function rnd(prompt, ans, o){ o = o || {}; o.type = 'round'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
function rep(Z, unit, rawZ, rawDZ, dz, z, o){
  o = o || {};
  return [
    rnd('Report: round the uncertainty, \u0394' + Z + ' =', dz, { role:'unc', raw:rawDZ, unit:unit, alt:o.altDZ, place:o.place, traps:o.trapsDZ }),
    rnd('Report: round the value to the same decimal place, ' + Z + ' =', z, { role:'val', raw:rawZ, unit:unit, alt:o.altZ, place:o.place, traps:o.trapsZ })
  ];
}
var D = '\u0394', SQ = '<sup>2</sup>', R = Math.PI / 180, LN10 = Math.LN10;
var INSTR = 'Work through the steps in order. Keep three or four digits in the unrounded steps; round only in the last two boxes.';
var RAD = 'Angles in the derivative rules must be in <b>radians</b> (1\u00B0 = \u03C0/180 rad = 0.01745 rad).';
var NEGABS = 'An uncertainty is never negative: take the absolute value.';

/* ---------- numbers used below (computed, not typed) ---------- */
var lnZ = Math.log(25), lnD = 0.4 / 25;
var exZ = Math.exp(1.2), exD = exZ * 0.05;
var bZ = 10 * Math.log(3.2e-5 / 1e-12) / LN10, bD = 10 * (0.2 / 3.2) / LN10;
var aZ = 500 * Math.exp(-0.115 * 10), aD = 0.115 * aZ * 0.2;
var s1Z = Math.sin(0.26), s1D = Math.cos(0.26) * 0.02;
var c1Z = Math.cos(2.71), c1D = Math.abs(Math.sin(2.71)) * 0.05;
var s3Dr = 2 * R, s3D = Math.cos(30 * R) * s3Dr;
var tZ = Math.tan(0.85), tD = 0.03 / Math.pow(Math.cos(0.85), 2);
var asDr = 0.02 / Math.sqrt(1 - 0.25), asDd = asDr / R;
var atZ = Math.atan(2.1) / R, atDr = 0.4 / (1 + 2.1 * 2.1), atDd = atDr / R;
var gZ = 2 * 1.2 / (0.495 * 0.495), gCh = 2 / (0.495 * 0.495) * 0.01, gCt = 4 * 1.2 / Math.pow(0.495, 3) * 0.005, gD = Math.sqrt(gCh * gCh + gCt * gCt);
var rZ = 144 * Math.sin(70 * R) / 9.8, rCv = 2 * 12 * Math.sin(70 * R) / 9.8 * 0.3, rPt = 2 * 144 * Math.cos(70 * R) / 9.8, rCt = rPt * R, rD = Math.sqrt(rCv * rCv + rCt * rCt);
var nZ = Math.sin(40 * R) / Math.sin(25 * R), nP1 = Math.cos(40 * R) / Math.sin(25 * R), nP2 = Math.sin(40 * R) * Math.cos(25 * R) / Math.pow(Math.sin(25 * R), 2);
var nC1 = nP1 * R, nC2 = nP2 * R, nD = Math.sqrt(nC1 * nC1 + nC2 * nC2);

var LOG_RULE =
  '<p>For one variable, <i>Z</i> = <i>f</i>(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = |' + fr('<i>df</i>', '<i>dx</i>') + '| ' + D + '<i>x</i>.</p><ul>'
  + '<li><i>Z</i> = ln(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = |' + fr(D + '<i>x</i>', '<i>x</i>') + '|</li>'
  + '<li><i>Z</i> = <i>e</i><sup><i>x</i></sup> \u21D2 ' + D + '<i>Z</i> = <i>e</i><sup><i>x</i></sup>' + D + '<i>x</i></li>'
  + '<li><i>Z</i> = log<sub>10</sub>(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = ' + fr(D + '<i>x</i>', '<i>x</i> ln 10') + '</li>'
  + '<li><i>Z</i> = <i>e</i><sup>\u2212<i>kx</i></sup> \u21D2 ' + D + '<i>Z</i> = <i>k e</i><sup>\u2212<i>kx</i></sup>' + D + '<i>x</i> (chain rule)</li></ul>'
  + '<p>Constant factors multiply the uncertainty, as before.</p>';

var TRIG_RULE =
  '<ul><li><i>Z</i> = sin(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = |cos(<i>x</i>) ' + D + '<i>x</i>|</li>'
  + '<li><i>Z</i> = cos(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = |sin(<i>x</i>) ' + D + '<i>x</i>|</li>'
  + '<li><i>Z</i> = tan(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = ' + fr(D + '<i>x</i>', 'cos' + SQ + '(<i>x</i>)') + '</li>'
  + '<li><i>Z</i> = sin<sup>\u22121</sup>(<i>x</i>) or cos<sup>\u22121</sup>(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = ' + fr(D + '<i>x</i>', sq('1 \u2212 <i>x</i>' + SQ)) + '</li>'
  + '<li><i>Z</i> = tan<sup>\u22121</sup>(<i>x</i>) \u21D2 ' + D + '<i>Z</i> = ' + fr(D + '<i>x</i>', '1 + <i>x</i>' + SQ) + '</li></ul>'
  + '<p>' + RAD + ' The inverse functions give ' + D + '<i>Z</i> in radians: multiply by 180/\u03C0 to get degrees.</p>';

var CALC_RULE =
  '<p>For <i>Z</i> = <i>f</i>(<i>x</i>, <i>y</i>), find how much each input alone moves <i>Z</i>, then combine in quadrature:</p>'
  + EQ(D + '<i>Z</i> = ' + sq('(' + fr('\u2202<i>f</i>', '\u2202<i>x</i>') + D + '<i>x</i>)' + SQ + ' + (' + fr('\u2202<i>f</i>', '\u2202<i>y</i>') + D + '<i>y</i>)' + SQ))
  + '<p>\u2202<i>f</i>/\u2202<i>x</i> is the ordinary derivative with respect to <i>x</i>, treating <i>y</i> as a constant. Each term |\u2202<i>f</i>/\u2202<i>x</i>|' + D + '<i>x</i> is that input\u2019s <b>contribution</b>.</p>'
  + '<p>' + RAD + '</p>';

var COMP_RULE =
  EQ('%Error = ' + fr('<i>x</i><sub>exp</sub> \u2212 <i>x</i><sub>acc</sub>', '<i>x</i><sub>acc</sub>') + ' \u00D7 100%')
  + '<p>It has a sign: negative means the experimental value is below the accepted value.</p>'
  + EQ('%Difference = ' + fr('|<i>x</i><sub>1</sub> \u2212 <i>x</i><sub>2</sub>|', '(<i>x</i><sub>1</sub> + <i>x</i><sub>2</sub>)/2') + ' \u00D7 100%')
  + '<p>Used to compare two experimental values; it cannot be negative.</p>'
  + '<p><b>Agreement.</b> A result <i>x</i> \u00B1 ' + D + '<i>x</i> agrees with an accepted value if the accepted value lies inside the range <i>x</i> \u2212 ' + D + '<i>x</i> to <i>x</i> + ' + D + '<i>x</i>. Two results agree if their ranges overlap.</p>';

var TUT = {
  id:'t3', title:'Uncertainty Tutorial 3: Functions, the calculus method and comparisons',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Logs and exponentials',
    subtitle:'The derivative tells you how fast a function changes. Multiply it by the input\u2019s uncertainty to get the output\u2019s uncertainty.',
    instr:INSTR, ruleTitle:'Logs & exponential functions', rule:LOG_RULE,
    doneMsg:'Logs and exponentials done. Next: trig functions, where the units of the angle matter.',
    items:[
    { tab:'ln x', title:'A natural logarithm',
      given:'<p class="utm"><i>Z</i> = ln(<i>x</i>)</p><p class="utm"><i>x</i> = 25.0 \u00B1 0.4</p>',
      fields:[
        num('<i>Z</i>, unrounded:', lnZ, { tol:1e-4 }),
        num('\u0394<i>Z</i>, unrounded:', lnD, { traps:[
          { v:0.4, msg:'d(ln <i>x</i>)/d<i>x</i> = 1/<i>x</i>, so divide \u0394<i>x</i> by <i>x</i>.' },
          { v:Math.log(0.4), atol:0.01, msg:'Do not take the log of the uncertainty. Use the derivative: \u0394<i>Z</i> = \u0394<i>x</i>/<i>x</i>.' } ] })
      ].concat(rep('<i>Z</i>', '', lnZ, lnD, '0.016', '3.219', { trapsDZ:[ { s:'0.02', msg:'The leading digit of 0.016 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'The uncertainty of ln <i>x</i> is just the relative uncertainty of <i>x</i>.',
      wrap:'<p>' + D + '<i>Z</i> = 0.4/25.0 = 0.016, so <b><i>Z</i> = 3.219 \u00B1 0.016</b>. A 1.6% uncertainty in <i>x</i> becomes an <i>absolute</i> uncertainty of 0.016 in ln <i>x</i>.</p>' },
    { tab:'e\u02E3', title:'An exponential',
      given:'<p class="utm"><i>Z</i> = <i>e</i><sup><i>x</i></sup></p><p class="utm"><i>x</i> = 1.20 \u00B1 0.05</p>',
      fields:[
        num('<i>Z</i>, unrounded:', exZ, { tol:1e-3 }),
        num('\u0394<i>Z</i>, unrounded:', exD, { traps:[
          { v:0.05, msg:'d(<i>e</i><sup><i>x</i></sup>)/d<i>x</i> = <i>e</i><sup><i>x</i></sup>, so multiply \u0394<i>x</i> by <i>e</i><sup><i>x</i></sup>.' },
          { v:Math.exp(0.05), msg:'Do not exponentiate the uncertainty. Use \u0394<i>Z</i> = <i>e</i><sup><i>x</i></sup>\u0394<i>x</i>.' } ] })
      ].concat(rep('<i>Z</i>', '', exZ, exD, '0.17', '3.32', { trapsDZ:[ { s:'0.2', msg:'The leading digit of 0.166 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'The exponential is its own derivative.',
      wrap:'<p>' + D + '<i>Z</i> = <i>e</i><sup>1.20</sup>(0.05) = 0.166 \u2192 0.17, so <b><i>Z</i> = 3.32 \u00B1 0.17</b>. Here the <i>absolute</i> uncertainty of <i>x</i> sets the <i>relative</i> uncertainty of <i>Z</i> (5%).</p>' },
    { tab:'Decibels', title:'Sound intensity level',
      given:'<p class="utm">\u03B2 = 10 log<sub>10</sub>(' + fr('<i>I</i>', '<i>I</i><sub>0</sub>') + ')</p><p class="utm"><i>I</i> = (3.2 \u00B1 0.2)\u00D710<sup>\u22125</sup> W/m<sup>2</sup></p><p><span class="utm"><i>I</i><sub>0</sub> = 1.0\u00D710<sup>\u221212</sup> W/m<sup>2</sup></span> is a defined reference value (exact).</p>',
      fields:[
        num('\u03B2, unrounded:', bZ, { unit:'dB', tol:1e-4 }),
        num('\u0394\u03B2, unrounded:', bD, { unit:'dB', traps:[
          { v:bD / 10, msg:'Keep the factor 10 in front of the log: it multiplies the uncertainty too.' },
          { v:10 * 0.2 / 3.2, msg:'For log<sub>10</sub>, the derivative has an extra 1/ln 10: \u0394\u03B2 = 10\u0394<i>I</i>/(<i>I</i> ln 10).' },
          { v:10 * Math.log(3.4 / 3.2) / LN10, msg:'That is \u03B2(<i>I</i> + \u0394<i>I</i>) \u2212 \u03B2(<i>I</i>), a one-sided estimate. Use the derivative: \u0394\u03B2 = 10\u0394<i>I</i>/(<i>I</i> ln 10).' } ] })
      ].concat(rep('\u03B2', 'dB', bZ, bD, '0.3', '75.1')),
      hint:['\u0394<i>I</i>/<i>I</i> = 0.2/3.2: the powers of ten cancel.', 'Then \u0394\u03B2 = 10 \u00D7 (\u0394<i>I</i>/<i>I</i>)/ln 10.'],
      wrap:'<p>' + D + '\u03B2 = 10 \u00D7 0.0625/2.303 = 0.27 dB \u2192 0.3 dB, so <b>\u03B2 = (75.1 \u00B1 0.3) dB</b>. A 6% uncertainty in intensity is only a fraction of a decibel.</p>' },
    { tab:'Decay', title:'Radioactive decay: the chain rule',
      given:'<p class="utm"><i>A</i> = <i>A</i><sub>0</sub><i>e</i><sup>\u2212\u03BB<i>t</i></sup></p><p><span class="utm"><i>A</i><sub>0</sub> = 500 counts/s</span> and <span class="utm">\u03BB = 0.115 s<sup>\u22121</sup></span> are treated as exact. The time is <span class="utm"><i>t</i> = (10.0 \u00B1 0.2) s</span>.</p>',
      fields:[
        num('<i>A</i>, unrounded:', aZ, { unit:'counts/s', tol:1e-3 }),
        num('\u0394<i>A</i>, unrounded:', aD, { unit:'counts/s', traps:[
          { v:aZ * 0.2, msg:'Chain rule: d(<i>e</i><sup>\u2212\u03BB<i>t</i></sup>)/d<i>t</i> = \u2212\u03BB<i>e</i><sup>\u2212\u03BB<i>t</i></sup>. Multiply by \u03BB too.' },
          { v:0.115 * 0.2, msg:'That is the relative uncertainty \u03BB\u0394<i>t</i>. Multiply by <i>A</i>.' },
          { v:-aD, msg:NEGABS } ] })
      ].concat(rep('<i>A</i>', 'counts/s', aZ, aD, '4', '158')),
      hint:'\u0394<i>A</i> = |d<i>A</i>/d<i>t</i>|\u0394<i>t</i> = \u03BB<i>A</i>\u0394<i>t</i>.',
      wrap:'<p>' + D + '<i>A</i> = (0.115)(158.3)(0.2) = 3.6 \u2192 4 counts/s, so <b><i>A</i> = (158 \u00B1 4) counts/s</b>.</p>' }
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Trig and inverse trig functions',
    subtitle:'Same idea, one trap: the derivative rules only work with angles in radians.',
    instr:INSTR, ruleTitle:'Trig & inverse trig functions', rule:TRIG_RULE,
    doneMsg:'Trig functions done. Next: the general calculus method, for results that depend on two measured quantities.',
    items:[
    { tab:'sin (rad)', title:'Sine of an angle in radians',
      given:'<p class="utm">\u2113 = sin(\u03B8)</p><p class="utm">\u03B8 = (0.26 \u00B1 0.02) rad</p>',
      fields:[
        num('\u2113, unrounded:', s1Z, { tol:1e-3, traps:[ { v:0.2533, tol:2e-3, msg:'Check your calculator is in <b>radian</b> mode: sin(0.26 rad) = 0.2571.' }, { v:Math.sin(0.26 * R), msg:'Your calculator is in degree mode. \u03B8 is in radians.' } ] }),
        num('\u0394\u2113, unrounded:', s1D, { traps:[
          { v:0.02, msg:'\u0394\u2113 = |cos \u03B8|\u0394\u03B8: you left out cos \u03B8. (It is 0.97 here, so the difference is small, but it matters at larger angles.)' } ] })
      ].concat(rep('\u2113', '', s1Z, s1D, '0.019', '0.257', { trapsDZ:[ { s:'0.02', msg:'The leading digit of 0.0193 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'The angle is already in radians. Make sure your calculator is too.',
      wrap:'<p>\u2113 = sin(0.26) = 0.2571, ' + D + '\u2113 = cos(0.26)(0.02) = 0.0193, so <b>\u2113 = 0.257 \u00B1 0.019</b>.</p>' },
    { tab:'cos (rad)', title:'Cosine of an angle in radians',
      given:'<p class="utm"><i>f</i> = cos(\u03B8)</p><p class="utm">\u03B8 = (2.71 \u00B1 0.05) rad</p>',
      fields:[
        num('<i>f</i>, unrounded:', c1Z, { tol:1e-3, traps:[ { v:Math.cos(2.71 * R), msg:'Your calculator is in degree mode. \u03B8 is in radians.' } ] }),
        num('\u0394<i>f</i>, unrounded:', c1D, { traps:[ { v:-c1D, msg:NEGABS } ] })
      ].concat(rep('<i>f</i>', '', c1Z, c1D, '0.02', '-0.91')),
      hint:'\u0394<i>f</i> = |sin \u03B8|\u0394\u03B8. The value of <i>f</i> is negative, but its uncertainty is not.',
      wrap:'<p><i>f</i> = cos(2.71) = \u22120.908, ' + D + '<i>f</i> = |sin(2.71)|(0.05) = 0.021, so <b><i>f</i> = \u22120.91 \u00B1 0.02</b>.</p>' },
    { tab:'sin (deg)', title:'Sine of an angle in degrees',
      given:'<p class="utm"><i>y</i> = sin(\u03B8)</p><p class="utm">\u03B8 = (30 \u00B1 2)\u00B0</p>',
      fields:[
        num('\u0394\u03B8 in radians:', s3Dr, { unit:'rad', tol:5e-3, traps:[ { v:2, msg:'Convert: \u0394\u03B8 = 2\u00B0 \u00D7 \u03C0/180.' } ] }),
        num('\u0394<i>y</i>, unrounded:', s3D, { traps:[
          { v:Math.cos(30 * R) * 2, msg:'You used \u0394\u03B8 in degrees. ' + RAD },
          { v:s3Dr, msg:'Multiply by cos \u03B8 too: \u0394<i>y</i> = |cos \u03B8|\u0394\u03B8.' } ] })
      ].concat(rep('<i>y</i>', '', 0.5, s3D, '0.03', '0.50')),
      hint:'The calculator can find sin 30\u00B0 in degree mode, but \u0394\u03B8 in the derivative rule must be in radians.',
      wrap:'<p>' + D + '<i>y</i> = cos 30\u00B0 \u00D7 (2 \u00D7 \u03C0/180) = 0.866 \u00D7 0.0349 = 0.030, so <b><i>y</i> = 0.50 \u00B1 0.03</b>. Using 2 instead of 0.0349 would give \u00B11.7, larger than any sine can be.</p>' },
    { tab:'tan', title:'A tangent',
      given:'<p class="utm"><i>Z</i> = tan(<i>x</i>)</p><p class="utm"><i>x</i> = (0.85 \u00B1 0.03) rad</p>',
      fields:[
        num('<i>Z</i>, unrounded:', tZ, { tol:1e-3 }),
        num('\u0394<i>Z</i>, unrounded:', tD, { traps:[
          { v:0.03 / Math.cos(0.85), msg:'The derivative of tan <i>x</i> is 1/cos\u00B2<i>x</i>: square the cosine.' },
          { v:0.03, msg:'Divide by cos\u00B2<i>x</i>: \u0394<i>Z</i> = \u0394<i>x</i>/cos\u00B2<i>x</i>.' } ] })
      ].concat(rep('<i>Z</i>', '', tZ, tD, '0.07', '1.14')),
      hint:'cos(0.85) = 0.660, so cos\u00B2(0.85) = 0.436.',
      wrap:'<p>' + D + '<i>Z</i> = 0.03/cos\u00B2(0.85) = 0.069 \u2192 0.07, so <b><i>Z</i> = 1.14 \u00B1 0.07</b>. The tangent grows quickly, so its uncertainty is more than twice \u0394<i>x</i> here.</p>' },
    { tab:'sin\u207B\u00B9', title:'An angle from an inverse sine',
      given:'<p class="utm">\u03B8 = sin<sup>\u22121</sup>(<i>x</i>)</p><p class="utm"><i>x</i> = 0.50 \u00B1 0.02</p><p>Report \u03B8 in degrees.</p>',
      fields:[
        num('\u03B8, unrounded, in degrees:', 30, { unit:'\u00B0', tol:2e-3 }),
        num('\u0394\u03B8 in radians, unrounded:', asDr, { unit:'rad', traps:[ { v:0.02, msg:'Divide \u0394<i>x</i> by \u221A(1 \u2212 <i>x</i>\u00B2).' }, { v:0.02 / 0.75, msg:'Take the square root: \u221A(1 \u2212 0.25) = 0.866.' } ] }),
        num('\u0394\u03B8 in degrees, unrounded:', asDd, { unit:'\u00B0', traps:[ { v:asDr, msg:'That is still in radians. Multiply by 180/\u03C0.' } ] })
      ].concat(rep('\u03B8', '\u00B0', 30, asDd, '1.3', '30.0', { trapsDZ:[ { s:'1', msg:'The leading digit of 1.32 is a 1, so keep <b>two</b> significant figures.' } ],
        trapsZ:[ { s:'30', msg:'The uncertainty (1.3\u00B0) is in the tenths place, so the value needs one decimal: 30.0.' } ] })),
      hint:'The derivative rule gives \u0394\u03B8 in radians. Convert it before you report in degrees.',
      wrap:'<p>' + D + '\u03B8 = 0.02/\u221A0.75 = 0.0231 rad = 1.32\u00B0, so <b>\u03B8 = (30.0 \u00B1 1.3)\u00B0</b>.</p>' },
    { tab:'tan\u207B\u00B9', title:'An angle from an inverse tangent',
      given:'<p class="utm">\u03B8 = tan<sup>\u22121</sup>(<i>r</i>)</p><p class="utm"><i>r</i> = 2.1 \u00B1 0.4</p><p>Report \u03B8 in degrees.</p>',
      fields:[
        num('\u03B8, unrounded, in degrees:', atZ, { unit:'\u00B0', tol:1e-4 }),
        num('\u0394\u03B8 in radians, unrounded:', atDr, { unit:'rad', traps:[ { v:0.4, msg:'Divide by 1 + <i>r</i>\u00B2.' }, { v:0.4 / 3.1, msg:'Square <i>r</i>: 1 + <i>r</i>\u00B2 = 1 + 4.41.' } ] }),
        num('\u0394\u03B8 in degrees, unrounded:', atDd, { unit:'\u00B0', traps:[ { v:atDr, msg:'That is still in radians. Multiply by 180/\u03C0. Writing \u00B10.07\u00B0 would understate the uncertainty about 57 times.' } ] })
      ].concat(rep('\u03B8', '\u00B0', atZ, atDd, '4', '65', {
        trapsDZ:[ { s:'0.07', msg:'0.07 is in radians. Convert to degrees before rounding.' } ],
        trapsZ:[ { s:'64.54', msg:'The uncertainty (4\u00B0) is in the ones place, so round the value to the nearest degree.' } ] })),
      hint:'Same pattern as the inverse sine: the rule gives radians; convert to degrees.',
      wrap:'<p>' + D + '\u03B8 = 0.4/(1 + 2.1\u00B2) = 0.0739 rad = 4.2\u00B0 \u2192 4\u00B0, so <b>\u03B8 = (65 \u00B1 4)\u00B0</b>. A 19% uncertainty in <i>r</i> cannot give an angle known to a hundredth of a degree.</p>' }
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'The general (calculus) method',
    subtitle:'When a result depends on two measured quantities, find how much each one alone moves the result, then combine the two contributions in quadrature.',
    instr:'Find each input\u2019s contribution |\u2202f/\u2202x|\u0394x, combine them in quadrature, then report.',
    ruleTitle:'Use of differential calculus', rule:CALC_RULE,
    doneMsg:'The calculus method works for any formula. Last stage: comparing your results with others.',
    items:[
    { tab:'Free fall', title:'g from a drop height and time',
      given:'<p class="utm"><i>g</i> = ' + fr('2<i>h</i>', '<i>t</i>' + SQ) + '</p><p class="utm"><i>h</i> = (1.20 \u00B1 0.01) m,\u2003<i>t</i> = (0.495 \u00B1 0.005) s</p>',
      fields:[
        num('<i>g</i>, unrounded:', gZ, { unit:'m/s<sup>2</sup>', tol:1e-3 }),
        num('Contribution of <i>h</i>: |\u2202<i>g</i>/\u2202<i>h</i>|\u0394<i>h</i> = (2/<i>t</i>\u00B2)\u0394<i>h</i> =', gCh, { unit:'m/s<sup>2</sup>' }),
        num('Contribution of <i>t</i>: |\u2202<i>g</i>/\u2202<i>t</i>|\u0394<i>t</i> = (4<i>h</i>/<i>t</i>\u00B3)\u0394<i>t</i> =', gCt, { unit:'m/s<sup>2</sup>', traps:[
          { v:4 * 1.2 / Math.pow(0.495, 3), msg:'That is the derivative alone. Multiply by \u0394<i>t</i>.' },
          { v:2 * 1.2 / Math.pow(0.495, 3) * 0.005, msg:'d(<i>t</i><sup>\u22122</sup>)/d<i>t</i> = \u22122<i>t</i><sup>\u22123</sup>, so \u2202<i>g</i>/\u2202<i>t</i> = \u22124<i>h</i>/<i>t</i>\u00B3.' },
          { v:-gCt, msg:'Use the size of the contribution; the sign disappears when it is squared.' } ] }),
        num('\u0394<i>g</i>, unrounded:', gD, { unit:'m/s<sup>2</sup>', traps:[ { v:gCh + gCt, msg:'Combine the contributions in quadrature, not by adding them.' } ] })
      ].concat(rep('<i>g</i>', 'm/s<sup>2</sup>', gZ, gD, '0.2', '9.8')),
      hint:['Treat <i>t</i> as a constant to find \u2202<i>g</i>/\u2202<i>h</i>, and <i>h</i> as a constant to find \u2202<i>g</i>/\u2202<i>t</i>.', 'The time term is about 2.4 times the height term: the timing limits this measurement.'],
      wrap:'<p>Contributions: 0.082 (from <i>h</i>) and 0.198 (from <i>t</i>), so ' + D + '<i>g</i> = \u221A(0.082\u00B2 + 0.198\u00B2) = 0.21 \u2192 0.2 m/s\u00B2 and <b><i>g</i> = (9.8 \u00B1 0.2) m/s\u00B2</b>. The power rule from Tutorial 2 gives the same result, because the calculus method is where those rules come from.</p>' },
    { tab:'Range', title:'Range of a projectile',
      given:'<p class="utm"><i>R</i> = ' + fr('<i>v</i>' + SQ + ' sin(2\u03B8)', '<i>g</i>') + '</p><p class="utm"><i>v</i> = (12.0 \u00B1 0.3) m/s,\u2003\u03B8 = (35 \u00B1 1)\u00B0</p><p><span class="utm"><i>g</i> = 9.80 m/s<sup>2</sup></span> is treated as exact.</p>',
      fields:[
        num('<i>R</i>, unrounded:', rZ, { unit:'m', tol:1e-3 }),
        num('Contribution of <i>v</i>: (2<i>v</i> sin 2\u03B8/<i>g</i>)\u0394<i>v</i> =', rCv, { unit:'m' }),
        num('Contribution of \u03B8: (2<i>v</i>\u00B2 cos 2\u03B8/<i>g</i>)\u0394\u03B8 =', rCt, { unit:'m', traps:[
          { v:rPt, msg:'You used \u0394\u03B8 = 1 (degrees). ' + RAD },
          { v:rPt / 2 * R, msg:'Chain rule: d[sin(2\u03B8)]/d\u03B8 = 2 cos(2\u03B8). Keep the factor 2.' } ] }),
        num('\u0394<i>R</i>, unrounded:', rD, { unit:'m', traps:[ { v:rCv + rCt, msg:'Combine the contributions in quadrature, not by adding them.' } ] })
      ].concat(rep('<i>R</i>', 'm', rZ, rD, '0.7', '13.8')),
      hint:['\u2202<i>R</i>/\u2202<i>v</i> = 2<i>v</i> sin 2\u03B8/<i>g</i> = 2<i>R</i>/<i>v</i>.', 'For \u2202<i>R</i>/\u2202\u03B8, the chain rule gives 2 cos 2\u03B8, and \u0394\u03B8 = 1\u00B0 = 0.01745 rad.'],
      wrap:'<p>Contributions: 0.69 m (speed) and 0.18 m (angle), so ' + D + '<i>R</i> = 0.71 \u2192 0.7 m and <b><i>R</i> = (13.8 \u00B1 0.7) m</b>. Near 45\u00B0 the range barely depends on the angle, so the speed dominates.</p>' },
    { tab:'Refraction', title:'Index of refraction from Snell\u2019s law',
      given:'<p class="utm"><i>n</i> = ' + fr('sin \u03B8<sub>1</sub>', 'sin \u03B8<sub>2</sub>') + '</p><p class="utm">\u03B8<sub>1</sub> = (40 \u00B1 1)\u00B0,\u2003\u03B8<sub>2</sub> = (25 \u00B1 1)\u00B0</p>',
      fields:[
        num('<i>n</i>, unrounded:', nZ, { tol:1e-3 }),
        num('Contribution of \u03B8<sub>1</sub>: (cos \u03B8<sub>1</sub>/sin \u03B8<sub>2</sub>)\u0394\u03B8<sub>1</sub> =', nC1, { traps:[ { v:nP1, msg:'Use \u0394\u03B8<sub>1</sub> in radians (0.01745), not 1. ' + RAD } ] }),
        num('Contribution of \u03B8<sub>2</sub>: (sin \u03B8<sub>1</sub> cos \u03B8<sub>2</sub>/sin\u00B2 \u03B8<sub>2</sub>)\u0394\u03B8<sub>2</sub> =', nC2, { traps:[
          { v:nP2, msg:'Use \u0394\u03B8<sub>2</sub> in radians (0.01745), not 1. ' + RAD }, { v:-nC2, msg:'Use the size of the contribution; the sign disappears when it is squared.' } ] }),
        num('\u0394<i>n</i>, unrounded:', nD, { traps:[ { v:nC1 + nC2, msg:'Combine the contributions in quadrature, not by adding them.' } ] })
      ].concat(rep('<i>n</i>', '', nZ, nD, '0.07', '1.52')),
      hint:['\u2202<i>n</i>/\u2202\u03B8<sub>1</sub>: treat sin \u03B8<sub>2</sub> as a constant.', '\u2202<i>n</i>/\u2202\u03B8<sub>2</sub>: <i>n</i> = sin \u03B8<sub>1</sub> (sin \u03B8<sub>2</sub>)<sup>\u22121</sup>, so the derivative is \u2212sin \u03B8<sub>1</sub> cos \u03B8<sub>2</sub>/sin\u00B2\u03B8<sub>2</sub>.'],
      wrap:'<p>Contributions: 0.032 and 0.057, so ' + D + '<i>n</i> = 0.065 \u2192 0.07 and <b><i>n</i> = 1.52 \u00B1 0.07</b>. The same 1\u00B0 uncertainty matters more for the smaller angle.</p>' }
    ] },
  /* ================================ STAGE 4 ================================ */
  { name:'Percent error, percent difference and agreement',
    subtitle:'Is your result right? Compare it with an accepted value, or with another measurement, and use the uncertainty to decide whether they agree.',
    instr:'Percent answers may be rounded to two or three significant figures.',
    ruleTitle:'Percent error & percent difference', rule:COMP_RULE,
    doneMsg:'',
    items:[
    { tab:'% error', title:'Percent error',
      given:'<p>Experimental value: <span class="utm"><i>x</i><sub>exp</sub> = 9.76 m/s<sup>2</sup></span><br>Accepted value: <span class="utm"><i>x</i><sub>acc</sub> = 9.80 m/s<sup>2</sup></span></p>',
      fields:[
        num('%Error =', (9.76 - 9.8) / 9.8 * 100, { unit:'%', tol:0.025, traps:[ { v:(9.8 - 9.76) / 9.8 * 100, tol:0.025, msg:'Check the sign: it is experimental minus accepted, and 9.76 is below 9.80.' } ] }),
        ch('The negative sign tells you that the experimental value is\u2026', [['below','below the accepted value'],['above','above the accepted value'],['none','nothing; the sign does not matter']], 'below',
          { fb:{ above:'Experimental \u2212 accepted is negative, so the experimental value is smaller.', none:'The sign of a percent error is information: it shows which way the result is off.' } })
      ],
      hint:'Subtract the accepted value from the experimental value, then divide by the accepted value.',
      wrap:'<p>%Error = (9.76 \u2212 9.80)/9.80 \u00D7 100% = <b>\u22120.4%</b>: the result is 0.4% below the accepted value.</p>' },
    { tab:'% difference', title:'Percent difference',
      given:'<p>Two students measure the same length:<br><span class="utm"><i>x</i><sub>1</sub> = 4.52 m</span>,\u2003<span class="utm"><i>x</i><sub>2</sub> = 4.75 m</span></p>',
      fields:[
        num('%Difference =', 0.23 / 4.635 * 100, { unit:'%', tol:0.01, traps:[
          { v:0.23 / 4.52 * 100, msg:'Divide by the <b>average</b> of the two values, not by one of them: neither one is the \u201Ccorrect\u201D value.' },
          { v:0.23 / 4.75 * 100, msg:'Divide by the <b>average</b> of the two values, not by one of them.' },
          { v:-0.23 / 4.635 * 100, msg:'A percent difference uses the absolute value, so it is never negative.' } ] })
      ],
      hint:'The average of the two values is (4.52 + 4.75)/2 = 4.635 m.',
      wrap:'<p>%Difference = |4.52 \u2212 4.75|/4.635 \u00D7 100% = <b>5.0%</b>.</p>' },
    { tab:'Speed of sound', title:'Percent error: a result above the accepted value',
      given:'<p>A resonance-tube lab gives <span class="utm"><i>v</i> = 352 m/s</span>. The accepted value at the room\u2019s temperature is <span class="utm">343 m/s</span>.</p>',
      fields:[
        num('%Error =', 9 / 343 * 100, { unit:'%', tol:0.02, traps:[
          { v:-9 / 343 * 100, tol:0.02, msg:'Check the sign: experimental minus accepted is positive here.' },
          { v:9 / 352 * 100, tol:0.005, msg:'Divide by the <b>accepted</b> value, 343 m/s.' } ] })
      ],
      hint:'(352 \u2212 343)/343 \u00D7 100%.',
      wrap:'<p>%Error = (352 \u2212 343)/343 \u00D7 100% = <b>+2.6%</b>: the result is 2.6% above the accepted value.</p>' },
    { tab:'Agreement', title:'Does the result agree with the accepted value?',
      given:'<p>A pendulum lab gives <span class="utm"><i>g</i> = (9.62 \u00B1 0.15) m/s<sup>2</sup></span>. The accepted value is <span class="utm">9.80 m/s<sup>2</sup></span>.</p>',
      fields:[
        num('%Error =', (9.62 - 9.8) / 9.8 * 100, { unit:'%', tol:0.025, traps:[ { v:(9.8 - 9.62) / 9.8 * 100, tol:0.025, msg:'Check the sign: 9.62 is below 9.80.' } ] }),
        num('Size of the difference |<i>g</i> \u2212 9.80| =', 0.18, { unit:'m/s<sup>2</sup>', tol:1e-3 }),
        num('Largest value in the result\u2019s range, <i>g</i> + \u0394<i>g</i> =', 9.77, { unit:'m/s<sup>2</sup>', tol:1e-4 }),
        ch('Does the result agree with 9.80 m/s\u00B2 within its uncertainty?', [['yes','Yes'],['no','No']], 'no',
          { fb:{ yes:'The range is 9.47 to 9.77 m/s\u00B2, and 9.80 lies outside it: the difference (0.18) is larger than the uncertainty (0.15).' } })
      ],
      hint:'Compare the difference with the uncertainty, or check whether 9.80 lies between <i>g</i> \u2212 \u0394<i>g</i> and <i>g</i> + \u0394<i>g</i>.',
      wrap:'<p>The %error is only \u22121.8%, yet the result does <b>not</b> agree: 9.80 lies outside 9.47\u20139.77 m/s\u00B2. A small percent error does not guarantee agreement. Look for a systematic error, or an uncertainty that was underestimated.</p>' },
    { tab:'Two results', title:'Do two results agree?',
      given:'<p>The range of a projectile is predicted as <span class="utm"><i>R</i><sub>1</sub> = (13.8 \u00B1 0.7) m</span> and measured as <span class="utm"><i>R</i><sub>2</sub> = (14.6 \u00B1 0.5) m</span>.</p>',
      fields:[
        num('%Difference =', 0.8 / 14.2 * 100, { unit:'%', tol:0.01, traps:[ { v:0.8 / 13.8 * 100, msg:'Divide by the average of the two values, 14.2 m.' }, { v:0.8 / 14.6 * 100, msg:'Divide by the average of the two values, 14.2 m.' } ] }),
        num('Top of the first range, <i>R</i><sub>1</sub> + \u0394<i>R</i><sub>1</sub> =', 14.5, { unit:'m', tol:1e-4 }),
        num('Bottom of the second range, <i>R</i><sub>2</sub> \u2212 \u0394<i>R</i><sub>2</sub> =', 14.1, { unit:'m', tol:1e-4 }),
        ch('Do the two results agree?', [['yes','Yes: the ranges overlap'],['no','No: the ranges do not overlap']], 'yes',
          { fb:{ no:'The first range reaches up to 14.5 m and the second starts at 14.1 m, so they overlap between 14.1 and 14.5 m.' } })
      ],
      hint:'Write both ranges out: 13.1 to 14.5 m and 14.1 to 15.1 m.',
      wrap:'<p>The ranges 13.1\u201314.5 m and 14.1\u201315.1 m overlap, so the prediction and the measurement <b>agree</b>, even though they differ by 5.6%.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
