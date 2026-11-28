/* =====================================================================
   UNCERTAINTY TUTORIAL 1 — SIGNIFICANT FIGURES AND REPORTING RESULTS
   (unc-tut-t1.js)  Load after unc-tut-core.js.
   Stage 1: counting significant figures (zeros, scientific notation)
   Stage 2: calculating with measured numbers (Rules 1, 2, 3 and 5)
   Stage 3: reporting Z ± ΔZ (round the uncertainty, then the value)
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore; if (!U) return;
var thisq = window.utThisq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function rnd(prompt, ans, o){ o = o || {}; o.type = 'round'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
var SF = [['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6'],['amb','Ambiguous: it depends on how it was written']];
function cnt(numHTML, ans, fb, help){ return ch('How many significant figures does <span class="utm">' + numHTML + '</span> have?', SF, ans, { fb:fb || {}, miss:help || 'Not quite. Go through the digits one at a time and use the rule card.' }); }
var AMB = { amb:'This one is not ambiguous: it has a decimal point (or is in scientific notation), so every digit after the first nonzero digit is significant.' };
function mix(a, b){ var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

/* report pair: round the uncertainty, then the value */
function rep(Z, unit, rawZ, rawDZ, dz, z, o){
  o = o || {};
  return [
    rnd('Round the uncertainty: \u0394' + Z + ' =', dz, { role:'unc', raw:rawDZ, unit:unit, alt:o.altDZ, place:o.place, traps:o.trapsDZ }),
    rnd('Round the value to the same decimal place: ' + Z + ' =', z, { role:'val', raw:rawZ, unit:unit, alt:o.altZ, place:o.place, traps:o.trapsZ })
  ];
}
function digits(raw){
  var lead = U.leading(raw);
  return ch('The leading (first nonzero) digit of the uncertainty is ' + lead + '. How many significant figures should the uncertainty keep?',
    [['1','One'],['2','Two'],['3','Three']], lead === 1 ? '2' : '1',
    { fb: lead === 1
      ? { '1':'When the leading digit is a 1, keep two significant figures: rounding 0.0125 to 0.01 would change it by 20%.', '3':'Uncertainties keep one, or at most two, significant figures.' }
      : { '2':'Two digits are kept only when the leading digit is a 1. Here it is ' + lead + '.', '3':'Uncertainties keep one, or at most two, significant figures.' } });
}

var ZEROS_RULE =
  '<p><b>Zeros are significant except when they serve only as placeholders.</b></p><ul>'
  + '<li><b>Leading zeros</b> only locate the decimal point: 0.053 has <b>two</b> significant figures.</li>'
  + '<li><b>Zeros between nonzero digits</b> always count: 10.053 has <b>five</b>.</li>'
  + '<li><b>Trailing zeros after a decimal point</b> count: 2.500 has <b>four</b>. A trailing decimal point makes the zeros before it count: 120. has <b>three</b>.</li>'
  + '<li><b>Trailing zeros in a whole number with no decimal point</b> are ambiguous: 1300 could have two, three or four. Use scientific notation instead: 1.3\u00D710<sup>3</sup>, 1.30\u00D710<sup>3</sup> or 1.300\u00D710<sup>3</sup>.</li></ul>';

var CALC_RULE =
  '<p><b>Rule 1, \u00D7 and \u00F7:</b> keep as many <b>significant figures</b> as the least precise factor. 11.5\u00D72.1 = 24 (2.1 has two).</p>'
  + '<p><b>Rule 2, + and \u2212:</b> keep as many <b>decimal places</b> as the term with the fewest. 12.34 + 2.006 \u2212 8.9 = 5.4 (8.9 has one).</p>'
  + '<p><b>Rule 3, exact numbers:</b> counted or defined numbers (2, 1/3, 4 coins) and constants such as \u03C0 and <i>e</i> do not limit the result.</p>'
  + '<p><b>Rule 5, guard digits:</b> keep extra digits in intermediate steps and round only the final answer.</p>';

var REPORT_RULE =
  '<ul><li>The uncertainty decides how many figures are significant.</li>'
  + '<li>An uncertainty keeps <b>one</b> significant figure, or <b>two</b> when its leading digit is a <b>1</b>.</li></ul>'
  + '<p><b>Strategy.</b> (A) Round the uncertainty \u0394<i>Z</i> first. (B) Then round the value <i>Z</i> to the <b>same decimal place</b> as \u0394<i>Z</i>.</p>'
  + '<p>Example: <span class="utm">(2.3215 \u00B1 0.0125) cm \u2192 (2.322 \u00B1 0.013) cm</span></p>';

var TUT = {
  id:'t1', title:'Uncertainty Tutorial 1: Significant figures and reporting results',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Counting significant figures',
    subtitle:'Which digits in a number carry information, and which only hold a place? Four short sets, one rule each.',
    instr:'Use the rule card on the left. Answer every box, then check.',
    ruleTitle:'Rules for zeros', rule:ZEROS_RULE,
    doneMsg:'You can now count significant figures, including the tricky zeros. Next: how significant figures carry through a calculation.',
    items:[
    { tab:'Leading zeros', title:'Leading zeros',
      given:'<p>Each number below starts with zeros that sit before the first nonzero digit.</p>',
      fields:[
        cnt('0.053', '2', { '3':'The zero after the decimal point only locates the decimal point. It is a placeholder.', '4':'Neither zero counts: both only locate the decimal point.' }),
        cnt('0.0072', '2', { '3':'All three zeros are placeholders.', '4':'All three zeros are placeholders.', '5':'All three zeros are placeholders.' }),
        cnt('0.000910', '3', mix(AMB, { '2':'The final zero comes after a nonzero digit <i>and</i> after the decimal point, so it is significant: 9, 1 and 0.', '6':'The four leading zeros are placeholders.' }))
      ],
      hint:'Start counting at the first nonzero digit. Zeros to its left only show where the decimal point is.',
      wrap:'<p>0.053 \u2192 2, 0.0072 \u2192 2, 0.000910 \u2192 3. In scientific notation the placeholders disappear: 5.3\u00D710<sup>\u22122</sup>, 7.2\u00D710<sup>\u22123</sup>, 9.10\u00D710<sup>\u22124</sup>.</p>' },
    { tab:'Zeros inside', title:'Zeros between nonzero digits',
      given:'<p>Each number has zeros trapped between nonzero digits.</p>',
      fields:[
        cnt('10.053', '5', { '2':'These zeros are not placeholders: they sit between nonzero digits, so they are measured digits.', '3':'Both zeros sit between nonzero digits, so both count.', '4':'Both zeros sit between nonzero digits, so both count.' }),
        cnt('4002', '4', { '2':'Zeros between nonzero digits always count.', amb:'There are no trailing zeros here, so nothing is ambiguous.' }),
        cnt('1.0305', '5', { '3':'Both zeros sit between nonzero digits, so both count.', '4':'Both zeros sit between nonzero digits, so both count.' })
      ],
      hint:'A zero with nonzero digits on both sides is always significant.',
      wrap:'<p>10.053 \u2192 5, 4002 \u2192 4, 1.0305 \u2192 5. A zero between two measured digits was itself measured.</p>' },
    { tab:'Trailing zeros', title:'Trailing zeros with a decimal point',
      given:'<p>Each number ends in zeros, and each has a decimal point. Note the decimal point at the end of <span class="utm">120.</span></p>',
      fields:[
        cnt('2.500', '4', mix(AMB, { '2':'Trailing zeros after a decimal point are significant: whoever wrote 2.500 measured to the thousandths.' })),
        cnt('0.004070', '4', mix(AMB, { '3':'The final zero is significant (it follows the decimal point and a nonzero digit).', '6':'The three leading zeros are placeholders.' })),
        cnt('120.', '3', { '2':'The decimal point at the end means the zero was measured: 120. has three significant figures.', amb:'The trailing decimal point removes the ambiguity.' })
      ],
      hint:'Trailing zeros count when the number has a decimal point. They were written on purpose.',
      wrap:'<p>2.500 \u2192 4, 0.004070 \u2192 4, 120. \u2192 3. Writing 2.500 instead of 2.5 tells the reader the measurement was ten times more precise.</p>' },
    { tab:'No decimal point', title:'Trailing zeros without a decimal point',
      given:'<p>A number such as <span class="utm">1300</span> may have been measured to the nearest 100, 10 or 1.</p><p>Type scientific notation as <span class="utm">1.3e3</span> or <span class="utm">1.3\u00D710^3</span>.</p>',
      fields:[
        cnt('1300', 'amb', { '2':'It could have two, but the zeros might also have been measured. Without a decimal point you cannot tell.', '3':'It could have three, but you cannot tell from how it is written.', '4':'It could have four, but the zeros might only be placeholders.' }),
        cnt('1.30\u00D710<sup>3</sup>', '3', mix(AMB, { '2':'The zero after 1.3 is written on purpose, so it is significant.' })),
        rnd('Write 1300 in scientific notation so that it clearly has <b>three</b> significant figures:', '1.30e3',
          { sci:true, role:'sf', why:'Three significant figures means three digits in front of the power of ten: 1.30.', place:1,
            traps:[ { s:'1.3e3', msg:'1.3\u00D710<sup>3</sup> has only two significant figures. Keep the zero: 1.30.' }, { s:'1.300e3', msg:'That has four significant figures. Three means 1.30.' } ] }),
        rnd('Write 0.00450 in scientific notation, keeping all of its significant figures:', '4.50e-3',
          { sci:true, role:'sf', why:'0.00450 has three significant figures (4, 5 and the final 0).', place:-5,
            traps:[ { s:'4.5e-3', msg:'The final zero in 0.00450 is significant, so keep it: 4.50.' }, { v:4.5e3, msg:'Check the sign of the exponent: 0.00450 is less than 1.' } ] })
      ],
      hint:['Ask: could the zeros at the end be just placeholders? If you cannot tell, the number is ambiguous.', 'In scientific notation, every digit in front of the \u00D710<sup>n</sup> is significant.'],
      wrap:'<p>1300 is ambiguous. 1.30\u00D710<sup>3</sup> has three. Scientific notation is the clearest way to show which zeros were measured (Rule 4).</p>' }
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Calculating with measured numbers',
    subtitle:'A calculator gives many digits, but your result is only as good as the numbers you put in. Report each result with the right number of digits.',
    instr:'Type each result rounded the way you would report it. Steps marked \u201Cunrounded\u201D want the full calculator value.',
    ruleTitle:'Rules for manipulating numbers', rule:CALC_RULE,
    doneMsg:'You can now carry significant figures through calculations. Next: reporting a result together with its uncertainty.',
    items:[
    { tab:'\u00D7 and \u00F7', title:'Multiplying and dividing (Rule 1)',
      given:'<p>All the numbers below are measured values.</p>',
      fields:[
        rnd('<span class="utm">11.5 \u00D7 2.1 =</span>', '24', { raw:24.15, role:'sf', why:'2.1 has only two significant figures, so the product keeps two.' }),
        rnd('<span class="utm">11.5 \u00F7 2.1 =</span>', '5.5', { raw:11.5/2.1, role:'sf', why:'2.1 has only two significant figures, so the quotient keeps two.' }),
        rnd('<span class="utm">0.0250 \u00D7 4.123 =</span>', '0.103', { raw:0.0250*4.123, role:'sf', why:'0.0250 has three significant figures (its trailing zero counts; its leading zeros do not), so keep three.',
          traps:[ { s:'0.10', msg:'You treated 0.0250 as having two significant figures. Its trailing zero is significant, so it has three.' } ] })
      ],
      hint:'Count the significant figures in each factor. The answer keeps the smaller count.',
      wrap:'<p>24, 5.5 and 0.103. With \u00D7 and \u00F7, count <b>significant figures</b>.</p>' },
    { tab:'+ and \u2212', title:'Adding and subtracting (Rule 2)',
      given:'<p>All the numbers below are measured values.</p>',
      fields:[
        rnd('<span class="utm">12.34 + 2.006 \u2212 8.9 =</span>', '5.4', { raw:12.34 + 2.006 - 8.9, role:'sf', why:'8.9 has only one decimal place, so the result keeps one decimal place.' }),
        rnd('<span class="utm">105.3 \u2212 4.62 =</span>', '100.7', { raw:105.3 - 4.62, role:'sf', why:'105.3 has one decimal place, so keep one decimal place.',
          traps:[ { s:'101', msg:'That uses the significant-figure rule, which is for \u00D7 and \u00F7. For + and \u2212, count <b>decimal places</b>: 105.3 has one, so keep one.' } ] }),
        rnd('<span class="utm">1.256 + 0.07 =</span>', '1.33', { raw:1.256 + 0.07, role:'sf', why:'0.07 has two decimal places, so the sum keeps two.',
          traps:[ { s:'1.3', msg:'0.07 has only one significant figure, but two decimal places. For a sum, count decimal places.' }, { s:'1', msg:'0.07 has only one significant figure, but two decimal places. For a sum, count decimal places.' } ] })
      ],
      hint:'Line the numbers up at the decimal point. The answer cannot go further to the right than the least precise number.',
      wrap:'<p>5.4, 100.7 and 1.33. With + and \u2212, count <b>decimal places</b>. 100.7 has four significant figures even though 4.62 has three.</p>' },
    { tab:'Exact numbers', title:'Exact numbers and constants (Rule 3)',
      given:'<p>Only the numbers with units, and 4.56, were measured.</p>',
      fields:[
        rnd('<span class="utm">(1/3)(4.56\u03C0) =</span>', '4.78', { raw:4.56*Math.PI/3, role:'sf', why:'Only 4.56 was measured (three significant figures). 1/3 and \u03C0 do not limit the result.',
          traps:[ { s:'5', msg:'1/3 is exact. It is not a one-significant-figure number.' } ] }),
        rnd('Circumference of a circle of radius 0.250 m: <span class="utm">2\u03C0(0.250 m) =</span>', '1.57', { unit:'m', raw:2*Math.PI*0.25, role:'sf', why:'The radius has three significant figures; 2 and \u03C0 are exact.' }),
        rnd('Four identical coins, each of mass 2.15 g. Total: <span class="utm">4 \u00D7 2.15 g =</span>', '8.60', { unit:'g', raw:8.6, role:'sf', why:'4 is a count, so it is exact. Keep three significant figures, like 2.15.',
          traps:[ { s:'9', msg:'The 4 was counted, not measured, so it does not limit the result.' } ] })
      ],
      hint:'Ask of each number: was it measured? Counted numbers, defined numbers and constants such as \u03C0 are exact.',
      wrap:'<p>4.78, 1.57 m and 8.60 g. Exact numbers never limit the significant figures of a result.</p>' },
    { tab:'Guard digits', title:'Rounding only at the end (Rule 5)',
      given:'<p>Evaluate <span class="utm">(12.34 \u2212 2.1) \u00D7 3.15</span>, where all three numbers are measured.</p>',
      fields:[
        num('The difference <span class="utm">12.34 \u2212 2.1</span>, unrounded:', 10.24, { tol:1e-4 }),
        ch('By Rule 2 this difference is good to one decimal place (10.2). How many significant figures is that?', [['2','2'],['3','3'],['4','4']], '3',
          { fb:{ '4':'10.24 has four digits, but by Rule 2 the difference is only good to one decimal place: 10.2, which is three significant figures.', '2':'10.2 has three significant figures.' } }),
        rnd('Final result. Multiply the <b>unrounded</b> difference by 3.15, then round once:', '32.3', { raw:10.24*3.15, role:'sf', why:'The difference (three significant figures) and 3.15 (three) both have three, so keep three.',
          traps:[ { v:32.1, msg:'That comes from rounding the difference to 10.2 first. Rule 5: keep the extra digits (10.24) through the steps, and round only the final answer.' },
                  { s:'32.13', msg:'That comes from rounding the difference to 10.2 first, and has too many digits. Use 10.24, then round once.' } ] })
      ],
      hint:['Work out the difference first, but keep all its digits.', 'Rule 2 sets how many significant figures the difference carries; Rule 1 then sets the product\u2019s.'],
      wrap:'<p>10.24 \u00D7 3.15 = 32.256 \u2192 <b>32.3</b>. Rounding early gives 10.2 \u00D7 3.15 = 32.13 \u2192 32.1: the last digit changes. Rounding only once avoids that error.</p>' }
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'Reporting Z \u00B1 \u0394Z',
    subtitle:'Six results from a lab, each written with far too many digits. Rewrite each one correctly: the uncertainty first, then the value.',
    instr:'Decide how many significant figures the uncertainty keeps, round the uncertainty, then round the value to match it.',
    ruleTitle:'Basics of uncertainty', rule:REPORT_RULE,
    doneMsg:'',
    items:[
    { tab:'(a)', title:'Result (a)', given:'<p class="utm"><i>L</i> = (9.625 \u00B1 0.0225) cm</p>',
      fields:[ digits(0.0225) ].concat(rep('<i>L</i>', 'cm', 9.625, 0.0225, '0.02', '9.63', { altZ:['9.62'] })),
      hint:'The uncertainty 0.0225 starts with a 2. Round it first; its last digit sets the precision of the value.',
      wrap:'<p><span class="utm"><i>L</i> = (9.63 \u00B1 0.02) cm</span>: two decimal places, like the uncertainty. (Because 9.625 ends exactly in a 5, rounding to 9.62 is also accepted.)</p>' },
    { tab:'(b)', title:'Result (b)', given:'<p class="utm"><i>L</i> = (2.3215 \u00B1 0.0125) cm</p>',
      fields:[ digits(0.0125) ].concat(rep('<i>L</i>', 'cm', 2.3215, 0.0125, '0.013', '2.322', { altDZ:['0.012'],
        trapsDZ:[ { s:'0.01', msg:'The leading digit is a 1, so keep <b>two</b> significant figures: rounding to 0.01 would change the uncertainty by 20%.' } ] })),
      hint:'The leading digit of 0.0125 is a 1, so this is the two-digit case.',
      wrap:'<p><span class="utm"><i>L</i> = (2.322 \u00B1 0.013) cm</span>: three decimal places, like the uncertainty. (0.0125 ends exactly in a 5, so 0.012 is also accepted.)</p>' },
    { tab:'(c)', title:'Result (c)', given:'<p class="utm"><i>L</i> = (29.625 \u00B1 2.345) cm</p>',
      fields:[ digits(2.345) ].concat(rep('<i>L</i>', 'cm', 29.625, 2.345, '2', '30')),
      hint:'The uncertainty becomes a whole number, so the value is rounded to the nearest one.',
      wrap:'<p><span class="utm"><i>L</i> = (30 \u00B1 2) cm</span>. Rounding 29.625 to the ones place gives 30: here the zero is significant, because the uncertainty is in the ones place.</p>' },
    { tab:'(d)', title:'Result (d)', given:'<p class="utm"><i>L</i> = (74 \u00B1 7.136) cm</p>',
      fields:[ digits(7.136) ].concat(rep('<i>L</i>', 'cm', 74, 7.136, '7', '74')),
      hint:'Sometimes the value is already fine and only the uncertainty needs work.',
      wrap:'<p><span class="utm"><i>L</i> = (74 \u00B1 7) cm</span>. Quoting 7.136 would claim the uncertainty itself is known to 1 part in 7000.</p>' },
    { tab:'(e)', title:'Result (e)', given:'<p class="utm"><i>L</i> = (84.26351 \u00B1 3) cm</p>',
      fields:[ digits(3) ].concat(rep('<i>L</i>', 'cm', 84.26351, 3, '3', '84')),
      hint:'The uncertainty is already rounded. Which place is its last digit in?',
      wrap:'<p><span class="utm"><i>L</i> = (84 \u00B1 3) cm</span>. Digits beyond the uncertainty are noise, not information.</p>' },
    { tab:'(f)', title:'Result (f)', given:'<p class="utm"><i>L</i> = (2384.26351 \u00B1 35.234) cm</p>',
      fields:[ digits(35.234) ].concat(rep('<i>L</i>', 'cm', 2384.26351, 35.234, '40', '2380', { place:1,
        trapsDZ:[ { s:'35', msg:'35 has two significant figures. The leading digit is 3, so keep one: round to the nearest ten.' } ],
        trapsZ:[ { s:'2384', msg:'The uncertainty (40) is in the tens place, so round the value to the nearest ten.' } ] })),
      hint:'One significant figure of 35.234 is in the tens place.',
      wrap:'<p><span class="utm"><i>L</i> = (2380 \u00B1 40) cm</span>, or more clearly <span class="utm">(2.38 \u00B1 0.04)\u00D710<sup>3</sup> cm</span>. The final zeros are placeholders, which scientific notation makes obvious.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
