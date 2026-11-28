/* =====================================================================
   UNCERTAINTY TUTORIAL 4 — READING INSTRUMENTS: WHERE UNCERTAINTY COMES FROM
   (unc-tut-t4.js)  Load after unc-tut-core.js.
   Stage 1: digital readouts (stable, fluctuating, unreadable, stopwatch)
   Stage 2: reading a scale (one alignment, two alignments, parallax, wobble)
   Stage 3: the triple beam balance (reading, judging balance, zeroing,
            combining, mass by difference)
   Interactive scenes are SVG built here; the engine calls fig()/figInit().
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
var D = '\u0394', SQ = '<sup>2</sup>';
var QUAD = 'Independent sources of uncertainty combine <b>in quadrature</b>: square, add, square root.';
function q(){ return thisq; }
function r1(v){ return Math.round(v * 10) / 10; }

/* =====================================================================
   SCENE BUILDERS
   ===================================================================== */
/* ---------- LCD display ---------- */
function lcd(idp, text, unit, note){
  return '<svg viewBox="0 0 260 96" role="img" id="' + idp + 'Svg" aria-label="Digital meter display reading ' + text + ' ' + unit + (note ? '. ' + note : '') + '">'
    + '<rect class="utlcdbg" x="4" y="4" width="252" height="88" rx="10"/>'
    + '<text class="utlcdtx" id="' + idp + 'Tx" x="196" y="68" text-anchor="end" font-size="54">' + text + '</text>'
    + '<text class="utlcdtx" x="208" y="68" font-size="24">' + unit + '</text>'
    + (note ? '<text class="utlcdtx" x="18" y="24" font-size="11" font-weight="400">' + note + '</text>' : '')
    + '</svg>';
}
/* ---------- ruler (horizontal) ---------- */
/* a,b: visible range in mm; obj:[from,to] in mm (object drawn above the scale); id for animation */
function ruler(a, b, obj, o){
  o = o || {};
  var W = 340, x0 = 10, px = (W - 20) / (b - a), s = '';
  function X(mm){ return x0 + (mm - a) * px; }
  s += '<rect class="utsvwood" x="4" y="38" width="' + (W - 8) + '" height="44" rx="2"/>';
  for (var m = Math.ceil(a); m <= b; m++){
    var L = m % 10 === 0 ? 18 : m % 5 === 0 ? 12 : 7;
    s += '<line class="utsvtick" x1="' + X(m).toFixed(1) + '" y1="38" x2="' + X(m).toFixed(1) + '" y2="' + (38 + L) + '"/>';
    if (m % 10 === 0) s += '<text class="utsvnum" x="' + X(m).toFixed(1) + '" y="70" text-anchor="middle">' + (m / 10) + '</text>';
  }
  s += '<text class="utsvnum" x="8" y="79" font-size="8">cm</text>';
  if (obj){
    var f = Math.max(obj[0], a - 2), t = Math.min(obj[1], b + 2);
    s += '<g id="' + (o.id || '') + '"><rect class="utsvobj" x="' + X(f).toFixed(1) + '" y="12" width="' + (X(t) - X(f)).toFixed(1) + '" height="25"/></g>';
  }
  if (o.extra) s += o.extra(X);
  return { svg:'<svg viewBox="0 0 ' + W + ' 86" role="img" aria-label="' + U.esc(o.aria || 'Ruler') + '">' + '<defs><clipPath id="utclip' + (o.id || 'r') + '"><rect x="4" y="0" width="' + (W - 8) + '" height="86"/></clipPath></defs><g clip-path="url(#utclip' + (o.id || 'r') + ')">' + s + '</g></svg>', X:X };
}
/* ---------- parallax: side view + what the eye sees ---------- */
var PX = { truth:234.0, d:2, Dist:40 };            /* truth in mm; d, Dist in cm */
function parallaxReading(off){ return PX.truth - off * PX.d / PX.Dist * 10; } /* mm */
function parallaxSVG(off){
  var s = '', ey = 112 - off * 7, ty = 112, tipx = 150, scx = 182;
  var hity = ty + (ty - ey) * (scx - tipx) / (tipx - 24);
  /* side view */
  s += '<text class="utsvts" x="8" y="14">SIDE VIEW (not to scale)</text>';
  s += '<line class="utsvl" x1="120" y1="20" x2="120" y2="70"/>';                       /* spring support */
  s += '<path class="utsvl" d="M120 70 l6 4 l-12 6 l12 6 l-12 6 l6 4"/>';
  s += '<rect class="utsvmetal" x="104" y="96" width="32" height="30"/>';               /* hanging mass */
  s += '<line class="utsvptr" x1="136" y1="' + ty + '" x2="' + tipx + '" y2="' + ty + '"/>';   /* pointer */
  s += '<rect class="utsvwood" x="' + scx + '" y="20" width="10" height="190"/>';      /* meter stick, edge on */
  s += '<circle class="utsveye" cx="24" cy="' + ey + '" r="7"/><circle cx="27" cy="' + ey + '" r="2.5" fill="#1c2418"/>';
  s += '<line class="utsvsight" x1="31" y1="' + ey + '" x2="' + scx + '" y2="' + hity.toFixed(1) + '"/>';
  s += '<line class="utsvm" x1="24" y1="112" x2="' + tipx + '" y2="112"/>';
  s += '<text class="utsvts" x="10" y="' + (ey > 160 ? ey - 12 : ey + 20) + '">eye</text>';
  s += '<text class="utsvts" x="140" y="146">pointer</text>';
  s += '<text class="utsvts" x="150" y="222">gap d</text><text class="utsvts" x="60" y="222">distance D</text>';
  /* front view */
  var a = 226, b = 242, top = 14, mmpx = 12.5;
  function Y(mm){ return top + (b - mm) * mmpx; }
  s += '<text class="utsvts" x="206" y="9" font-size="8.5">WHAT THE EYE SEES</text>';
  s += '<rect class="utsvwood" x="262" y="' + (top - 4) + '" width="58" height="' + ((b - a) * mmpx + 8) + '"/>';
  for (var m = a; m <= b; m++){
    var L = m % 10 === 0 ? 22 : m % 5 === 0 ? 15 : 9;
    s += '<line class="utsvtick" x1="262" y1="' + Y(m).toFixed(1) + '" x2="' + (262 + L) + '" y2="' + Y(m).toFixed(1) + '"/>';
    if (m % 10 === 0) s += '<text class="utsvnum" x="' + (262 + 26) + '" y="' + (Y(m) + 4).toFixed(1) + '">' + (m / 10) + '</text>';
  }
  var app = parallaxReading(off);
  s += '<line class="utsvptr" x1="222" y1="' + Y(app).toFixed(1) + '" x2="268" y2="' + Y(app).toFixed(1) + '"/>';
  s += '<rect class="utsvmetal" x="208" y="' + (Y(app) - 9).toFixed(1) + '" width="16" height="18"/>';
  s += '<text class="utsvnum" x="314" y="' + (top + (b - a) * mmpx + 2) + '" text-anchor="end" font-size="8">cm</text>';
  return '<svg viewBox="0 0 340 228" role="img" id="utPxSvg' + q() + '" aria-label="' + U.esc('Side view: an eye, a pointer on a hanging mass, and a meter stick ' + PX.d + ' cm behind the pointer. The eye is ' + (off === 0 ? 'level with the pointer' : Math.abs(off) + ' cm ' + (off > 0 ? 'above' : 'below') + ' the pointer') + '. Front view: the pointer appears against the scale at ' + (app / 10).toFixed(2) + ' cm.') + '">' + s + '</svg>';
}
/* ---------- triple beam balance ---------- */
/* r = { rear:g, mid:g, front:g }, marks = pointer rest position in marks (+ up), pan:true if object on pan */
function balanceSVG(r, marks, pan, inset){
  var s = '', bx0 = 80, bx1 = 262;
  function beam(y, max, step, lab, every, val, name){
    var o = '<rect class="utsvmetal" x="' + bx0 + '" y="' + (y - 7) + '" width="' + (bx1 - bx0) + '" height="14" rx="2"/>';
    for (var v = 0; v <= max + 1e-9; v += step){
      var x = bx0 + 6 + (v / max) * (bx1 - bx0 - 12), big = Math.abs(v / every - Math.round(v / every)) < 1e-6;
      o += '<line class="utsvtick" x1="' + x.toFixed(1) + '" y1="' + (y - 7) + '" x2="' + x.toFixed(1) + '" y2="' + (y - 7 + (big ? 7 : 3.5)) + '"/>';
      if (big) o += '<text class="utsvnum" x="' + x.toFixed(1) + '" y="' + (y + 6) + '" text-anchor="middle" font-size="6.5">' + r1(v) + '</text>';
    }
    var xr = bx0 + 6 + (val / max) * (bx1 - bx0 - 12);
    o += '<path class="utsvrider" d="M' + (xr - 5).toFixed(1) + ' ' + (y - 12) + ' h10 l-5 8 z"/>';
    o += '<text class="utsvts" x="' + (bx1 + 4) + '" y="' + (y + 3) + '" font-size="8.5">' + lab + '</text>';
    return o;
  }
  /* base, pan */
  s += '<rect class="utsvmetal" x="18" y="128" width="300" height="10" rx="3"/>';
  s += '<line class="utsvl" x1="45" y1="128" x2="45" y2="64"/>';
  s += '<ellipse class="utsvmetal" cx="45" cy="62" rx="32" ry="5"/>';
  if (pan) s += '<rect class="utsvobj" x="32" y="40" width="26" height="20" rx="2"/><text class="utsvts" x="30" y="34">object</text>';
  else s += '<text class="utsvts" x="28" y="50">empty pan</text>';
  s += '<polygon class="utsvmetal" points="76,128 84,94 92,128"/>';  /* pivot */
  s += beam(66, 500, 100, '\u00D7100 g', 100, r.rear);
  s += beam(90, 100, 10, '\u00D710 g', 10, r.mid);
  s += beam(114, 10, 0.1, '\u00D71 g', 1, r.front);
  /* pointer scale at the right */
  var py = 96 - marks * 6;
  s += '<rect class="utsvmetal" x="322" y="62" width="30" height="68" rx="2"/>';
  for (var k = -5; k <= 5; k++) s += '<line class="utsvtick" x1="' + (k === 0 ? 330 : 338) + '" y1="' + (96 - k * 6) + '" x2="352" y2="' + (96 - k * 6) + '"' + (k === 0 ? ' stroke-width="2"' : '') + '/>';
  s += '<text class="utsvnum" x="326" y="99" font-size="8">0</text>';
  s += '<line class="utsvptr" id="utBalPtr' + q() + '" x1="300" y1="' + py.toFixed(1) + '" x2="350" y2="' + py.toFixed(1) + '"/>';
  s += '<text class="utsvts" x="314" y="146">pointer</text>';
  var h = 150;
  if (inset){
    /* magnified front beam, 2.5 g to 5.0 g */
    var a = inset[0], b = inset[1], x0 = 24, x1 = 340;
    function X(v){ return x0 + (v - a) / (b - a) * (x1 - x0); }
    var o = '<text class="utsvts" x="14" y="152">MAGNIFIED: FRONT BEAM, ' + a + ' g TO ' + b + ' g</text>';
    o += '<rect class="utsvmetal" x="16" y="166" width="332" height="22" rx="2"/>';
    for (var v = Math.round(a * 10); v <= Math.round(b * 10); v++){
      var x = X(v / 10), big = v % 10 === 0, mid = v % 5 === 0;
      o += '<line class="utsvtick" x1="' + x.toFixed(1) + '" y1="166" x2="' + x.toFixed(1) + '" y2="' + (166 + (big ? 12 : mid ? 8 : 5)) + '"/>';
      if (big) o += '<text class="utsvnum" x="' + x.toFixed(1) + '" y="186" text-anchor="middle">' + (v / 10) + '</text>';
    }
    if (r.front >= a && r.front <= b) o += '<path class="utsvrider" d="M' + (X(r.front) - 6).toFixed(1) + ' 156 h12 l-6 10 z"/>';
    s += o; h = 196;
  }
  return '<svg viewBox="0 0 360 ' + h + '" role="img" id="utBalSvg' + q() + '" aria-label="' + U.esc('Triple beam balance. Riders: back beam ' + r.rear + ' g, middle beam ' + r.mid + ' g, front beam ' + r1(r.front) + ' g. ' + (pan ? 'An object is on the pan. ' : 'The pan is empty. ') + 'The pointer rests ' + (Math.abs(marks) < 0.05 ? 'at zero' : Math.abs(r1(marks)) + ' marks ' + (marks > 0 ? 'above' : 'below') + ' zero') + '.') + '">' + s + '</svg>';
}
function slider(idp, label, min, max, step, val, fmt){
  return '<div class="utfigctl"><label for="' + idp + '">' + label + ' <output id="' + idp + 'Out">' + fmt(val) + '</output></label>'
    + '<input type="range" id="' + idp + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-valuetext="' + U.esc(fmt(val)) + '"></div>';
}

/* =====================================================================
   RULE CARDS
   ===================================================================== */
var DIG_RULE =
  '<ul><li><b>Stable reading:</b> the true value is anywhere that rounds to the displayed number, so ' + D + ' = <b>half a step of the last digit</b>. 0.32 A \u2192 (0.320 \u00B1 0.005) A.</li>'
  + '<li><b>Fluctuating last digit:</b> use the full range of values you see (including the rounding at each end): ' + D + ' = half that range.</li>'
  + '<li><b>Last digit unreadable:</b> treat the last readable digit as your reading, with ' + D + ' = half of <i>its</i> step.</li>'
  + '<li><b>People are instruments too.</b> A display can be more precise than the person using it (reaction time). Repeat the measurement and use the spread.</li></ul>';
var SCALE_RULE =
  '<ul><li><b>One alignment:</b> reading a sharp edge that touches the scale gives ' + D + ' \u2248 <b>half the smallest division</b> (\u00B10.5 mm on a mm ruler).</li>'
  + '<li><b>Two alignments:</b> a length is a <i>difference</i> of two readings, <i>L</i> = <i>x</i><sub>2</sub> \u2212 <i>x</i><sub>1</sub>. Lining up the zero is a reading too. Each end contributes: ' + D + '<i>L</i> = ' + sq(D + '<i>x</i><sub>1</sub>' + SQ + ' + ' + D + '<i>x</i><sub>2</sub>' + SQ) + '.</li>'
  + '<li><b>Parallax:</b> if the thing you read is not in the plane of the scale, moving your eye shifts the reading. Shift = (eye offset) \u00D7 <i>d</i>/<i>D</i>.</li>'
  + '<li><b>Other sources</b> (wobble, a fuzzy edge, parallax) are often larger than the scale. Combine every independent source in quadrature; the largest one dominates.</li></ul>';
var BAL_RULE =
  '<p>A triple beam balance reading is the <b>sum of the three riders</b>. The front beam\u2019s smallest division (0.1 g) suggests ' + D + ' = 0.05 g, but that is only one of three sources:</p><ul>'
  + '<li><b>Reading</b> the front rider: \u00B1 half a division.</li>'
  + '<li><b>Judging balance:</b> how far the riders can move before you notice the pointer leave zero. Measure it: <i>sensitivity</i> = (change in rider mass)/(change in pointer marks).</li>'
  + '<li><b>Zeroing:</b> with the pan empty and the riders at zero, the pointer must rest at zero. You can only set that to within the same judgment.</li></ul>'
  + EQ(D + '<i>m</i> = ' + sq(D + '<i>m</i><sub>read</sub>' + SQ + ' + ' + D + '<i>m</i><sub>bal</sub>' + SQ + ' + ' + D + '<i>m</i><sub>zero</sub>' + SQ));

/* =====================================================================
   THE TUTORIAL
   ===================================================================== */
var TUT = {
  id:'t4', title:'Uncertainty Tutorial 4: Reading instruments',
  stages:[
  /* ================================ STAGE 1 ================================ */
  { name:'Digital readouts',
    subtitle:'A digital display tells you its precision directly, but only if the reading holds still and the person using it is precise too.',
    instr:'Use the display and the rule card. Answer every box, then check.',
    ruleTitle:'Uncertainty from a display', rule:DIG_RULE,
    doneMsg:'Digital displays done. Next: scales with tick marks, where you are the one doing the reading.',
    items:[
    { tab:'Stable', title:'A stable reading',
      given:'<p>A digital ammeter shows a steady reading.</p>',
      fig:function(){ return lcd('utLcdA' + q(), '0.32', 'A', 'DC'); },
      fields:[
        ch('The display shows 0.32 A for any current from\u2026', [['a','0.315 A to 0.325 A'],['b','0.31 A to 0.33 A'],['c','0.320 A to 0.330 A']], 'a',
          { fb:{ b:'0.31 A or 0.33 A would be displayed as 0.31 or 0.33. Only values that <i>round</i> to 0.32 show as 0.32.', c:'A meter rounds; it does not cut off digits. 0.327 A would show as 0.33.' } }),
        num('Uncertainty \u0394<i>I</i>:', 0.005, { unit:'A', tol:1e-3, traps:[ { v:0.01, msg:'0.01 A is a whole step of the last digit. The value is within <b>half</b> a step of the display.' } ] }),
        rnd('Write the value with the same precision as the uncertainty: <i>I</i> =', '0.320', { unit:'A', role:'sf', why:'The uncertainty is in the thousandths place, so write the value to the thousandths: add the zero.' })
      ],
      hint:'Which currents would a two-decimal display round to 0.32?',
      wrap:'<p><b><i>I</i> = (0.320 \u00B1 0.005) A</b>. The extra zero is not made up: the uncertainty says the thousandths place is where the information ends.</p>' },
    { tab:'Fluctuating', title:'A fluctuating last digit',
      given:'<p>The last digit keeps changing. It shows <b>2</b>, <b>3</b> and <b>4</b>: the display reads 0.32, 0.33 and 0.34 A.</p>',
      fig:function(){ return lcd('utLcdB' + q(), '0.33', 'A', 'changing: 2, 3, 4'); },
      figInit:function(el, api){
        var tx = document.getElementById('utLcdB' + q() + 'Tx'); if (!tx || api.calm) return;
        var seq = ['0.32','0.34','0.33','0.32','0.33','0.34','0.33'], k = 0;
        api.every(650, function(){ k = (k + 1) % seq.length; tx.textContent = seq[k]; });
      },
      fields:[
        num('Smallest current consistent with the readings:', 0.315, { unit:'A', tol:1e-3, traps:[ { v:0.32, tol:1e-3, msg:'A reading of 0.32 could come from a current as small as 0.315 A (it rounds up to 0.32).' } ] }),
        num('Largest current consistent with the readings:', 0.345, { unit:'A', tol:1e-3, traps:[ { v:0.34, tol:1e-3, msg:'A reading of 0.34 could come from a current as large as 0.345 A.' } ] }),
        num('\u0394<i>I</i> = half the range, unrounded:', 0.015, { unit:'A', tol:1e-3, traps:[ { v:0.03, tol:1e-3, msg:'That is the whole range. Divide by 2: the value is the middle, \u00B1 half the range.' }, { v:0.01, tol:1e-3, msg:'Use the range including the rounding at each end: 0.315 A to 0.345 A.' } ] })
      ].concat(rep('<i>I</i>', 'A', 0.33, 0.015, '0.015', '0.330', { trapsDZ:[ { s:'0.02', msg:'The leading digit of 0.015 is a 1, so in this course keep <b>two</b> significant figures: 0.015. (The LibreTexts page uses one figure everywhere and writes 0.02.)' } ] })),
      hint:'Start from the smallest current that could display 0.32 and the largest that could display 0.34.',
      wrap:'<p><b><i>I</i> = (0.330 \u00B1 0.015) A</b>. The fluctuation is real information about the measurement: the uncertainty is three times larger than for a steady reading.</p>' },
    { tab:'Unreadable', title:'A last digit you cannot read',
      given:'<p>The last digit changes so fast that you cannot make it out. All you can read is <b>0.3_</b> A.</p>',
      fig:function(){ return lcd('utLcdC' + q(), '0.38', 'A', 'last digit: ???'); },
      figInit:function(el, api){
        var tx = document.getElementById('utLcdC' + q() + 'Tx'); if (!tx) return;
        if (api.calm) { tx.textContent = '0.3?'; return; }
        api.every(70, function(){ tx.textContent = '0.3' + Math.floor(Math.random() * 10); });
      },
      fields:[
        ch('All you know is that the current is between\u2026', [['a','0.30 A and 0.40 A'],['b','0.30 A and 0.39 A, so the value is 0.30 A'],['c','nothing: the measurement is useless']], 'a',
          { fb:{ b:'Do not just drop the unreadable digit: that pushes every reading to the bottom of the range.', c:'You still know the tenths digit. Report what you do know, with an honest uncertainty.' } }),
        num('Best value, the middle of that range:', 0.35, { unit:'A', tol:1e-3, traps:[ { v:0.3, tol:1e-3, msg:'0.3 A is the bottom of the range. The best estimate is the middle.' } ] }),
        num('\u0394<i>I</i>:', 0.05, { unit:'A', tol:1e-3, traps:[ { v:0.005, tol:1e-3, msg:'You cannot read the hundredths digit, so the uncertainty is set by the <b>tenths</b> digit: half of 0.1 A.' }, { v:0.1, tol:1e-3, msg:'Half the range: the value is the middle \u00B1 half of 0.1 A.' } ] })
      ],
      hint:'Treat 0.3 as your reading, known only to the tenths place.',
      wrap:'<p><b><i>I</i> = (0.35 \u00B1 0.05) A</b>. A digit you cannot read is not a digit you have measured.</p>' },
    { tab:'Stopwatch', title:'A stopwatch: the person is part of the instrument',
      given:'<p>Five students time the same ball drop with stopwatches that display hundredths of a second:</p>'
        + '<table><tr><th>trial</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th><i>t</i> (s)</th><td>0.62</td><td>0.55</td><td>0.71</td><td>0.58</td><td>0.66</td></tr></table>',
      fig:function(){ return lcd('utLcdD' + q(), '0.62', 's', 'STOPWATCH'); },
      fields:[
        num('Uncertainty from the display alone:', 0.005, { unit:'s', tol:1e-3 }),
        num('Half the spread of the five times, (<i>t</i><sub>max</sub> \u2212 <i>t</i><sub>min</sub>)/2:', 0.08, { unit:'s', tol:1e-3, traps:[ { v:0.16, tol:1e-3, msg:'Divide the spread by 2.' } ] }),
        ch('Which source dominates?', [['react','Human reaction time (starting and stopping the watch)'],['disp','The resolution of the display']], 'react',
          { fb:{ disp:'The spread (\u00B10.08 s) is 16 times larger than the display resolution (\u00B10.005 s). The display is not the problem.' } }),
        ch('Reporting one trial as (0.620 \u00B1 0.005) s would be\u2026', [['over','overconfident: the real uncertainty is much larger'],['fine','fine: that is what the display shows'],['under','too cautious']], 'over',
          { fb:{ fine:'The display is precise, but the timing is not. Report the uncertainty of the whole measurement process, not of the display.', under:'It claims \u00B10.005 s, while repeated trials scatter by \u00B10.08 s.' } })
      ],
      hint:'Compare the scatter between trials with the display\u2019s step of 0.01 s.',
      wrap:'<p>A single trial is good to about <b>\u00B10.08 s</b>, not \u00B10.005 s. Averaging the five trials (Tutorial 2) brings this down to about 0.08/\u221A5 \u2248 0.04 s. A photogate removes the reaction time altogether.</p>' }
    ] },
  /* ================================ STAGE 2 ================================ */
  { name:'Reading a scale',
    subtitle:'With a ruler, you do the reading: you choose where the edge lines up, and where your eye is.',
    instr:'Read the magnified scales carefully. Enter readings in cm.',
    ruleTitle:'Reading scales', rule:SCALE_RULE,
    doneMsg:'You have met the main sources of uncertainty in reading a scale. Next: a full instrument, the triple beam balance.',
    items:[
    { tab:'One alignment', title:'One end, one alignment',
      given:'<p>A bar is pushed against the end of a ruler marked in millimetres. Its right edge is shown, magnified.</p>',
      fig:function(){ return ruler(45, 85, [0, 66], { id:'utR1' + q(), aria:'Ruler from 4.5 to 8.5 centimetres with millimetre marks. A bar extends from the left and ends exactly on the 6.6 centimetre mark.' }).svg; },
      fields:[
        ch('Smallest division of the ruler:', [['mm','1 mm (0.1 cm)'],['cm','1 cm'],['half','0.5 mm']], 'mm', { fb:{ cm:'Count the small marks between 6 and 7: there are 10 spaces, so each is 1 mm.', half:'Count the small marks between 6 and 7: there are 10 spaces.' } }),
        num('Reading uncertainty, half a division:', 0.05, { unit:'cm', tol:1e-3, traps:[ { v:0.5, tol:1e-3, msg:'Half of 1 mm is 0.5 mm, which is <b>0.05 cm</b>.' }, { v:0.1, tol:1e-3, msg:'That is a whole division. A sharp edge can be read to half a division.' } ] }),
        rnd('Length of the bar, written to match the uncertainty: <i>L</i> =', '6.60', { unit:'cm', role:'sf', why:'The uncertainty is in the hundredths of a cm, so write the length to the hundredths: 6.60.' })
      ],
      hint:'The edge sits exactly on a mark. The uncertainty is in the hundredths of a centimetre.',
      wrap:'<p><b><i>L</i> = (6.60 \u00B1 0.05) cm</b>. This assumes the left end sits exactly at zero. Rulers are often worn at the end, so a careful measurement does not trust the zero. That is the next item.</p>' },
    { tab:'Two alignments', title:'Two ends, two alignments',
      given:'<p>A pencil lies along the ruler, away from the worn end. Both ends must be read.</p>',
      fig:function(){
        var A = ruler(15, 45, [23, 200], { id:'utR2a' + q(), aria:'Magnified left end: the pencil starts exactly on the 2.3 centimetre mark.' });
        var B = ruler(80, 110, [0, 91.5], { id:'utR2b' + q(), aria:'Magnified right end: the pencil ends halfway between the 9.1 and 9.2 centimetre marks.' });
        return '<p class="utfigcap">Left end (magnified)</p>' + A.svg + '<p class="utfigcap">Right end (magnified)</p>' + B.svg;
      },
      fields:[
        num('Left-end reading <i>x</i><sub>1</sub>:', 2.3, { unit:'cm', atol:0.011 }),
        num('Right-end reading <i>x</i><sub>2</sub>:', 9.15, { unit:'cm', atol:0.011, traps:[ { v:9.1, atol:0.004, msg:'The edge is past 9.1: it sits halfway to 9.2.' }, { v:9.2, atol:0.004, msg:'The edge has not reached 9.2: it sits halfway between 9.1 and 9.2.' } ] }),
        num('Length <i>L</i> = <i>x</i><sub>2</sub> \u2212 <i>x</i><sub>1</sub>:', 6.85, { unit:'cm', atol:0.021 }),
        num('\u0394<i>L</i>, unrounded (each reading \u00B10.05 cm):', Math.sqrt(2) * 0.05, { unit:'cm', traps:[
          { v:0.05, msg:'That counts only one alignment. Both ends were read, and each reading is uncertain.' },
          { v:0.1, msg:'Adding directly is the worst case. ' + QUAD } ] })
      ].concat(rep('<i>L</i>', 'cm', 6.85, Math.sqrt(2) * 0.05, '0.07', '6.85')),
      hint:['Read each end on its own magnified view.', 'A length is a difference of two readings, so use the rule for a difference.'],
      wrap:'<p>' + D + '<i>L</i> = \u221A(0.05\u00B2 + 0.05\u00B2) = 0.071 \u2192 0.07 cm, so <b><i>L</i> = (6.85 \u00B1 0.07) cm</b>. Every length on a ruler involves two alignments, even when one of them is \u201Cat zero\u201D.</p>' },
    { tab:'Parallax', title:'Parallax: where is your eye?',
      given:'<p>A pointer on a hanging mass sits <span class="utm"><i>d</i> = 2.0 cm</span> in front of a vertical meter stick. You read it from <span class="utm"><i>D</i> = 40 cm</span> away. Use the slider to move your eye up and down.</p>',
      fig:function(){ return '<div id="utPxBox' + q() + '">' + parallaxSVG(0) + '</div>' + slider('utPxEye' + q(), 'Eye height relative to the pointer:', -6, 6, 1, 0, function(v){ return (v > 0 ? '+' : '') + v + ' cm'; }); },
      figInit:function(el, api){
        var sl = document.getElementById('utPxEye' + q()), box = document.getElementById('utPxBox' + q()), out = document.getElementById('utPxEye' + q() + 'Out');
        if (!sl) return;
        var v = api.st.eye || 0; sl.value = v;
        function draw(){ var off = +sl.value; api.st.eye = off; box.innerHTML = parallaxSVG(off); var t = (off > 0 ? '+' : '') + off + ' cm'; out.textContent = t; sl.setAttribute('aria-valuetext', t); }
        draw();
        sl.addEventListener('input', draw);
        sl.addEventListener('change', function(){ api.say('Eye ' + sl.getAttribute('aria-valuetext') + '. The pointer appears at ' + (parallaxReading(+sl.value) / 10).toFixed(2) + ' cm.'); });
      },
      fields:[
        num('Reading with your eye level with the pointer (0 cm):', 23.4, { unit:'cm', atol:0.011 }),
        num('Reading with your eye 4 cm too high (+4 cm):', 23.2, { unit:'cm', atol:0.011, traps:[ { v:23.6, atol:0.011, msg:'That is the reading with the eye 4 cm <i>below</i> the pointer.' } ] }),
        num('Check with the formula: shift = (eye offset)\u00D7<i>d</i>/<i>D</i> =', 0.2, { unit:'cm', tol:1e-3, traps:[ { v:80, tol:1e-3, msg:'Divide by <i>D</i>, not multiply: 4 cm \u00D7 (2.0 cm/40 cm).' } ] }),
        num('If you can only judge \u201Clevel\u201D to within \u00B14 cm, combine parallax (\u00B10.2 cm) with reading (\u00B10.05 cm), unrounded:', Math.sqrt(0.04 + 0.0025), { unit:'cm', traps:[ { v:0.25, msg:'Adding directly is the worst case. ' + QUAD }, { v:0.05, msg:'That ignores parallax, which is four times larger.' } ] })
      ].concat(rep('<i>y</i>', 'cm', 23.4, Math.sqrt(0.0425), '0.2', '23.4')).concat([
        ch('Which change would remove the parallax error?', [['gap','Put the scale in contact with the pointer (make d = 0)'],['far','Read from farther away'],['fine','Use a ruler with finer marks']], 'gap',
          { fb:{ far:'A larger <i>D</i> reduces the shift, but does not remove it, and the marks get harder to see.', fine:'Finer marks reduce the reading uncertainty, not parallax. Parallax would now be even more dominant.' } })
      ]),
      hint:['Move the slider to 0 and to +4, and read where the pointer appears in the front view.', 'The parallax shift (0.2 cm) is four times the reading uncertainty (0.05 cm).'],
      wrap:'<p>Parallax turns a \u00B10.05 cm reading into <b>(23.4 \u00B1 0.2) cm</b>. Remedies: put the scale against the object, keep your eye level (or use a mirror behind the pointer: line the pointer up with its own reflection), and always read from the same eye position.</p>' },
    { tab:'Wobble', title:'When the object will not hold still',
      given:'<p>The end of a vibrating rod moves back and forth in front of a ruler. Watch the edge and note the two extremes.</p>',
      fig:function(){
        var R = ruler(395, 435, [0, 413], { id:'utWob' + q(), aria:'Ruler from 39.5 to 43.5 centimetres. The end of a rod wobbles between 41.1 and 41.5 centimetres.',
          extra:function(X){ return '<line class="utsvm" x1="' + X(411) + '" y1="4" x2="' + X(411) + '" y2="38"/><line class="utsvm" x1="' + X(415) + '" y1="4" x2="' + X(415) + '" y2="38"/>'; } });
        return R.svg + '<p class="utfigcap">Dashed lines: the extremes of the motion.</p>';
      },
      figInit:function(el, api){
        var g = document.getElementById('utWob' + q()); if (!g || api.calm) return;
        var px = 320 / 40, t0 = Date.now();
        api.every(40, function(){ var s = 2 * Math.sin((Date.now() - t0) / 1000 * 2 * Math.PI * 0.7); g.setAttribute('transform', 'translate(' + (s * px).toFixed(2) + ' 0)'); });
      },
      fields:[
        num('Lowest reading:', 41.1, { unit:'cm', atol:0.011 }),
        num('Highest reading:', 41.5, { unit:'cm', atol:0.011 }),
        num('Wobble uncertainty, half the range:', 0.2, { unit:'cm', tol:1e-3, traps:[ { v:0.4, tol:1e-3, msg:'Half the range: the value is the middle, \u00B1 half the range.' } ] }),
        num('Combined with the reading uncertainty (\u00B10.05 cm), unrounded:', Math.sqrt(0.0425), { unit:'cm', traps:[ { v:0.25, msg:'Adding directly is the worst case. ' + QUAD } ] })
      ].concat(rep('<i>x</i>', 'cm', 41.3, Math.sqrt(0.0425), '0.2', '41.3')),
      hint:'Read the two dashed lines.',
      wrap:'<p><b><i>x</i> = (41.3 \u00B1 0.2) cm</b>, not \u00B10.05 cm. When another source is four times larger, the scale\u2019s own precision hardly matters: \u221A(0.2\u00B2 + 0.05\u00B2) = 0.21.</p>' }
    ] },
  /* ================================ STAGE 3 ================================ */
  { name:'The triple beam balance',
    subtitle:'The smallest division suggests \u00B10.05 g. Find out what the balance can really do.',
    instr:'Use the balance picture. Masses in grams.',
    ruleTitle:'Uncertainty of a balance reading', rule:BAL_RULE,
    doneMsg:'',
    items:[
    { tab:'Reading', title:'Reading the three riders',
      given:'<p>An object is on the pan, and the balance has been balanced (the pointer rests at zero).</p>',
      fig:function(){ return balanceSVG({ rear:200, mid:40, front:3.6 }, 0, true, [2.5, 5]); },
      fields:[
        num('Back beam (100 g notches):', 200, { unit:'g', tol:1e-4 }),
        num('Middle beam (10 g notches):', 40, { unit:'g', tol:1e-4 }),
        num('Front beam (use the magnified view):', 3.6, { unit:'g', atol:0.011, traps:[ { v:3.5, atol:0.004, msg:'Count the small divisions past 3: each is 0.1 g.' }, { v:3.7, atol:0.004, msg:'Count the small divisions past 3: each is 0.1 g.' } ] }),
        num('Total mass:', 243.6, { unit:'g', atol:0.011 }),
        num('Uncertainty from reading the front rider alone:', 0.05, { unit:'g', tol:1e-3, traps:[ { v:0.1, tol:1e-3, msg:'Half of the smallest division (0.1 g).' } ] })
      ],
      hint:'The back and middle riders sit in notches, so they have no reading uncertainty. Only the front rider slides.',
      wrap:'<p>243.6 g, with \u00B10.05 g from reading the scale. If that were the whole story, you would write (243.60 \u00B1 0.05) g. The next two items show why it is not.</p>' },
    { tab:'Balancing', title:'How well can you judge balance?',
      given:'<p>The pointer never sits perfectly still: it swings, and friction lets it stop a little to either side. Move the front rider and watch where the pointer settles.</p>',
      fig:function(){ return '<div id="utBalBox' + q() + '"></div>' + slider('utBalR' + q(), 'Front rider:', 2.5, 5, 0.1, 3.6, function(v){ return (+v).toFixed(1) + ' g'; }); },
      figInit:function(el, api){
        var sl = document.getElementById('utBalR' + q()), box = document.getElementById('utBalBox' + q()), out = document.getElementById('utBalR' + q() + 'Out');
        if (!sl) return;
        sl.value = api.st.front !== undefined ? api.st.front : 3.6;
        function rest(){ return Math.max(-5, Math.min(5, (3.6 - (+sl.value)) / 0.1)); }
        function draw(){
          var f = +sl.value; api.st.front = f;
          box.innerHTML = balanceSVG({ rear:200, mid:40, front:f }, rest(), true, [2.5, 5]);
          var t = f.toFixed(1) + ' g'; out.textContent = t; sl.setAttribute('aria-valuetext', t);
        }
        draw();
        sl.addEventListener('input', draw);
        sl.addEventListener('change', function(){ var m = r1(rest()); api.say('Front rider at ' + (+sl.value).toFixed(1) + ' g. The pointer settles ' + (m === 0 ? 'at zero' : Math.abs(m) + ' marks ' + (m > 0 ? 'above' : 'below') + ' zero') + '.'); });
        if (!api.calm) { var t0 = Date.now(); api.every(50, function(){
          var p = document.getElementById('utBalPtr' + q()); if (!p) return;
          var y = 96 - (rest() + 1.0 * Math.sin((Date.now() - t0) / 1000 * 2 * Math.PI * 0.45)) * 6;
          p.setAttribute('y1', y.toFixed(1)); p.setAttribute('y2', y.toFixed(1)); }); }
      },
      fields:[
        num('Set the front rider to 3.4 g. How many marks above zero does the pointer settle?', 2, { unit:'marks', atol:0.3 }),
        num('Set it to 3.8 g. How many marks below zero?', 2, { unit:'marks', atol:0.3 }),
        num('Sensitivity: 0.4 g of rider change moved the pointer how many marks in total?', 4, { unit:'marks', atol:0.3 }),
        num('So one pointer mark corresponds to:', 0.1, { unit:'g', tol:1e-3, traps:[ { v:10, tol:1e-3, msg:'Grams per mark: 0.4 g divided by 4 marks.' } ] }),
        num('The pointer swings, so you can only judge its rest point to \u00B11 mark. \u0394<i>m</i><sub>bal</sub> =', 0.1, { unit:'g', tol:1e-3 })
      ],
      hint:['Drag the slider to 3.4 g, then 3.8 g. Judge the centre of the swing each time.', 'Sensitivity = (change in rider mass)/(change in pointer marks).'],
      wrap:'<p>Judging balance contributes <b>\u00B10.1 g</b>, twice the reading uncertainty. On a stiff or dirty balance the pointer settles over a wider range, and this term grows.</p>' },
    { tab:'Zeroing', title:'Zeroing the balance',
      given:'<p>Before use: the pan is empty and every rider is at zero. The pointer should rest at zero, but it does not. Use the zero-adjust knob.</p>',
      fig:function(){ return '<div id="utZBox' + q() + '"></div>' + slider('utZK' + q(), 'Zero-adjust knob:', -5, 5, 1, 0, function(v){ return (v > 0 ? '+' : '') + v; }); },
      figInit:function(el, api){
        var sl = document.getElementById('utZK' + q()), box = document.getElementById('utZBox' + q()), out = document.getElementById('utZK' + q() + 'Out');
        if (!sl) return;
        sl.value = api.st.knob || 0;
        function rest(){ return -3 + (+sl.value); }
        function draw(){ api.st.knob = +sl.value; box.innerHTML = balanceSVG({ rear:0, mid:0, front:0 }, rest(), false); var t = (sl.value > 0 ? '+' : '') + sl.value; out.textContent = t; sl.setAttribute('aria-valuetext', t); }
        draw();
        sl.addEventListener('input', draw);
        sl.addEventListener('change', function(){ var m = rest(); api.say('The pointer rests ' + (m === 0 ? 'at zero' : Math.abs(m) + ' marks ' + (m > 0 ? 'above' : 'below') + ' zero') + '.'); });
      },
      fields:[
        num('With the knob at 0 (before adjusting), how many marks from zero does the pointer rest?', 3, { unit:'marks', atol:0.3, traps:[ { v:-3, atol:0.3, msg:'Give the number of marks (a size); the pointer is 3 marks <i>below</i> zero.' } ] }),
        num('Using the sensitivity from the previous item, every reading would be off by:', 0.3, { unit:'g', tol:1e-3 }),
        ch('That 0.3 g offset is\u2026', [['sys','a systematic error: every reading is shifted the same way'],['rnd','a random error: it averages away over many readings']], 'sys',
          { fb:{ rnd:'An unzeroed balance shifts <i>every</i> reading by the same amount in the same direction. Repeating the measurement does not reveal or remove it.' } }),
        num('After zeroing, you can set the pointer only to \u00B11 mark. \u0394<i>m</i><sub>zero</sub> =', 0.1, { unit:'g', tol:1e-3 })
      ],
      hint:'Turn the knob until the pointer rests at zero. Where was it before you started?',
      wrap:'<p>Skipping the zeroing would bias every mass by 0.3 g, which is six times the \u201C\u00B10.05 g\u201D printed on the scale. Even after careful zeroing, \u00B10.1 g remains.</p>' },
    { tab:'Combine', title:'The real uncertainty of one weighing',
      given:'<p>The three sources from items 1 to 3:</p><p class="utm">reading \u00B10.05 g,\u2003balance \u00B10.1 g,\u2003zero \u00B10.1 g</p><p>Measured mass: 243.6 g.</p>',
      fields:[
        num('\u0394<i>m</i>, unrounded:', 0.15, { unit:'g', tol:1e-3, traps:[
          { v:0.05, tol:1e-3, msg:'That is the reading uncertainty only. Include balancing and zeroing.' },
          { v:0.25, tol:1e-3, msg:'Adding directly is the worst case. ' + QUAD } ] })
      ].concat(rep('<i>m</i>', 'g', 243.6, 0.15, '0.15', '243.60', { trapsDZ:[ { s:'0.2', msg:'The leading digit of 0.15 is a 1, so keep <b>two</b> significant figures.' } ] })).concat([
        num('How many times larger is this than the \u00B10.05 g suggested by the scale?', 3, { tol:0.02 })
      ]),
      hint:'\u221A(0.05\u00B2 + 0.1\u00B2 + 0.1\u00B2).',
      wrap:'<p>' + D + '<i>m</i> = \u221A(0.0025 + 0.01 + 0.01) = 0.15 g, so <b><i>m</i> = (243.60 \u00B1 0.15) g</b>: three times the naive estimate. The smallest division tells you how well the <i>scale</i> is marked, not how well the <i>balance</i> measures.</p>' },
    { tab:'By difference', title:'Mass by difference: what cancels?',
      given:'<p>To find the mass of some water, you weigh an empty beaker, then the beaker with the water, without re-zeroing in between.</p><p class="utm"><i>m</i><sub>beaker</sub> = 102.4 g,\u2003<i>m</i><sub>beaker+water</sub> = 243.6 g</p>',
      fields:[
        num('Mass of the water:', 141.2, { unit:'g', atol:0.011 }),
        ch('Which source of uncertainty cancels in the subtraction?', [['zero','Zeroing: the same zero offset is in both readings'],['read','Reading the front rider'],['bal','Judging balance'],['none','None of them']], 'zero',
          { fb:{ read:'You read the rider twice, independently: that uncertainty enters twice.', bal:'You judge balance twice, independently: that uncertainty enters twice.', none:'One of them is the same in both readings.' } }),
        num('\u0394<i>m</i><sub>water</sub>: reading and balancing, twice each, unrounded:', Math.sqrt(2 * (0.0025 + 0.01)), { unit:'g', traps:[
          { v:Math.sqrt(2 * 0.0225), msg:'The zero offset cancels, so leave it out of both weighings.' },
          { v:0.15, tol:1e-3, msg:'That is one weighing. Two weighings each contribute reading and balancing.' } ] })
      ].concat(rep('<i>m</i><sub>water</sub>', 'g', 141.2, Math.sqrt(0.025), '0.16', '141.20', { trapsDZ:[ { s:'0.2', msg:'The leading digit of 0.158 is a 1, so keep <b>two</b> significant figures.' } ] })),
      hint:['141.2 g = 243.6 g \u2212 102.4 g.', 'A zero error shifts both readings by the same amount, so it drops out of the difference.'],
      wrap:'<p>' + D + '<i>m</i> = \u221A[2(0.05\u00B2 + 0.1\u00B2)] = 0.16 g, so <b><i>m</i><sub>water</sub> = (141.20 \u00B1 0.16) g</b>. Weighing by difference removes the zero error entirely. That is why careful labs tare (or weigh by difference) rather than trust the zero.</p>' }
    ] }
  ]
};
U.start(thisq, TUT);
})();
