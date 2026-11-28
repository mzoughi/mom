/* =====================================================================
   UNCERTAINTY TUTORIAL 5 — THE DIGITAL MULTIMETER
   (unc-tut-t5.js)  Load after unc-tut-core.js.
   Stage 1: the display and the range (counts, resolution, OL, best range)
   Stage 2: uncertainty from the specification sheet, ±(% rdg + n dgt)
   Stage 3: how the range changes the uncertainty
   Stage 4: using real numbers (another meter's manual, a fluctuating
            reading, Ohm's law with two meter readings)
   The meter and its specifications match the multimeter SIM
   (emeasurement-multimeter): a 3½-digit, 1999-count meter.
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
    rnd('Report: round the reading to the same decimal place, ' + Z + ' =', z, { role:'val', raw:rawZ, unit:unit, alt:o.altZ, place:o.place, traps:o.trapsZ })
  ];
}
var D = '\u0394', OM = '\u03A9', MU = '\u00B5';
var QUAD = 'Independent sources of uncertainty combine <b>in quadrature</b>: square, add, square root.';
function q(){ return thisq; }

/* =====================================================================
   THE METER — same ranges and specifications as the multimeter SIM
   range = [label, full scale, unit shown, resolution (base units), % of reading, digits]
   ===================================================================== */
var FUN = {
  'V=':{ name:'DC Voltage', sym:'V\u2393', unit:'V', tag:'DC', rng:[['200m',0.2,'mV',1e-4,0.4,2],['2',2,'V',1e-3,0.4,2],['20',20,'V',1e-2,0.7,2],['200',200,'V',0.1,1.0,2],['1000',1000,'V',1,1.1,2]] },
  'V~':{ name:'AC Voltage', sym:'V~', unit:'V', tag:'AC', rng:[['2',2,'V',1e-3,0.8,5],['20',20,'V',1e-2,0.8,5],['200',200,'V',0.1,0.8,5],['700',700,'V',1,1.2,5]] },
  'A=':{ name:'DC Current', sym:'A\u2393', unit:'A', tag:'DC', rng:[['2m',2e-3,'mA',1e-6,0.8,2],['20m',2e-2,'mA',1e-5,0.8,2],['200m',0.2,'mA',1e-4,1.2,2],['10',10,'A',1e-2,2.0,5]] },
  'Ohm':{ name:'Resistance', sym:OM, unit:OM, tag:'', rng:[['200',200,OM,0.1,0.7,3],['2k',2e3,'k'+OM,1,0.7,2],['20k',2e4,'k'+OM,10,1.0,2],['200k',2e5,'k'+OM,100,1.0,2],['2M',2e6,'M'+OM,1e3,1.0,2],['20M',2e7,'M'+OM,1e4,2.2,4]] },
  'F':{ name:'Capacitance', sym:'F', unit:'F', tag:'', rng:[['2n',2e-9,'nF',1e-12,4.0,3],['20n',2e-8,'nF',1e-11,4.0,3],['200n',2e-7,'nF',1e-10,4.0,3],['2'+MU,2e-6,MU+'F',1e-9,4.0,3],['20'+MU,2e-5,MU+'F',1e-8,4.0,3],['200'+MU,2e-4,MU+'F',1e-7,5.0,5]] }
};
var PREF = { 'p':1e-12, 'n':1e-9, '\u00B5':1e-6, 'm':1e-3, 'k':1e3, 'M':1e6 };
function pre(R){ return R[2].length > 1 && PREF[R[2].charAt(0)] ? PREF[R[2].charAt(0)] : 1; }
function resText(R){ var r = R[3] / pre(R); return String(Number(r.toPrecision(3))) + ' ' + R[2]; }
function rngText(f, R){ return R[0].replace(/^([0-9.]+)(.*)$/, '$1 $2') + FUN[f].unit; }
/* what the display shows for value x (base units) on range R */
function reading(R, x){
  x = Math.abs(x);
  var lim = Math.min(R[1], 1999 * R[3]);
  if (x > lim + R[3] / 2) return { ol:true, text:'OL' };
  var p = pre(R), res = R[3] / p, dec = Math.max(0, Math.round(-Math.log(res) / Math.LN10)), cnt = Math.round(x / R[3] + 1e-9);
  return { ol:false, text:(cnt * R[3] / p).toFixed(dec), shown:cnt * R[3] / p, res:res, unit:R[2] };
}
/* uncertainty of a reading, in the display's units */
function unc(R, x){ var r = reading(R, x); return R[4] / 100 * r.shown + R[5] * r.res; }

/* ---------- a one-time style block for the meter widget ---------- */
function injectStyle(){
  if (document.getElementById('utmmStyle')) return;
  var s = document.createElement('style'); s.id = 'utmmStyle';
  s.textContent = '.utmmrow{display:flex;flex-wrap:wrap;gap:4px;align-items:center}'
    + '.utmmrow .utmmlab{font-size:.8em;color:var(--ut-muted);margin-right:4px}'
    + '.utmmbtn{background:var(--ut-bg);color:var(--ut-text);border:1px solid var(--ut-line);border-radius:3px;padding:5px 9px;min-height:34px;min-width:44px;cursor:pointer;font-family:var(--ut-math);font-size:.92em}'
    + '.utmmbtn[aria-pressed=true]{background:var(--ut-accent);color:#1a1f24;border-color:var(--ut-accent);font-weight:700}'
    + '.utmmspec{overflow-x:auto}.utmmspec table{border-collapse:collapse;font-size:.82em;width:100%}'
    + '.utmmspec th,.utmmspec td{border:1px solid var(--ut-line);padding:3px 6px;text-align:left;white-space:nowrap}'
    + '.utmmspec th{color:var(--ut-info);font-weight:600}.utmmspec tr.utmmcur td{background:rgba(242,184,75,.16);font-weight:600}'
    + '.utmmman{background:#fbfaf4;color:#1d232a;border:1px solid #c9c4b0;border-radius:3px;padding:8px 10px;font-family:Georgia,serif;font-size:.9em}'
    + '.utmmman table{border-collapse:collapse;margin-top:4px}.utmmman th,.utmmman td{border:1px solid #9a9480;padding:2px 7px;text-align:left;color:#1d232a;font-family:Georgia,serif}'
    + '.utmmman h5{margin:0 0 4px;font-size:1em}';
  document.head.appendChild(s);
}
/* ---------- the LCD ---------- */
function lcdSVG(f, R, r, flick){
  var tag = FUN[f].tag, rt = R ? rngText(f, R) + ' range' : '';
  var al = r.ol ? 'Display shows OL, overload, on the ' + rt : 'Display reads ' + r.text + ' ' + r.unit + ' on the ' + rt;
  return '<svg viewBox="0 0 300 112" role="img" aria-label="' + U.esc(al + (flick ? '. ' + flick : '')) + '">'
    + '<rect x="2" y="2" width="296" height="108" rx="14" fill="#f2c230" stroke="#333" stroke-width="1.5"/>'
    + '<rect class="utlcdbg" x="14" y="12" width="272" height="88" rx="8"/>'
    + '<text class="utlcdtx" x="26" y="30" font-size="12" font-weight="400">' + FUN[f].name.toUpperCase() + ' \u00B7 ' + U.esc(rt) + '</text>'
    + (tag ? '<text class="utlcdtx" x="26" y="88" font-size="15">' + tag + '</text>' : '')
    + '<text class="utlcdtx" data-mm="tx" x="' + (r.ol ? 200 : 222) + '" y="84" text-anchor="end" font-size="50">' + r.text + '</text>'
    + (r.ol ? '' : '<text class="utlcdtx" x="230" y="84" font-size="20">' + r.unit + '</text>')
    + '</svg>';
}
function specHTML(f, cur){
  var F = FUN[f], h = '<div class="utmmspec"><table><caption class="utsr">Specifications for ' + F.name + '</caption><thead><tr><th scope="col">Range</th><th scope="col">Resolution</th><th scope="col">Accuracy</th></tr></thead><tbody>';
  F.rng.forEach(function(R, i){
    h += '<tr' + (i === cur ? ' class="utmmcur"' : '') + '><td>' + rngText(f, R) + '</td><td>' + resText(R) + '</td><td>\u00B1(' + R[4].toFixed(1) + '% rdg + ' + R[5] + ' dgt)</td></tr>';
  });
  return h + '</tbody></table></div>';
}
/* cfg: { f, x, start, fixed, flick:[values], note } */
function meter(cfg){
  return function(){
    var u = 'utMm' + q() + '_' + (++MMN);
    var h = '<div data-mm="lcd"></div>';
    if (!cfg.fixed) {
      h += '<div class="utmmrow" role="group" aria-label="Range (dial position)"><span class="utmmlab">Range:</span>';
      FUN[cfg.f].rng.forEach(function(R, i){ h += '<button type="button" class="utmmbtn" data-r="' + i + '" aria-pressed="false" aria-label="' + U.esc(rngText(cfg.f, R)) + ' range">' + R[0] + '</button>'; });
      h += '</div>';
    }
    h += '<div class="utmmrow"><button type="button" class="utbtn" data-mm="sb" aria-expanded="false" aria-controls="' + u + 'S">Show the specifications (' + FUN[cfg.f].name + ')</button></div>'
      + '<div id="' + u + 'S" data-mm="spec" style="display:none"></div>'
      + (cfg.note ? '<p class="utfigcap">' + cfg.note + '</p>' : '');
    return h;
  };
}
function meterInit(cfg){
  return function(el, api){
    injectStyle();
    var st = api.st; if (st.r === undefined) st.r = cfg.start;
    var lcd = el.querySelector('[data-mm=lcd]'), spec = el.querySelector('[data-mm=spec]'), sb = el.querySelector('[data-mm=sb]');
    var btns = el.querySelectorAll('.utmmbtn');
    function draw(){
      var R = FUN[cfg.f].rng[st.r], r = reading(R, cfg.x);
      lcd.innerHTML = lcdSVG(cfg.f, R, r, cfg.flick ? 'The last digit keeps changing.' : '');
      for (var i=0; i<btns.length; i++) btns[i].setAttribute('aria-pressed', +btns[i].getAttribute('data-r') === st.r ? 'true' : 'false');
      spec.innerHTML = specHTML(cfg.f, st.r);
      return { R:R, r:r };
    }
    draw();
    if (st.spec) { spec.style.display = 'block'; sb.setAttribute('aria-expanded', 'true'); sb.textContent = 'Hide the specifications'; }
    sb.addEventListener('click', function(){ st.spec = !st.spec; spec.style.display = st.spec ? 'block' : 'none'; sb.setAttribute('aria-expanded', st.spec ? 'true' : 'false');
      sb.textContent = st.spec ? 'Hide the specifications' : 'Show the specifications (' + FUN[cfg.f].name + ')'; });
    for (var i=0; i<btns.length; i++) btns[i].addEventListener('click', function(){
      st.r = +this.getAttribute('data-r'); var o = draw();
      api.say(rngText(cfg.f, o.R) + ' range: ' + (o.r.ol ? 'OL, overload.' : 'the display reads ' + o.r.text + ' ' + o.r.unit + ', resolution ' + resText(o.R) + '.'));
    });
    if (cfg.flick && !api.calm) {
      var k = 0; api.every(600, function(){ var t = el.querySelector('[data-mm=tx]'); if (!t) return; k = (k + 1) % cfg.flick.length; t.textContent = cfg.flick[k]; });
    }
  };
}
var MMN = 0;
function M(cfg){ return { fig:meter(cfg), figInit:meterInit(cfg) }; }
function mix(a, b){ for (var k in b) a[k] = b[k]; return a; }

/* =====================================================================
   NUMBERS USED BELOW (computed from the specifications)
   ===================================================================== */
var V20 = FUN['V='].rng[2], V2 = FUN['V='].rng[1], V200 = FUN['V='].rng[3], V200m = FUN['V='].rng[0];
var R2k = FUN.Ohm.rng[1], A200m = FUN['A='].rng[2], A20m = FUN['A='].rng[1], AC200 = FUN['V~'].rng[2], C20u = FUN.F.rng[4];
var d1247 = unc(V20, 12.47), d1500 = unc(R2k, 1500), d142 = unc(A200m, 0.142), d1203 = unc(AC200, 120.3), d47 = unc(C20u, 4.7e-6);
var a2 = unc(V2, 1.234), a20 = unc(V20, 1.234), a200 = unc(V200, 1.234), dTc = unc(V200m, 0.0873);
var dV = unc(V20, 5.03), dI = unc(A20m, 0.0183), Rv = 5.03 / 0.0183, relR = Math.sqrt(Math.pow(dV / 5.03, 2) + Math.pow(dI / 18.3, 2));
var dB = 0.005 * 5.03 + 3 * 0.001;
var dFl = 0.025, dTot = Math.sqrt(d1247 * d1247 + dFl * dFl);

/* =====================================================================
   RULE CARDS
   ===================================================================== */
var DISP_RULE =
  '<ul><li>A <b>3\u00BD-digit</b> meter counts up to <b>1999</b>: a leading \u201C1\u201D (the half digit) and three full digits.</li>'
  + '<li>Each range shows up to (just under) its full scale. The <b>resolution</b> (one digit, \u201Cdgt\u201D) is the full scale \u00F7 2000: 20 V \u2192 0.01 V.</li>'
  + '<li>A value above the range shows <b>OL</b> (overload).</li>'
  + '<li>The most precise reading comes from the <b>smallest range that does not overload</b>.</li></ul>';
var SPEC_RULE =
  '<p>The manual gives the accuracy of each range as</p>'
  + EQ('\u00B1(<i>p</i>% of reading + <i>n</i> digits)')
  + EQ(D + '<i>x</i> = ' + fr('<i>p</i>', '100') + '\u00B7<i>x</i> + <i>n</i>\u00B7(resolution)')
  + '<p>Example: 32.00 V on a range with \u00B1(2.5% + 3 dgt) and resolution 0.01 V: 0.025 \u00D7 32.00 + 3 \u00D7 0.01 = 0.83 \u2192 \u00B10.8 V.</p>'
  + '<p>The two terms <b>add directly</b>: they are both parts of one specification, not independent sources. Then round as usual: one significant figure, two if it starts with 1.</p>';
var RANGE_RULE = SPEC_RULE + '<p>The <b>% term</b> follows the reading; the <b>digit term</b> follows the range. On a range much bigger than the reading, the digit term takes over.</p>';
var REAL_RULE =
  '<ul><li><b>Use the manual of the meter you actually have.</b> Specifications differ between models, and between functions and ranges of the same model.</li>'
  + '<li>A <b>fluctuating</b> display adds its own uncertainty (half the range of values seen). Combine it with the specification ' + QUAD.replace('Independent sources of uncertainty combine ', '') + '</li>'
  + '<li>A result computed from two readings (<i>R</i> = <i>V</i>/<i>I</i>) combines their <b>relative</b> uncertainties in quadrature (Tutorial 2).</li></ul>';

/* =====================================================================
   THE TUTORIAL
   ===================================================================== */
var TUT = {
  id:'t5', title:'Uncertainty Tutorial 5: The digital multimeter',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'The display and the range',
    subtitle:'The range you choose decides how many digits you get. Use the range buttons under the display.',
    instr:'Try the ranges on the meter. Answer every box, then check.',
    ruleTitle:'Reading a 3\u00BD-digit meter', rule:DISP_RULE,
    doneMsg:'You can choose the best range. Next: what the manual says about the uncertainty of a reading.',
    items:[
    mix({ tab:'Counts', title:'Counts and resolution',
      given:'<p>A battery cell is connected to the meter, set to DC voltage.</p>',
      fields:[
        ch('A 3\u00BD-digit display can show readings up to\u2026', [['1999','1999 counts (for example 1.999 V on the 2 V range)'],['9999','9999 counts'],['999','999 counts']], '1999',
          { fb:{ '9999':'That would be a 4-digit meter. The \u201C\u00BD\u201D digit can only be blank or 1.', '999':'The extra half digit lets the display reach 1999.' } }),
        num('Resolution of the 20 V range:', 0.01, { unit:'V', tol:1e-3, traps:[ { v:0.001, tol:1e-3, msg:'That is the 2 V range. The 20 V range shows up to 19.99 V.' } ] }),
        num('Resolution of the 200 mV range:', 0.1, { unit:'mV', tol:1e-3, traps:[ { v:0.0001, tol:1e-3, msg:'Give it in mV, as the display shows it: 199.9 mV.' } ] })
      ],
      hint:'Click the 20 and 200m ranges. Resolution is one step of the last digit shown.',
      wrap:'<p>Resolution = full scale \u00F7 2000. On the 20 V range one digit is 0.01 V; on the 200 mV range it is 0.1 mV.</p>' },
      M({ f:'V=', x:1.234, start:2 })),
    mix({ tab:'Best range', title:'Choosing the range for a voltage',
      given:'<p>The same battery cell. Try every DC voltage range.</p>',
      fields:[
        ch('On the 200 mV range the display shows\u2026', [['ol','OL: the cell is more than 199.9 mV'],['zero','0.000'],['val','123.4']], 'ol', { fb:{ zero:'A meter never shows 0 for a value that is too large: it shows OL.', val:'The display cannot go past 199.9 mV.' } }),
        num('Reading on the 2 V range:', 1.234, { unit:'V', atol:5e-4 }),
        num('Reading on the 20 V range:', 1.23, { unit:'V', atol:5e-3 }),
        num('Reading on the 200 V range:', 1.2, { unit:'V', atol:0.05 }),
        ch('Which range gives the most precise reading?', [['2','2 V'],['20','20 V'],['200','200 V'],['200m','200 mV']], '2',
          { fb:{ '20':'1.23 has one digit fewer than 1.234 on the 2 V range.', '200':'1.2 V throws away two digits.', '200m':'That range overloads.' } })
      ],
      hint:'Click each range and copy the display.',
      wrap:'<p>2 V range: <b>1.234 V</b>. The smallest range that does not overload gives the most digits.</p>' },
      M({ f:'V=', x:1.234, start:3 })),
    mix({ tab:'Resistor', title:'Choosing the range for a resistor',
      given:'<p>A resistor is disconnected from its circuit and connected across the probes. The meter is set to resistance.</p>',
      fields:[
        ch('The 20 k' + OM + ' range shows\u2026', [['ol','OL'],['v','22.10']], 'ol', { fb:{ v:'Try it: 20 k' + OM + ' tops out at 19.99 k' + OM + '.' } }),
        ch('The best range is\u2026', [['200k','200 k' + OM],['2M','2 M' + OM],['20k','20 k' + OM]], '200k', { fb:{ '2M':'It works, but gives fewer digits than 200 k' + OM + '.', '20k':'It overloads.' } }),
        num('Reading on that range:', 22.1, { unit:'k' + OM, atol:0.05 })
      ],
      hint:'A value just above a range limit forces you up to the next range, with fewer digits.',
      wrap:'<p><b>22.1 k' + OM + '</b>. Only three digits: the 3\u00BD-digit display is at its worst just above a range limit (here 19.99 k' + OM + ').</p>' },
      M({ f:'Ohm', x:22100, start:5 })),
    mix({ tab:'Current', title:'Choosing the range for a current',
      given:'<p>A small motor draws a steady current. The meter is connected <b>in series</b>, set to DC current.</p>',
      fields:[
        ch('The best range is\u2026', [['200m','200 mA'],['10','10 A'],['20m','20 mA']], '200m', { fb:{ '10':'10 A works, but shows only 0.14 A.', '20m':'It overloads.' } }),
        num('Reading on that range:', 142.0, { unit:'mA', atol:0.05 }),
        ch('To measure current, the red probe goes in\u2026', [['mA','the mA jack (or 10 A for the largest range)'],['v','the V' + OM + 'F jack']], 'mA',
          { fb:{ v:'The V' + OM + 'F jack has a very high resistance; current measurements use the mA (or 10 A) jack, in series.' } })
      ],
      hint:'Find the smallest range that shows a number instead of OL.',
      wrap:'<p><b>142.0 mA</b> on the 200 mA range. Using the 10 A range would show only 0.14 A.</p>' },
      M({ f:'A=', x:0.142, start:3 }))
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Uncertainty from the specifications',
    subtitle:'Open the specifications under the meter and find the line for the range in use.',
    instr:'Find p and n for the range in use, compute the two terms, add them, then report.',
    ruleTitle:'Uncertainty of a DMM reading', rule:SPEC_RULE,
    doneMsg:'You can turn a specification into an uncertainty. Next: how the range choice changes it.',
    items:[
    mix({ tab:'DC volts', title:'A car battery',
      given:'<p>The meter reads <b>12.47 V</b> on the 20 V range.</p>',
      fields:[
        num('Accuracy percentage <i>p</i> for this range:', 0.7, { unit:'%', tol:1e-3, traps:[ { v:0.4, tol:1e-3, msg:'That is the 2 V range. Use the line for the 20 V range.' } ] }),
        num('Number of digits <i>n</i>:', 2, { tol:1e-3 }),
        num('% term = (<i>p</i>/100)\u00D7reading:', 0.007 * 12.47, { unit:'V', traps:[ { v:0.7 * 12.47, msg:'Convert the percentage: 0.7% = 0.007.' } ] }),
        num('Digit term = <i>n</i>\u00D7resolution:', 0.02, { unit:'V', tol:1e-3, traps:[ { v:2, tol:1e-3, msg:'Multiply by the resolution of the range (0.01 V), not by 1.' } ] }),
        num('\u0394<i>V</i>, unrounded:', d1247, { unit:'V', traps:[ { v:Math.sqrt(Math.pow(0.08729, 2) + 0.0004), msg:'The two terms of one specification add directly, not in quadrature.' } ] })
      ].concat(rep('<i>V</i>', 'V', 12.47, d1247, '0.11', '12.47', { trapsDZ:[ { s:'0.1', msg:'The leading digit of 0.107 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'Show the specifications and read the 20 V row.',
      wrap:'<p>0.0873 + 0.02 = 0.107 \u2192 0.11 V, so <b><i>V</i> = (12.47 \u00B1 0.11) V</b>. The display shows four digits, but only about three are meaningful.</p>' },
      M({ f:'V=', x:12.47, start:2, fixed:true })),
    mix({ tab:'Resistance', title:'A resistor',
      given:'<p>The meter reads <b>1.500 k' + OM + '</b> on the 2 k' + OM + ' range.</p>',
      fields:[
        num('% term:', 0.007 * 1.5, { unit:'k' + OM }),
        num('Digit term:', 0.002, { unit:'k' + OM, tol:1e-3, traps:[ { v:2, tol:1e-3, msg:'Resolution 1 ' + OM + ' = 0.001 k' + OM + '; keep the units of the display.' } ] }),
        num('\u0394<i>R</i>, unrounded:', d1500, { unit:'k' + OM })
      ].concat(rep('<i>R</i>', 'k' + OM, 1.5, d1500, '0.013', '1.500', { altDZ:['0.012'], trapsDZ:[ { s:'0.01', msg:'The leading digit of 0.0125 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'Work in k' + OM + ', the units on the display. One digit on this range is 0.001 k' + OM + '.',
      wrap:'<p>0.0105 + 0.002 = 0.0125 k' + OM + ' \u2192 0.013 k' + OM + ', so <b><i>R</i> = (1.500 \u00B1 0.013) k' + OM + '</b>, or (1500 \u00B1 13) ' + OM + '.</p>' },
      M({ f:'Ohm', x:1500, start:1, fixed:true })),
    mix({ tab:'Current', title:'The motor current',
      given:'<p>The meter reads <b>142.0 mA</b> on the 200 mA range.</p>',
      fields:[
        num('\u0394<i>I</i>, unrounded:', d142, { unit:'mA', traps:[ { v:0.012 * 142 + 2, msg:'The resolution of this range is 0.1 mA, so the digit term is 2 \u00D7 0.1 mA.' }, { v:0.008 * 142 + 0.2, msg:'Use the 200 mA line: 1.2%, not 0.8%.' } ] })
      ].concat(rep('<i>I</i>', 'mA', 142.0, d142, '1.9', '142.0', { trapsDZ:[ { s:'2', msg:'The leading digit of 1.90 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'Look up the 200 mA line: \u00B1(1.2% + 2 dgt), resolution 0.1 mA.',
      wrap:'<p>1.704 + 0.2 = 1.904 \u2192 1.9 mA, so <b><i>I</i> = (142.0 \u00B1 1.9) mA</b>. Current ranges are usually less accurate than voltage ranges.</p>' },
      M({ f:'A=', x:0.142, start:2, fixed:true })),
    mix({ tab:'AC volts', title:'A wall outlet',
      given:'<p>The meter reads <b>120.3 V</b> on the 200 V AC range.</p>',
      fields:[
        num('Digit term (note <i>n</i> for AC ranges):', 0.5, { unit:'V', tol:1e-3, traps:[ { v:0.2, tol:1e-3, msg:'AC ranges on this meter use 5 digits, not 2. Check the AC table.' } ] }),
        num('\u0394<i>V</i>, unrounded:', d1203, { unit:'V' })
      ].concat(rep('<i>V</i>', 'V', 120.3, d1203, '1.5', '120.3', { trapsDZ:[ { s:'1', msg:'The leading digit of 1.46 is a 1, so keep <b>two</b> significant figures.' }, { s:'2', msg:'The leading digit of 1.46 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:'The AC voltage specifications differ from the DC ones.',
      wrap:'<p>0.962 + 0.5 = 1.46 \u2192 1.5 V, so <b><i>V</i> = (120.3 \u00B1 1.5) V</b>. Always read the line for the function <i>and</i> range you used.</p>' },
      M({ f:'V~', x:120.3, start:2, fixed:true })),
    mix({ tab:'Capacitance', title:'A capacitor',
      given:'<p>The meter reads <b>4.70 ' + MU + 'F</b> on the 20 ' + MU + 'F range.</p>',
      fields:[
        num('\u0394<i>C</i>, unrounded:', d47, { unit:MU + 'F', traps:[ { v:0.04 * 4.7 + 0.03 * 0, msg:'Add the digit term: 3 \u00D7 0.01 ' + MU + 'F.' } ] })
      ].concat(rep('<i>C</i>', MU + 'F', 4.7, d47, '0.2', '4.7', { trapsZ:[ { s:'4.70', msg:'The uncertainty (0.2 ' + MU + 'F) is in the tenths place, so the last digit of the display is not significant: 4.7.' } ] })),
      hint:'Capacitance: \u00B1(4.0% + 3 dgt), resolution 0.01 ' + MU + 'F on this range.',
      wrap:'<p>0.188 + 0.03 = 0.218 \u2192 0.2 ' + MU + 'F, so <b><i>C</i> = (4.7 \u00B1 0.2) ' + MU + 'F</b>. Here you <i>drop</i> a digit the display shows: the meter displays more digits than its accuracy supports.</p>' },
      M({ f:'F', x:4.7e-6, start:4, fixed:true }))
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'How the range changes the uncertainty',
    subtitle:'The same cell, measured on three ranges. Which term of the specification is to blame?',
    instr:'Use the range buttons and the specifications. Keep three digits in unrounded answers.',
    ruleTitle:'The two terms', rule:RANGE_RULE,
    doneMsg:'The range matters for the uncertainty, not just the digits. Last stage: real-life complications.',
    items:[
    mix({ tab:'Three ranges', title:'One cell, three ranges',
      given:'<p>The battery cell from Stage 1 (1.234 V).</p>',
      fields:[
        num('\u0394<i>V</i> on the 2 V range (reading 1.234 V), unrounded:', a2, { unit:'V' }),
        num('\u0394<i>V</i> on the 20 V range (reading 1.23 V), unrounded:', a20, { unit:'V', traps:[ { v:0.007 * 1.23 + 0.002, msg:'The resolution of the 20 V range is 0.01 V.' } ] }),
        num('\u0394<i>V</i> on the 200 V range (reading 1.2 V), unrounded:', a200, { unit:'V', traps:[ { v:0.01 * 1.2 + 0.02, msg:'The resolution of the 200 V range is 0.1 V.' } ] }),
        rnd('Best result, on the 2 V range: \u0394<i>V</i> =', '0.007', { role:'unc', raw:a2, unit:'V' }),
        rnd('and <i>V</i> =', '1.234', { role:'val', raw:1.234, unit:'V' })
      ],
      hint:'Each range has its own resolution and its own percentage.',
      wrap:'<p>2 V: \u00B10.007 V. 20 V: \u00B10.03 V. 200 V: \u00B10.2 V. The wrong range makes the result <b>30 times</b> less precise. Best: <b>(1.234 \u00B1 0.007) V</b>.</p>' },
      M({ f:'V=', x:1.234, start:1 })),
    mix({ tab:'Which term?', title:'Which term dominates?',
      given:'<p>From the previous item, for the 1.234 V cell:</p><table><tr><th>range</th><th>% term</th><th>digit term</th></tr><tr><td>2 V</td><td>0.0049 V</td><td>0.002 V</td></tr><tr><td>200 V</td><td>0.012 V</td><td>0.2 V</td></tr></table>',
      fields:[
        ch('On the 2 V range, the larger term is\u2026', [['p','the % of reading'],['n','the digits']], 'p', { fb:{ n:'0.0049 V > 0.002 V.' } }),
        ch('On the 200 V range, the larger term is\u2026', [['p','the % of reading'],['n','the digits']], 'n', { fb:{ p:'0.2 V is about 17 times 0.012 V.' } }),
        ch('So, using a range far above the reading mostly\u2026', [['dig','inflates the digit term'],['pct','inflates the % term']], 'dig', { fb:{ pct:'The % term depends on the reading, which is the same on every range.' } })
      ],
      hint:'Compare the two columns row by row.',
      wrap:'<p>The % term follows the <b>reading</b>; the digit term follows the <b>range</b>. Choosing the smallest range keeps the digit term small.</p>' }),
    mix({ tab:'Small signal', title:'A thermocouple',
      given:'<p>A thermocouple gives a small DC voltage. Find the best range, then report the result.</p>',
      fields:[
        num('Reading on the best range:', 87.3, { unit:'mV', atol:0.05 }),
        num('\u0394<i>V</i>, unrounded:', dTc, { unit:'mV', traps:[ { v:0.004 * 87.3 + 2, msg:'The resolution of the 200 mV range is 0.1 mV.' } ] })
      ].concat(rep('<i>V</i>', 'mV', 87.3, dTc, '0.5', '87.3')),
      hint:'The 200 mV range works here.',
      wrap:'<p>0.349 + 0.2 = 0.55 \u2192 0.5 mV, so <b><i>V</i> = (87.3 \u00B1 0.5) mV</b>. On the 2 V range it would read 0.087 V \u00B1 0.002 V: four times worse.</p>' },
      M({ f:'V=', x:0.0873, start:1 }))
    ] },
  /* ================================ STAGE 4 ================================ */
  { name:'Real meters, real readings',
    subtitle:'In the lab you use the manual of your own meter, readings flicker, and readings get combined.',
    instr:'Use the information given. Keep three digits in unrounded answers.',
    ruleTitle:'In the lab', rule:REAL_RULE,
    doneMsg:'',
    items:[
    { tab:'Another manual', title:'A different meter, a different manual',
      given:'<p>Your lab partner uses <b>Meter B</b>, a 6000-count meter, on the same 5.03 V USB supply. The display shows <b>5.030 V</b>.</p>'
        + '<div class="utmmman" role="group" aria-label="Excerpt from the Meter B manual"><h5>Meter B \u2014 DC Voltage specifications</h5><table><tr><th>Range</th><th>Resolution</th><th>Accuracy</th></tr><tr><td>600.0 mV</td><td>0.1 mV</td><td>\u00B1(0.5% + 3)</td></tr><tr><td>6.000 V</td><td>0.001 V</td><td>\u00B1(0.5% + 3)</td></tr><tr><td>60.00 V</td><td>0.01 V</td><td>\u00B1(0.5% + 3)</td></tr></table><p style="margin:4px 0 0;font-size:.85em">Accuracy: \u00B1(% of reading + number of least significant digits)</p></div>',
      fields:[
        num('Meter B: \u0394<i>V</i>, unrounded:', dB, { unit:'V', traps:[ { v:0.005 * 5.03 + 0.03, msg:'On the 6.000 V range one digit is 0.001 V.' } ] })
      ].concat(rep('<i>V</i>', 'V', 5.03, dB, '0.03', '5.03', { trapsZ:[ { s:'5.030', msg:'The uncertainty is in the hundredths place, so drop the last displayed digit: 5.03.' } ] })).concat([
        num('Meter A (our meter, 20 V range, reading 5.03 V): \u0394<i>V</i>, unrounded:', dV, { unit:'V' }),
        ch('Which meter gives the more precise result here?', [['B','Meter B'],['A','Meter A']], 'B', { fb:{ A:'Meter A: \u00B10.06 V. Meter B: \u00B10.03 V.' } })
      ]),
      hint:'\u201C+ 3\u201D means 3 of the last digit on the range used: 3 \u00D7 0.001 V.',
      wrap:'<p>Meter B: <b>(5.03 \u00B1 0.03) V</b>; Meter A: (5.03 \u00B1 0.06) V. Its larger count (6000) lets Meter B use a 6 V range where Meter A must use 20 V. That is why you must use the manual of the meter on your bench.</p>' },
    mix({ tab:'Fluctuating', title:'A reading that will not settle',
      given:'<p>On the 20 V range, the car battery reading flickers between <b>12.45</b> and <b>12.49 V</b> (the engine is running).</p>',
      fields:[
        num('Best value (middle of the readings):', 12.47, { unit:'V', atol:0.003 }),
        num('Fluctuation: half the range, including the rounding at each end (12.445 to 12.495 V):', dFl, { unit:'V', tol:1e-3, traps:[ { v:0.02, tol:1e-3, msg:'Include the rounding at each end: 12.445 to 12.495 V.' }, { v:0.05, tol:1e-3, msg:'Half of the range.' } ] }),
        num('Specification uncertainty at 12.47 V (Stage 2):', d1247, { unit:'V' }),
        num('Combined, unrounded:', dTot, { unit:'V', traps:[ { v:d1247 + dFl, msg:'These two sources are independent. ' + QUAD } ] })
      ].concat(rep('<i>V</i>', 'V', 12.47, dTot, '0.11', '12.47')),
      hint:'Fluctuation and specification are independent sources.',
      wrap:'<p>\u221A(0.107\u00B2 + 0.025\u00B2) = 0.110 \u2192 0.11 V, so <b><i>V</i> = (12.47 \u00B1 0.11) V</b>. Here the specification dominates. If the flicker were larger than the specification, it would take over.</p>' },
      M({ f:'V=', x:12.47, start:2, fixed:true, flick:['12.45','12.48','12.47','12.49','12.46','12.47'] })),
    { tab:'Ohm\u2019s law', title:'A resistance from two readings',
      given:'<p>A resistor is connected to the USB supply. One meter (20 V range) reads <b>5.03 V</b> across it; another (20 mA range) reads <b>18.30 mA</b> through it.</p><p class="utm"><i>R</i> = <i>V</i>/<i>I</i></p>',
      fields:[
        num('\u0394<i>V</i>, unrounded (20 V range):', dV, { unit:'V' }),
        num('\u0394<i>I</i>, unrounded (20 mA range: \u00B1(0.8% + 2 dgt), resolution 0.01 mA):', dI * 1e3, { unit:'mA', traps:[ { v:0.008 * 18.3 + 0.2, msg:'The resolution of the 20 mA range is 0.01 mA.' } ] }),
        num('<i>R</i>, unrounded:', Rv, { unit:OM, traps:[ { v:5.03 / 18.3, msg:'Convert 18.30 mA to amperes first.' } ] }),
        num('\u0394<i>R</i>/<i>R</i>, unrounded:', relR, { traps:[ { v:dV / 5.03 + dI * 1e3 / 18.3, msg:'Two independent readings: combine their relative uncertainties in quadrature.' } ] })
      ].concat(rep('<i>R</i>', OM, Rv, Rv * relR, '4', '275')),
      hint:['Find each meter\u2019s uncertainty from its specification.', 'For a quotient, combine relative uncertainties in quadrature (Tutorial 2).'],
      wrap:'<p>' + D + '<i>V</i>/<i>V</i> = 1.10%, ' + D + '<i>I</i>/<i>I</i> = 0.91%, so ' + D + '<i>R</i>/<i>R</i> = 1.43%, ' + D + '<i>R</i> = 3.9 ' + OM + ' \u2192 4 ' + OM + ' and <b><i>R</i> = (275 \u00B1 4) ' + OM + '</b>. (Inside one specification the two terms add; separate readings combine in quadrature.)</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
