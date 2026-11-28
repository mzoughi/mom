/* =====================================================================
   DIMENSIONAL ANALYSIS AND UNIT CONVERSIONS  (dim-tut.js)
   Load after unc-tut-core.js.
   Stage 1: dimensions (M, L, T), checking equations, finding exponents
   Stage 2: unit conversions (conversion factors, prefixes, chains)
   Stage 3: units with powers and roots (areas, volumes, densities, square roots)
   Stage 4: arguments of trig, exponential and log functions
   ===================================================================== */
(function(){
'use strict';
var U = window.UTCore; if (!U) return;
var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
var DIMS = [['1','dimensionless'],['L','L'],['T','T'],['T-1','T\u207B\u00B9'],['L-1','L\u207B\u00B9'],['LT-1','L T\u207B\u00B9'],['LT-2','L T\u207B\u00B2'],
  ['MT-1','M T\u207B\u00B9'],['MT-2','M T\u207B\u00B2'],['MLT-1','M L T\u207B\u00B9'],['MLT-2','M L T\u207B\u00B2'],['ML2T-2','M L\u00B2 T\u207B\u00B2'],['ML-1T-2','M L\u207B\u00B9 T\u207B\u00B2'],['ML-3','M L\u207B\u00B3']];
function dim(prompt, ans, fb){ return ch(prompt, DIMS, ans, { fb:fb || {} }); }
var OK = [['ok','dimensionally consistent'],['no','NOT consistent']];
var D = '[', E = ']';
function d(x){ return '<span class="utm">[' + x + ']</span>'; }
var R = Math.PI / 180, MI = 1609.344;
var DIM_RULE =
  '<p>Every quantity has <b>dimensions</b> built from mass [M], length [L] and time [T] (plus current, temperature, \u2026).</p><ul>'
  + '<li>Velocity: [L T<sup>\u22121</sup>]. Acceleration: [L T<sup>\u22122</sup>]. Force = <i>ma</i>: [M L T<sup>\u22122</sup>].</li>'
  + '<li>Pure numbers (2, \u00BD, \u03C0) and angles in radians are <b>dimensionless</b>.</li>'
  + '<li>You can only add, subtract or equate quantities with the <b>same</b> dimensions.</li>'
  + '<li>Dimensions multiply and divide like algebra: [L]/[T]<sup>2</sup> = [L T<sup>\u22122</sup>].</li></ul>'
  + '<p>A consistent equation can still be wrong (a missing \u00BD), but an inconsistent one is <b>always</b> wrong.</p>';
var CONV_RULE =
  '<p>Multiply by <b>conversion factors equal to 1</b>, arranged so the unwanted units cancel:</p>'
  + EQ('72 ' + fr('km', 'h') + ' \u00D7 ' + fr('1000 m', '1 km') + ' \u00D7 ' + fr('1 h', '3600 s') + ' = 20 ' + fr('m', 's'))
  + '<ul><li>Write the units on every number and cancel them like algebra.</li>'
  + '<li>Prefixes: n = 10<sup>\u22129</sup>, \u00B5 = 10<sup>\u22126</sup>, m = 10<sup>\u22123</sup>, c = 10<sup>\u22122</sup>, k = 10<sup>3</sup>, M = 10<sup>6</sup>, G = 10<sup>9</sup>.</li>'
  + '<li>Sanity check: a bigger unit needs a smaller number.</li></ul>';
var POW_RULE =
  '<p>When a unit is raised to a power, <b>the conversion factor is raised to the same power</b>:</p>'
  + EQ('1 cm<sup>2</sup> = (10<sup>\u22122</sup> m)<sup>2</sup> = 10<sup>\u22124</sup> m<sup>2</sup>,\u20031 cm<sup>3</sup> = 10<sup>\u22126</sup> m<sup>3</sup>')
  + EQ('1 ' + fr('m', 's<sup>2</sup>') + ' = 1 ' + fr('m', 's<sup>2</sup>') + ' \u00D7 ' + fr('1 km', '1000 m') + ' \u00D7 (' + fr('3600 s', '1 h') + ')<sup>2</sup>')
  + '<ul><li>1 L = 1000 cm<sup>3</sup> = 10<sup>\u22123</sup> m<sup>3</sup>.</li>'
  + '<li>A <b>square root</b> halves the powers: ' + sq('m<sup>2</sup>') + ' = m, ' + sq('m/(m/s<sup>2</sup>)') + ' = ' + sq('s<sup>2</sup>') + ' = s.</li>'
  + '<li>Convert to SI <b>before</b> taking a root: \u221A(2500 mm\u00B2) = 50 mm = 0.050 m.</li></ul>';
var ARG_RULE =
  '<p>The argument of sin, cos, tan, <i>e</i><sup>( )</sup>, ln and log must be <b>dimensionless</b>. Their output is dimensionless too.</p><ul>'
  + '<li>cos(\u03C9<i>t</i>): [\u03C9] = T<sup>\u22121</sup>. sin(<i>kx</i> \u2212 \u03C9<i>t</i>): [<i>k</i>] = L<sup>\u22121</sup>.</li>'
  + '<li><i>e</i><sup>\u2212<i>t</i>/\u03C4</sup>: [\u03C4] = T. ln(<i>V</i>/<i>V</i><sub>0</sub>): a ratio of like quantities.</li>'
  + '<li><b>Units inside the argument must cancel</b>: convert ms to s (or s<sup>\u22121</sup> to ms<sup>\u22121</sup>) before multiplying.</li>'
  + '<li>Angles in formulas such as <i>s</i> = <i>r</i>\u03B8 and \u03C9 = 2\u03C0<i>f</i> are in <b>radians</b>. Only plug degrees into a calculator set to degrees.</li></ul>';

var TUT = {
  id:'d1', title:'Dimensional analysis and unit conversions',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Dimensions',
    subtitle:'What a quantity is made of: mass, length, time. Dimensions catch wrong equations before you plug in any numbers.',
    instr:'Choose from the lists. M = mass, L = length, T = time.',
    ruleTitle:'Dimensions', rule:DIM_RULE,
    doneMsg:'Dimensions done. Next: converting between units.',
    items:[
    { tab:'Building blocks', title:'Dimensions of common quantities',
      given:'<p>Build each from its definition.</p>',
      fields:[
        dim('Velocity, <i>v</i> = \u0394<i>x</i>/\u0394<i>t</i>', 'LT-1'),
        dim('Acceleration, <i>a</i> = \u0394<i>v</i>/\u0394<i>t</i>', 'LT-2', { 'LT-1':'Divide velocity by time once more.' }),
        dim('Force, <i>F</i> = <i>ma</i>', 'MLT-2'),
        dim('Kinetic energy, \u00BD<i>mv</i><sup>2</sup>', 'ML2T-2', { 'MLT-2':'v is squared: [L T\u207B\u00B9]\u00B2 = [L\u00B2 T\u207B\u00B2].' }),
        dim('Pressure, <i>P</i> = <i>F</i>/<i>A</i>', 'ML-1T-2', { 'MLT-2':'Divide by area, [L\u00B2].' }),
        dim('Density, \u03C1 = <i>m</i>/<i>V</i>', 'ML-3')
      ],
      hint:'Replace each quantity in the definition by its dimensions and simplify. Numbers such as \u00BD have no dimensions.',
      wrap:'<p>Energy, work (<i>Fd</i>) and <i>mgh</i> all come out as [M L\u00B2 T\u207B\u00B2]: they must, since they are added together in the energy equation.</p>' },
    { tab:'Check equations', title:'Is the equation consistent?',
      given:'<p><i>x</i>: position, <i>v</i>: velocity, <i>a</i>: acceleration, <i>t</i>: time.</p>',
      fields:[
        ch('<i>x</i> = <i>v</i><sub>0</sub><i>t</i> + \u00BD<i>at</i><sup>2</sup>', OK, 'ok', { fb:{ no:'Every term is [L]: [L T\u207B\u00B9][T] and [L T\u207B\u00B2][T\u00B2].' } }),
        ch('<i>v</i> = <i>v</i><sub>0</sub> + <i>at</i><sup>2</sup>', OK, 'no', { fb:{ ok:'[a][t\u00B2] = [L T\u207B\u00B2][T\u00B2] = [L], not a velocity.' } }),
        ch('<i>v</i><sup>2</sup> = <i>v</i><sub>0</sub><sup>2</sup> + 2<i>ax</i>', OK, 'ok'),
        ch('<i>x</i> = <i>vt</i><sup>2</sup>', OK, 'no', { fb:{ ok:'[L T\u207B\u00B9][T\u00B2] = [L T], not [L].' } }),
        ch('<i>t</i> = ' + sq('2<i>x</i>/<i>a</i>'), OK, 'ok', { fb:{ no:'[L]/[L T\u207B\u00B2] = [T\u00B2], and the square root gives [T].' } })
      ],
      hint:'Find the dimensions of each term separately. All terms must match.',
      wrap:'<p>Two of the five are impossible, without doing any experiment. Dimensional analysis is the fastest check of your algebra.</p>' },
    { tab:'Constants', title:'Dimensions of a constant',
      given:'<p>Constants in physical laws carry whatever dimensions make the equation consistent.</p>',
      fields:[
        dim('Spring constant <i>k</i> in <i>F</i> = \u2212<i>kx</i>', 'MT-2', { 'MLT-2':'Divide force by length: [M L T\u207B\u00B2]/[L].' }),
        dim('Drag coefficient <i>b</i> in <i>F</i> = \u2212<i>bv</i>', 'MT-1'),
        dim('<i>g</i> in <i>T</i> = 2\u03C0' + sq('<i>L</i>/<i>g</i>'), 'LT-2', { 'T':'Square both sides first: [T\u00B2] = [L]/[g].' })
      ],
      hint:'Solve for the constant, then substitute dimensions.',
      wrap:'<p>[<i>k</i>] = M T\u207B\u00B2, so the SI unit of <i>k</i> is kg/s\u00B2, which is the same as N/m.</p>' },
    { tab:'Exponents', title:'Finding a formula from dimensions',
      given:'<p>Suppose a pendulum\u2019s period depends on its length, the mass of the bob and <i>g</i>:</p><p class="utm"><i>T</i> = <i>C</i> <i>L</i><sup><i>a</i></sup> <i>m</i><sup><i>b</i></sup> <i>g</i><sup><i>c</i></sup></p><p><i>C</i> is a pure number. Match the powers of M, L and T on both sides.</p>',
      fields:[
        num('Power of M on the left is 0, so <i>b</i> =', 0, { atol:1e-3 }),
        num('Power of T: 1 = \u22122<i>c</i>, so <i>c</i> =', -0.5, { tol:1e-3, traps:[ { v:0.5, tol:1e-3, msg:'[g] = L T\u207B\u00B2, so <i>g<sup>c</sup></i> contributes T<sup>\u22122<i>c</i></sup>: 1 = \u22122<i>c</i>.' } ] }),
        num('Power of L: 0 = <i>a</i> + <i>c</i>, so <i>a</i> =', 0.5, { tol:1e-3 })
      ],
      hint:'Write the right side as M<sup><i>b</i></sup> L<sup><i>a</i>+<i>c</i></sup> T<sup>\u22122<i>c</i></sup> and match it to T<sup>1</sup>.',
      wrap:'<p><i>T</i> = <i>C</i>' + sq('<i>L</i>/<i>g</i>') + ', independent of the mass. Dimensions alone found the formula; only <i>C</i> = 2\u03C0 needs physics.</p>' }
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Unit conversions',
    subtitle:'Chain conversion factors equal to 1 so that unwanted units cancel.',
    instr:'Keep three or four significant figures. Scientific notation: type 4.7e-6.',
    ruleTitle:'Converting units', rule:CONV_RULE,
    doneMsg:'Conversions done. Next: the tricky ones, with squared, cubed and rooted units.',
    items:[
    { tab:'Prefixes', title:'Metric prefixes',
      given:'<p>Convert to the base SI unit.</p>',
      fields:[
        num('4.7 \u00B5F =', 4.7e-6, { unit:'F', traps:[ { v:4.7e-3, msg:'\u00B5 (micro) is 10\u207B\u2076; m (milli) is 10\u207B\u00B3.' }, { v:4.7e6, msg:'Check the sign of the exponent: a microfarad is much smaller than a farad.' } ] }),
        num('250 mA =', 0.25, { unit:'A', traps:[ { v:250000, msg:'1 mA = 10\u207B\u00B3 A: the number gets smaller.' } ] }),
        num('3.4 GHz =', 3.4e9, { unit:'Hz', traps:[ { v:3.4e6, msg:'G (giga) is 10\u2079; M (mega) is 10\u2076.' } ] }),
        num('0.052 km =', 52, { unit:'m' }),
        num('820 nm =', 8.2e-7, { unit:'m', traps:[ { v:8.2e-4, msg:'n (nano) is 10\u207B\u2079.' } ] })
      ],
      hint:'Replace the prefix with its power of ten.',
      wrap:'<p>4.7\u00D710\u207B\u2076 F, 0.250 A, 3.4\u00D710\u2079 Hz, 52 m, 8.2\u00D710\u207B\u2077 m.</p>' },
    { tab:'Speed', title:'A chain of factors',
      given:'<p class="utm">1 mi = 1609.344 m (exact),\u20031 h = 3600 s</p>',
      fields:[
        num('72 km/h =', 20, { unit:'m/s', traps:[ { v:259.2, msg:'You multiplied by 3600 instead of dividing: hours must cancel, so 1 h goes on top and 3600 s on the bottom.' }, { v:72 / 3.6 / 1000, msg:'km must cancel: put 1000 m on top and 1 km on the bottom.' } ] }),
        num('65 mi/h =', 65 * MI / 3600, { unit:'m/s' }),
        num('20 m/s =', 72, { unit:'km/h' }),
        num('3.5 h =', 12600, { unit:'s' })
      ],
      hint:'Write each factor as a fraction and cancel units diagonally.',
      wrap:'<p>A useful shortcut: 1 m/s = 3.6 km/h. 65 mi/h \u2248 29.1 m/s.</p>' },
    { tab:'Sanity', title:'Does the answer make sense?',
      given:'<p>A student converts and gets these results. Which are reasonable?</p>',
      fields:[
        ch('A car\u2019s speed: 30 m/s = 0.30 km/h', [['y','reasonable'],['n','not reasonable']], 'n', { fb:{ y:'A kilometre per hour is <i>smaller</i> than a metre per second, so the number must get <i>bigger</i>: 108 km/h.' } }),
        ch('A person\u2019s mass: 70 kg = 70 000 g', [['y','reasonable'],['n','not reasonable']], 'y'),
        ch('A table length: 1.5 m = 0.015 cm', [['y','reasonable'],['n','not reasonable']], 'n', { fb:{ y:'A centimetre is smaller than a metre: there must be more of them (150 cm).' } })
      ],
      hint:'Smaller unit \u2192 bigger number.',
      wrap:'<p>A two-second sanity check catches most inverted conversion factors.</p>' }
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'Powers and roots',
    subtitle:'When a unit is squared or cubed, so is its conversion factor. When you take a root, the units are rooted too.',
    instr:'Keep three or four significant figures. Scientific notation: type 1.5e-3.',
    ruleTitle:'Units with powers', rule:POW_RULE,
    doneMsg:'Powers and roots done. Last: what goes inside sin, e and log.',
    items:[
    { tab:'Areas', title:'Area and volume conversions',
      given:'<p class="utm">1 cm = 10<sup>\u22122</sup> m,\u20031 mm = 10<sup>\u22123</sup> m</p>',
      fields:[
        num('15 cm<sup>2</sup> =', 1.5e-3, { unit:'m<sup>2</sup>', traps:[ { v:0.15, msg:'1 cm\u00B2 = (10\u207B\u00B2 m)\u00B2 = 10\u207B\u2074 m\u00B2: square the factor too.' } ] }),
        num('250 cm<sup>3</sup> =', 2.5e-4, { unit:'m<sup>3</sup>', traps:[ { v:2.5, msg:'1 cm\u00B3 = (10\u207B\u00B2 m)\u00B3 = 10\u207B\u2076 m\u00B3: cube the factor.' }, { v:0.025, msg:'Cube the factor: 10\u207B\u2076, not 10\u207B\u2074.' } ] }),
        num('250 cm<sup>3</sup> =', 0.25, { unit:'L', traps:[ { v:250, msg:'1 L = 1000 cm\u00B3.' } ] }),
        num('3.0 km<sup>2</sup> =', 3e6, { unit:'m<sup>2</sup>', traps:[ { v:3000, msg:'1 km\u00B2 = (10\u00B3 m)\u00B2 = 10\u2076 m\u00B2.' } ] })
      ],
      hint:'Write the unit with its factor in parentheses, then apply the power: (10\u207B\u00B2 m)\u00B2.',
      wrap:'<p>A square centimetre is a square 1 cm on a side: it holds 10 000 of them in a square metre, not 100.</p>' },
    { tab:'Density', title:'Density: a cubed unit in the denominator',
      given:'<p>Aluminum has a density of <span class="utm">2.70 g/cm<sup>3</sup></span>.</p>',
      fields:[
        num('In kg/m<sup>3</sup>:', 2700, { unit:'kg/m<sup>3</sup>', traps:[ { v:2.7, msg:'Grams to kilograms divides by 1000, but cm\u00B3 to m\u00B3 multiplies by 10\u2076 (it is in the denominator).' }, { v:0.027, msg:'Cube the length factor: (100 cm/1 m)\u00B3 = 10\u2076.' }, { v:27, msg:'Cube the length factor: (100 cm/1 m)\u00B3 = 10\u2076.' } ] }),
        num('Mass of a 0.0040 m<sup>3</sup> block:', 10.8, { unit:'kg' })
      ],
      hint:'2.70 g/cm\u00B3 \u00D7 (1 kg/1000 g) \u00D7 (100 cm/1 m)\u00B3.',
      wrap:'<p>2700 kg/m\u00B3. Water is 1.00 g/cm\u00B3 = 1000 kg/m\u00B3: worth remembering as a check.</p>' },
    { tab:'Acceleration', title:'Mixed powers: s<sup>2</sup> in the denominator',
      given:'<p class="utm"><i>g</i> = 9.8 m/s<sup>2</sup></p>',
      fields:[
        num('In km/h<sup>2</sup>:', 9.8 * 3600 * 3600 / 1000, { unit:'km/h<sup>2</sup>', traps:[ { v:9.8 * 3.6, msg:'The time unit is squared: use (3600 s/1 h)\u00B2.' }, { v:9.8 * 3600 / 1000, msg:'The time unit is squared: use (3600 s/1 h)\u00B2.' } ] }),
        num('A spring constant of 50 N/m in N/cm:', 0.5, { unit:'N/cm', traps:[ { v:5000, msg:'There are 100 cm in a metre, so 1 N per metre is 0.01 N per centimetre.' } ] })
      ],
      hint:'9.8 m/s\u00B2 \u00D7 (1 km/1000 m) \u00D7 (3600 s/1 h)\u00B2.',
      wrap:'<p>1.27\u00D710\u2075 km/h\u00B2. A squared time unit means squaring 3600: forgetting it gives 35 km/h\u00B2, which is off by a factor of 3600.</p>' },
    { tab:'Roots', title:'Square roots and units',
      given:'<p>Evaluate each, keeping track of units.</p>',
      fields:[
        num('A square tile has area 2500 mm<sup>2</sup>. Its side, in metres:', 0.05, { unit:'m', traps:[ { v:Math.sqrt(2.5), msg:'2500 mm\u00B2 = 2500 \u00D7 10\u207B\u2076 m\u00B2, not 2.5 m\u00B2: square the factor before taking the root.' }, { v:50, msg:'That is in mm. Convert to metres.' } ] }),
        dim('Dimensions of ' + sq('<i>L</i>/<i>g</i>') + ':', 'T', { 'T-1':'[L]/[L T\u207B\u00B2] = [T\u00B2]; the root gives [T].' }),
        num('Period of a 0.80 m pendulum, <i>T</i> = 2\u03C0' + sq('<i>L</i>/<i>g</i>') + ' (<i>g</i> = 9.8 m/s\u00B2):', 2 * Math.PI * Math.sqrt(0.8 / 9.8), { unit:'s' }),
        dim('Dimensions of ' + sq('<i>k</i>/<i>m</i>') + ' (spring constant over mass):', 'T-1', { 'T':'[M T\u207B\u00B2]/[M] = [T\u207B\u00B2]; the root gives [T\u207B\u00B9]: an angular frequency.' }),
        num('Wave speed on a string, <i>v</i> = ' + sq('<i>F</i>/\u03BC') + ', with <i>F</i> = 50 N and \u03BC = 2.0 g/m:', Math.sqrt(50 / 0.002), { unit:'m/s', traps:[ { v:5, msg:'Convert \u03BC to SI first: 2.0 g/m = 0.0020 kg/m.' } ] })
      ],
      hint:['Convert to SI units before taking the root.', '\u221A(N/(kg/m)) = \u221A(kg\u00B7m/s\u00B2 \u00B7 m/kg) = \u221A(m\u00B2/s\u00B2) = m/s.'],
      wrap:'<p>0.050 m, 1.80 s, 158 m/s. Roots halve the powers of the units, which is why they must be in SI before you take them.</p>' }
    ] },
  /* ================================ STAGE 4 ================================ */
  { name:'Arguments of functions',
    subtitle:'sin, cos, e and log can only act on pure numbers. That fixes the units of the constants inside them.',
    instr:'Keep three or four significant figures.',
    ruleTitle:'Inside sin, e and log', rule:ARG_RULE,
    doneMsg:'',
    items:[
    { tab:'What is allowed?', title:'Which expressions make sense?',
      given:'<p><i>t</i>: time, <i>x</i>: position, <i>m</i>: mass, <i>V</i>, <i>V</i><sub>0</sub>: voltages.</p>',
      fields:[
        ch('sin(3 m)', [['y','meaningful'],['n','meaningless']], 'n', { fb:{ y:'The argument has units of length. Sine needs a pure number (an angle in radians).' } }),
        ch('ln(<i>V</i>/<i>V</i><sub>0</sub>)', [['y','meaningful'],['n','meaningless']], 'y'),
        ch('<i>e</i><sup><i>t</i></sup>', [['y','meaningful'],['n','meaningless']], 'n', { fb:{ y:'<i>t</i> has units of time. The exponent needs <i>t</i> divided by another time, as in <i>e</i><sup>\u2212<i>t</i>/\u03C4</sup>.' } }),
        ch('ln(5 kg)', [['y','meaningful'],['n','meaningless']], 'n', { fb:{ y:'The log of a quantity with units is not defined: only of a ratio, like ln(<i>m</i>/1 kg).' } })
      ],
      hint:'Ask: are the units inside the function cancelled?',
      wrap:'<p>A graph of ln(<i>V</i>) really means ln(<i>V</i>/1 V): the unit is hiding in the denominator.</p>' },
    { tab:'Constants', title:'Units of the constants inside',
      given:'<p>Each argument must be dimensionless.</p>',
      fields:[
        dim('\u03C9 in <i>x</i> = <i>A</i> cos(\u03C9<i>t</i>)', 'T-1'),
        dim('<i>k</i> in <i>y</i> = <i>A</i> sin(<i>kx</i> \u2212 \u03C9<i>t</i>)', 'L-1', { 'T-1':'k multiplies x, a length.' }),
        dim('\u03C4 in <i>N</i> = <i>N</i><sub>0</sub><i>e</i><sup>\u2212<i>t</i>/\u03C4</sup>', 'T'),
        dim('<i>b</i> in <i>x</i> = <i>A</i> <i>e</i><sup>\u2212<i>bt</i>/2<i>m</i></sup> cos(\u03C9<i>t</i>)', 'MT-1', { 'T-1':'The exponent is bt/2m: b must cancel both the time and the mass.' }),
        dim('<i>A</i> in <i>x</i> = <i>A</i> cos(\u03C9<i>t</i>)', 'L', { '1':'cos(\u03C9t) is a pure number, so A carries the units of x.' })
      ],
      hint:'Set [constant]\u00B7[variable] = dimensionless and solve.',
      wrap:'<p>The damping constant <i>b</i> has the units of the drag constant in <i>F</i> = \u2212<i>bv</i>, kg/s: the same <i>b</i>.</p>' },
    { tab:'Mixed units', title:'Units inside the argument must cancel',
      given:'<p>A sample decays as <i>N</i> = <i>N</i><sub>0</sub><i>e</i><sup>\u2212\u03BB<i>t</i></sup> with <span class="utm">\u03BB = 0.20 s<sup>\u22121</sup></span>. Find <i>N</i>/<i>N</i><sub>0</sub> at <span class="utm"><i>t</i> = 150 ms</span>.</p>',
      fields:[
        num('\u03BB<i>t</i> =', 0.03, { tol:2e-3, traps:[ { v:30, tol:2e-3, msg:'Convert 150 ms to 0.150 s first, so that s\u207B\u00B9 \u00D7 s cancels.' } ] }),
        num('<i>N</i>/<i>N</i><sub>0</sub> =', Math.exp(-0.03), { tol:1e-3, traps:[ { v:Math.exp(-30), tol:0.05, msg:'Convert ms to s before multiplying: \u03BBt = 0.030.' } ] })
      ],
      hint:'s\u207B\u00B9 \u00D7 ms does not cancel. Convert first.',
      wrap:'<p>\u03BB<i>t</i> = 0.030, so 97% remains. Without the conversion you would get <i>e</i><sup>\u221230</sup> \u2248 10\u207B\u00B9\u00B3: the sample would have vanished.</p>' },
    { tab:'Radians', title:'Angles in radians',
      given:'<p class="utm">\u03C0 rad = 180\u00B0</p>',
      fields:[
        num('Arc length <i>s</i> = <i>r</i>\u03B8 for <i>r</i> = 2.0 m and \u03B8 = 30\u00B0:', 2 * 30 * R, { unit:'m', traps:[ { v:60, tol:2e-3, msg:'s = r\u03B8 needs \u03B8 in radians: 30\u00B0 = 0.524 rad.' } ] }),
        num('\u03C9 = 2\u03C0<i>f</i> for <i>f</i> = 60 Hz:', 120 * Math.PI, { unit:'rad/s' }),
        num('Then cos(\u03C9<i>t</i>) at <i>t</i> = 2.0 ms:', Math.cos(120 * Math.PI * 0.002), { tol:2e-3, traps:[ { v:Math.cos(120 * Math.PI * 0.002 * R), tol:1e-4, msg:'\u03C9t = 0.754 is in radians. Set your calculator to radian mode.' }, { v:Math.cos(120 * Math.PI * 2), tol:5e-3, msg:'Convert 2.0 ms to 0.0020 s.' } ] })
      ],
      hint:'\u03C9t = (377 rad/s)(0.0020 s) = 0.754 rad.',
      wrap:'<p>1.05 m and cos(0.754 rad) = 0.729. A radian is a ratio of two lengths (arc/radius), which is why it is dimensionless.</p>' },
    { tab:'Logarithm', title:'A log with a unit conversion',
      given:'<p>Sound level: <span class="utm">\u03B2 = 10 log<sub>10</sub>(<i>I</i>/<i>I</i><sub>0</sub>)</span>, with <span class="utm"><i>I</i><sub>0</sub> = 1.0\u00D710<sup>\u221212</sup> W/m<sup>2</sup></span>. A meter reports <span class="utm"><i>I</i> = 3.2\u00D710<sup>\u22129</sup> W/cm<sup>2</sup></span>.</p>',
      fields:[
        num('<i>I</i> in W/m<sup>2</sup>:', 3.2e-5, { unit:'W/m<sup>2</sup>', traps:[ { v:3.2e-7, msg:'cm\u00B2 is in the denominator: 1 W/cm\u00B2 = 10\u2074 W/m\u00B2.' }, { v:3.2e-13, msg:'cm\u00B2 is in the denominator: 1 W/cm\u00B2 = 10\u2074 W/m\u00B2, so multiply.' } ] }),
        num('\u03B2 =', 10 * Math.log10(3.2e7), { unit:'dB', tol:1e-3, traps:[ { v:10 * Math.log10(3.2e3), tol:1e-3, msg:'Convert I to W/m\u00B2 before forming the ratio: the units must cancel.' } ] })
      ],
      hint:'1 W/cm\u00B2 \u00D7 (100 cm/1 m)\u00B2 = 10\u2074 W/m\u00B2.',
      wrap:'<p><i>I</i> = 3.2\u00D710\u207B\u2075 W/m\u00B2 and \u03B2 = 75 dB. Forgetting the conversion gives 35 dB: a 40 dB error, ten thousand times in intensity.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
