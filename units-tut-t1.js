/* =====================================================================
   UNITS TUTORIAL — PREFIXES, CONVERSIONS AND DIMENSIONAL ANALYSIS
   (units-tut-t1.js)  Load after unc-tut-core.js.  Self-contained figures.
   Stage 1: SI units and prefixes (prefixes, squared/cubed units, derived units)
   Stage 2: converting units with chains of conversion factors
   Stage 3: dimensional analysis (dimensions, checking equations, finding exponents) and estimates
   Each stage offers a one-try challenge; sliders explore, answers use the given values.
   ===================================================================== */
(function(){
'use strict';
  var U = window.UTCore; if (!U) return;
  var thisq = window.utThisq, fr = U.fr, sq = U.sq, EQ = U.eq;
  function num(prompt, ans, o){ o = o || {}; o.type = 'num'; o.prompt = prompt; o.ans = ans; return o; }
  function ch(prompt, opts, ans, o){ o = o || {}; o.type = 'choice'; o.prompt = prompt; o.opts = opts; o.ans = ans; return o; }
  function q(){ return thisq; }
  var R = Math.PI / 180, DEG = '°';
  var INSTR = 'Work through the boxes in order. Give at least three significant figures: your answer and the correct answer are both rounded to three significant figures and compared, and a difference of 1 in the third digit is accepted to allow for rounding in earlier steps. For powers of ten type 4.7e-6 or 4.7×10^-6.';
  var DEGMODE = 'Your calculator is in <b>radian</b> mode. Switch it to <b>degree</b> mode (DEG) and recompute.';
  var RADMODE = 'Your calculator is in <b>degree</b> mode. Here the angle is in radians: switch to <b>radian</b> mode (RAD) and recompute.';

  /* ---------- figure colors (shared by all math tutorials, scoped to .utroot) ---------- */
  (function(){
    if (document.getElementById('mtFigStyle')) return;
    var s = document.createElement('style'); s.id = 'mtFigStyle';
    s.textContent =
      '.utroot{--mt-a:#8cc8f0;--mt-b:#77d6a0;--mt-c:#c9a2f5;--mt-d:#f39a90;--mt-e:#f2b84b;--mt-f:#f07fc8}' +
      '.utroot.utlm{--mt-a:#1f5f99;--mt-b:#1f7a46;--mt-c:#6a3fb0;--mt-d:#b3261e;--mt-e:#9a5b00;--mt-f:#a3236f}' +
      '.utroot.uthc{--mt-a:#7fdfff;--mt-b:#00ff7f;--mt-c:#ff9cff;--mt-d:#ff6b6b;--mt-e:#ffff00;--mt-f:#ff77dd}' +
      '.utroot.utcb{--mt-a:#56b4e9;--mt-b:#009e73;--mt-c:#cc79a7;--mt-d:#d55e00;--mt-e:#e69f00;--mt-f:#f0e442}' +
      '.utroot.utcb.utlm{--mt-a:#0072b2;--mt-b:#00745a;--mt-c:#a6467f;--mt-d:#b04a00;--mt-e:#a86b00;--mt-f:#7a6a00}' +
      '.utroot .mtexp{font-size:.8em;color:var(--ut-muted);font-style:italic}' +
      '.utroot .mtread{font-family:var(--ut-math);font-size:.92em;margin-top:2px}' +
      '.utroot .mttbl{border-collapse:collapse;margin:4px 0;font-size:.95em}' +
      '.utroot .mttbl td,.utroot .mttbl th{border:1px solid var(--ut-line);padding:2px 7px;text-align:center}';
    document.head.appendChild(s);
  })();

  /* =====================================================================
     SVG PRIMITIVES  (angles in degrees, counter-clockwise from +x, y up)
     ===================================================================== */
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function P(c, a, r){ return [c[0] + r * Math.cos(a * R), c[1] - r * Math.sin(a * R)]; }
  function svg(w, h, aria, body){ return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + U.esc(aria) + '">' + body + '</svg>'; }
  function ln(a, b, col, w, dash){
    return '<line x1="' + n1(a[0]) + '" y1="' + n1(a[1]) + '" x2="' + n1(b[0]) + '" y2="' + n1(b[1]) + '" style="stroke:var(' + (col || '--ut-text') + ');stroke-width:' + (w || 1.4) + (dash ? ';stroke-dasharray:' + dash : '') + ';fill:none"/>';
  }
  function tx(p, s, o){
    o = o || {};
    return '<text x="' + n1(p[0]) + '" y="' + n1(p[1]) + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle"'
      + ' style="fill:var(' + (o.col || '--ut-text') + ');font-family:' + (o.it === false ? "'Segoe UI',Arial,sans-serif" : "var(--ut-math)") + ';font-size:' + (o.size || 14) + 'px' + (o.bold ? ';font-weight:700' : '') + (o.it === false ? '' : ';font-style:italic') + '">' + s + '</text>';
  }
  function sm(p, s, o){ o = o || {}; o.it = false; o.size = o.size || 10; o.col = o.col || '--ut-muted'; return tx(p, s, o); }
  function arw(a, b, col, w){
    col = col || '--ut-text'; w = w || 1.8;
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(ang), s = Math.sin(ang), hl = 8 + w, hw = 3.5 + w;
    if (Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])) < hl) return ln(a, b, col, w);
    var bx = b[0] - hl * c, by = b[1] - hl * s;
    return ln(a, [bx, by], col, w) + '<polygon points="' + n1(b[0]) + ',' + n1(b[1]) + ' ' + n1(bx + hw * s) + ',' + n1(by - hw * c) + ' ' + n1(bx - hw * s) + ',' + n1(by + hw * c) + '" style="fill:var(' + col + ')"/>';
  }
  function arc(c, r, a1, a2, lab, o){
    o = o || {};
    if (Math.abs(a2 - a1) < 0.01) return '';
    var lo = Math.min(a1, a2), hi = Math.max(a1, a2), p1 = P(c, lo, r), p2 = P(c, hi, r), big = (hi - lo) > 180 ? 1 : 0, col = o.col || '--mt-e';
    var s = '<path d="M' + n1(p1[0]) + ' ' + n1(p1[1]) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + n1(p2[0]) + ' ' + n1(p2[1]) + '" style="fill:none;stroke:var(' + col + ');stroke-width:' + (o.w || 1.5) + '"/>';
    if (lab) s += tx(P(c, (lo + hi) / 2, r + (o.off || 11)), lab, { col:col, size:o.size || 14 });
    return s;
  }
  function dot(p, r, col){ return '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + (r || 3) + '" style="fill:var(' + (col || '--ut-text') + ')"/>'; }
  function pline(pts, col, w, dash){ return '<polyline points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="fill:none;stroke:var(' + (col || '--ut-text') + ');stroke-width:' + (w || 1.6) + (dash ? ';stroke-dasharray:' + dash : '') + ';stroke-linejoin:round"/>'; }
  function poly(pts, style){ return '<polygon points="' + pts.map(function(p){ return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" style="' + style + '"/>'; }
  function rect(x, y, w, h, style){ return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" style="' + style + '"/>'; }
  var SUP = { '-':'⁻', '0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹', '.':'·' };
  function sup(n){ return String(n).split('').map(function(c){ return SUP[c] || c; }).join(''); }
  function mn(v){ return String(v).replace('-', '−'); }
  function f3(v, d){ var x = Number(v.toFixed(d === undefined ? 2 : d)); if (x === 0) x = 0; return mn(x.toFixed(d === undefined ? 2 : d)); }

  /* a function plot: o = { x0, y0 (top-left), w, h, xmin, xmax, ymin, ymax } */
  function plot(o){
    var p = {};
    p.X = function(x){ return o.x0 + (x - o.xmin) / (o.xmax - o.xmin) * o.w; };
    p.Y = function(y){ return o.y0 + o.h - (y - o.ymin) / (o.ymax - o.ymin) * o.h; };
    p.pt = function(x, y){ return [p.X(x), p.Y(y)]; };
    p.axes = function(xs, ys, xl, yl){
      var s = '', yx = (o.ymin <= 0 && o.ymax >= 0) ? p.Y(0) : o.y0 + o.h, xy = (o.xmin <= 0 && o.xmax >= 0) ? p.X(0) : o.x0;
      s += arw([o.x0 - 4, yx], [o.x0 + o.w + 12, yx], '--ut-muted', 1.1) + arw([xy, o.y0 + o.h + 4], [xy, o.y0 - 10], '--ut-muted', 1.1);
      (xs || []).forEach(function(v){ s += ln([p.X(v), yx - 3], [p.X(v), yx + 3], '--ut-muted', 1) + sm([p.X(v), yx + 11], mn(v), {}); });
      (ys || []).forEach(function(v){ s += ln([xy - 3, p.Y(v)], [xy + 3, p.Y(v)], '--ut-muted', 1) + sm([xy - 5, p.Y(v)], mn(v), { anchor:'end' }); });
      if (xl) s += tx([o.x0 + o.w + 10, yx - 11], xl, { anchor:'end', size:13 });
      if (yl) s += tx([xy + 7, o.y0 - 5], yl, { anchor:'start', size:13 });
      return s;
    };
    p.curve = function(f, col, w, a, b, dash){
      a = a === undefined ? o.xmin : a; b = b === undefined ? o.xmax : b;
      var pts = [], n = 160, lo = o.ymin - 0.04 * (o.ymax - o.ymin), hi = o.ymax + 0.04 * (o.ymax - o.ymin);
      for (var i = 0; i <= n; i++){ var x = a + (b - a) * i / n, y = Math.max(lo, Math.min(hi, f(x))); pts.push(p.pt(x, y)); }
      return pline(pts, col, w || 2, dash);
    };
    /* shaded area between f and the x axis from a to b (fill colour chosen by sign of f) */
    p.area = function(f, a, b, colPos, colNeg){
      var s = '', n = 80;
      function piece(x1, x2, col){
        var pts = [p.pt(x1, 0)];
        for (var i = 0; i <= n; i++){ var x = x1 + (x2 - x1) * i / n; pts.push(p.pt(x, f(x))); }
        pts.push(p.pt(x2, 0));
        return poly(pts, 'fill:var(' + col + ');fill-opacity:.28;stroke:none');
      }
      var xs = [a], i, last = f(a);
      for (i = 1; i <= 400; i++){ var x = a + (b - a) * i / 400, v = f(x); if ((v > 0) !== (last > 0)) xs.push(x); last = v; }
      xs.push(b);
      for (i = 0; i < xs.length - 1; i++){ var m = f((xs[i] + xs[i + 1]) / 2); s += piece(xs[i], xs[i + 1], m >= 0 ? colPos : (colNeg || colPos)); }
      return s;
    };
    return p;
  }

  /* figure + slider; the slider only explores, the answers use the given values */
  function explore(o){
    function id(){ return 'mtX' + o.tag + q(); }
    return {
      fig:function(){
        var i = id();
        return '<div id="' + i + 'Box">' + o.draw(o.v0) + '</div>'
          + '<div class="utfigctl"><label for="' + i + '"><span>' + o.label + '</span> <output id="' + i + 'Out">' + o.fmt(o.v0) + '</output></label>'
          + '<input type="range" id="' + i + '" min="' + o.lo + '" max="' + o.hi + '" step="' + o.step + '" value="' + o.v0 + '" aria-valuetext="' + U.esc(U.plain(o.fmt(o.v0))) + '"></div>'
          + (o.read ? '<div class="mtread" id="' + i + 'Rd" aria-live="off">' + o.read(o.v0) + '</div>' : '')
          + '<p class="mtexp">' + (o.note || '') + ' <button type="button" class="utbtn" id="' + i + 'Rst" style="min-height:28px;padding:2px 8px;font-size:.95em;font-style:normal">Reset</button></p>';
      },
      figInit:function(el, api){
        var i = id(), sl = document.getElementById(i), box = document.getElementById(i + 'Box'), out = document.getElementById(i + 'Out'), rd = document.getElementById(i + 'Rd'), rs = document.getElementById(i + 'Rst');
        if (!sl) return;
        if (api.st.v !== undefined) sl.value = api.st.v;
        function draw(){ var v = +sl.value; api.st.v = v; box.innerHTML = o.draw(v); out.innerHTML = o.fmt(v); if (rd) rd.innerHTML = o.read(v); sl.setAttribute('aria-valuetext', U.plain(o.fmt(v))); }
        draw();
        sl.addEventListener('input', draw);
        sl.addEventListener('change', function(){ var v = +sl.value; api.say(o.speak ? o.speak(v) : U.plain(o.fmt(v) + (o.read ? '. ' + o.read(v) : ''))); });
        rs.addEventListener('click', function(){ sl.value = o.v0; draw(); api.say('Reset to the starting value.'); });
      }
    };
  }

  /* =====================================================================
     FIGURES
     ===================================================================== */
  function ladderFig(){
    var x0 = 26, x1 = 300, y = 64, s = '';
    function X(p){ return x0 + (p + 9) / 18 * (x1 - x0); }
    var pw = [-9, -6, -3, 0, 3, 6, 9], nm = ['n', 'μ', 'm', '—', 'k', 'M', 'G'], word = ['nano', 'micro', 'milli', '', 'kilo', 'mega', 'giga'];
    s += arw([x0 - 8, y], [x1 + 14, y], '--ut-muted', 1.2);
    pw.forEach(function(p, k){
      s += ln([X(p), y - 7], [X(p), y + 7], '--ut-text', 1.4);
      s += tx([X(p), y - 34], nm[k], { size:17, it:false, bold:true, col:'--mt-a' }) + sm([X(p), y - 19], word[k], { size:9 });
      s += sm([X(p), y + 18], '10' + sup(p), { size:11, col:'--ut-text' });
    });
    s += ln([X(-2), y - 4], [X(-2), y + 4], '--mt-b', 1.4) + tx([X(-2) + 9, y - 14], 'c', { size:12, it:false, bold:true, col:'--mt-b' });
    var ex = [[-7 + Math.log(6.33) / Math.LN10, '633 nm', 1, 'end'], [-6 + Math.log(4.7) / Math.LN10, '4.70 μs', 2, 'start'], [-1 + Math.log(2.5) / Math.LN10, '250 mm', 1, 'middle'], [3 + Math.log(3.5) / Math.LN10, '3.50 km', 2, 'middle'], [9 + Math.log(2.45) / Math.LN10, '2.45 GHz', 1, 'end']];
    ex.forEach(function(e){ var yy = y + 30 + 14 * e[2]; s += ln([X(e[0]), y + 26], [X(e[0]), yy - 6], '--mt-e', 0.8, '2 2') + dot([X(e[0]), y], 2.6, '--mt-e') + sm([X(e[0]) + (e[3] === 'end' ? 6 : e[3] === 'start' ? -6 : 0), yy], e[1], { size:10, col:'--mt-e', anchor:e[3] }); });
    return svg(340, 130, 'A number line of powers of ten from 10 to the minus 9 to 10 to the 9, in steps of three. Prefixes: nano 10 to the minus 9, micro 10 to the minus 6, milli 10 to the minus 3, no prefix 10 to the 0, kilo 10 to the 3, mega 10 to the 6, giga 10 to the 9. Centi, 10 to the minus 2, is marked between milli and one. The quantities in this item are placed on the line: 633 nm, 4.70 microseconds, 250 mm, 3.50 km and 2.45 GHz.', s);
  }
  function squareFig(){
    var s = '', x = 34, y = 14, L = 136;
    s += rect(x, y, L, L, 'fill:var(--mt-a);fill-opacity:.10;stroke:var(--ut-text);stroke-width:1.4');
    for (var i = 1; i < 10; i++) s += ln([x + i * L / 10, y], [x + i * L / 10, y + L], '--ut-line', 0.6) + ln([x, y + i * L / 10], [x + L, y + i * L / 10], '--ut-line', 0.6);
    s += rect(x, y, L / 10, L / 10, 'fill:var(--mt-e);fill-opacity:.7;stroke:none');
    s += sm([x + L / 2, y + L + 12], '1 m (= 100 cm)', { size:10, col:'--ut-text' });
    s += sm([x - 6, y + L / 2], '1 m', { anchor:'end', size:10, col:'--ut-text' });
    s += tx([x + L + 10, y + 20], 'small square: 10 cm × 10 cm', { anchor:'start', size:10, it:false, col:'--ut-muted' });
    s += tx([x + L + 10, y + 36], '= 100 cm² = 10⁻² m²', { anchor:'start', size:10, it:false, col:'--ut-muted' });
    s += tx([x + L + 10, y + 62], '1 m² = 100 cm × 100 cm', { anchor:'start', size:11, it:false, col:'--mt-e' });
    s += tx([x + L + 10, y + 78], '= 10 000 cm²', { anchor:'start', size:11, it:false, col:'--mt-e' });
    s += tx([x + L + 10, y + 104], 'so 1 cm² = 10⁻⁴ m²', { anchor:'start', size:11, it:false, bold:true, col:'--ut-text' });
    s += tx([x + L + 10, y + 130], 'and 1 cm³ = 10⁻⁶ m³', { anchor:'start', size:11, it:false, bold:true, col:'--ut-text' });
    return svg(340, 172, 'A square 1 m on each side is divided into a 10 by 10 grid. Each small square is 10 cm by 10 cm. One square metre equals 100 cm times 100 cm, which is 10 000 square centimetres, so one square centimetre is 10 to the minus 4 square metres, and one cubic centimetre is 10 to the minus 6 cubic metres.', s);
  }
  /* factor-label chain written in HTML */
  function chain(parts){ return EQ(parts.join(' × ')); }
  function strike(u){ return '<s>' + u + '</s>'; }

  /* =====================================================================
     RULE CARDS
     ===================================================================== */
  var PREFIX_RULE =
    '<table class="mttbl"><tr><th>prefix</th><th>symbol</th><th>factor</th></tr>'
    + '<tr><td>giga</td><td>G</td><td>10<sup>9</sup></td></tr><tr><td>mega</td><td>M</td><td>10<sup>6</sup></td></tr>'
    + '<tr><td>kilo</td><td>k</td><td>10<sup>3</sup></td></tr><tr><td>centi</td><td>c</td><td>10<sup>−2</sup></td></tr>'
    + '<tr><td>milli</td><td>m</td><td>10<sup>−3</sup></td></tr><tr><td>micro</td><td>μ</td><td>10<sup>−6</sup></td></tr>'
    + '<tr><td>nano</td><td>n</td><td>10<sup>−9</sup></td></tr></table>'
    + '<ul><li><b>Replace the prefix by its factor:</b> 3.50 km = 3.50 × 10<sup>3</sup> m.</li>'
    + '<li><b>Squared or cubed units:</b> square or cube the factor too: 1 cm<sup>2</sup> = (10<sup>−2</sup> m)<sup>2</sup> = 10<sup>−4</sup> m<sup>2</sup>.</li>'
    + '<li><b>SI base units</b> in mechanics: metre (m), kilogram (kg), second (s). Every other unit is built from them: 1 N = 1 kg·m/s<sup>2</sup>.</li></ul>';
  var CONV_RULE =
    '<p>A conversion factor is a fraction equal to 1, for example ' + fr('1609 m', '1 mi') + ' or ' + fr('1 h', '3600 s') + '.</p>'
    + '<ul><li>Multiply by factors arranged so that the <b>unwanted unit cancels</b> (it appears once on top and once on the bottom).</li>'
    + '<li>Squared units need the factor <b>twice</b>; cubed units, three times.</li>'
    + '<li>Sanity check: a smaller unit gives a bigger number (1 m = 100 cm).</li></ul>'
    + '<p class="utm">1 mi = 1609 m,  1 h = 3600 s,  1 ft = 0.3048 m (exact),  1 in = 2.54 cm (exact)</p>';
  var DIM_RULE =
    '<p>Dimensions: length <span class="utm">L</span>, mass <span class="utm">M</span>, time <span class="utm">T</span>. Brackets mean “dimension of”: <span class="utm">[<i>v</i>] = L T<sup>−1</sup></span>.</p>'
    + '<ol style="padding-left:1.3em"><li>Treat dimensions like algebra: [<i>xy</i>] = [<i>x</i>][<i>y</i>].</li>'
    + '<li>Only quantities with the <b>same</b> dimensions can be added or subtracted.</li>'
    + '<li>Every term on both sides of an equation has the same dimensions.</li>'
    + '<li>Arguments of sin, cos, e<sup><i>x</i></sup>, ln are dimensionless.</li>'
    + '<li>Pure numbers (½, 2π) have no dimensions: the check cannot find them.</li></ol>';

  /* ---------------- numbers ---------------- */
  var MI = 1609, FT = 0.3048;
  var cMis = 3.00e8 / MI, cMih = cMis * 3600;
  var hw = 65.0 * MI / 3600, hwk = 65.0 * MI / 1000;
  var room = 12.0 * 15.0, roomM = room * FT * FT;
  var yr = 365.25 * 24 * 3600, beats = 70 * 60 * 24 * 365.25 * 80;
  var vStr = Math.sqrt(40.0 / 0.0100);
  var DIMS = [['LT-1', 'L T⁻¹'], ['LT-2', 'L T⁻²'], ['L2T-2', 'L² T⁻²'], ['MLT-2', 'M L T⁻²'], ['ML2T-2', 'M L² T⁻²'], ['ML-1T-2', 'M L⁻¹ T⁻²'], ['MT-2', 'M T⁻²']];
  function dims(keys){ return DIMS.filter(function(d){ return keys.indexOf(d[0]) >= 0; }); }
  var OKBAD = [['ok', 'dimensionally consistent'], ['bad', 'NOT consistent']];

  var TUT = {
    id:'mu1', grade:'sf', challenge:true, title:'Units Tutorial: Prefixes, conversions and dimensional analysis',
    stages:[
    /* ================================ STAGE 1 ================================ */
    { name:'SI units and prefixes',
      subtitle:'Every measured quantity is a number times a unit. Prefixes are shorthand for powers of ten, and SI units let all the equations work together.',
      instr:INSTR, ruleTitle:'SI prefixes', rule:PREFIX_RULE,
      doneMsg:'You can read any prefix. Next: converting between unit systems with chains of conversion factors.',
      items:[
      { tab:'Prefixes', title:'From a prefix to a power of ten',
        given:'<p>Convert each quantity to SI units with no prefix (m, s or Hz).</p>',
        fig:function(){ return ladderFig(); },
        fields:[
          num('A 3.50 km run, in metres:', 3500, { unit:'m', traps:[ { v:3.5e-3, msg:'Kilo means × 10<sup>3</sup>: a kilometre is <i>more</i> metres, so the number gets bigger.' }, { v:350, msg:'Kilo is 10<sup>3</sup> (1000), not 100.' } ] }),
          num('A 250 mm pencil, in metres:', 0.25, { unit:'m', traps:[ { v:2.5, msg:'That treats mm as centimetres. Milli is 10<sup>−3</sup>.' }, { v:250000, msg:'A millimetre is smaller than a metre, so the number of metres is smaller: multiply by 10<sup>−3</sup>.' }, { v:0.025, msg:'Milli is 10<sup>−3</sup>: 250 × 10<sup>−3</sup> = 0.250.' } ] }),
          num('A 4.70 μs time delay, in seconds:', 4.7e-6, { unit:'s', traps:[ { v:4.7e-3, msg:'That is milli (m). Micro (μ) is 10<sup>−6</sup>.' }, { v:4.7e-9, msg:'That is nano. Micro is 10<sup>−6</sup>.' }, { v:4.7e6, msg:'The exponent is negative: a microsecond is a millionth of a second.' } ] }),
          num('A 633 nm laser wavelength, in metres:', 6.33e-7, { unit:'m', traps:[ { v:6.33e-4, msg:'That is 633 × 10<sup>−6</sup> (micro). Nano is 10<sup>−9</sup>.' }, { v:6.33e-10, msg:'633 × 10<sup>−9</sup> = 6.33 × 10<sup>−7</sup>: moving the decimal point two places to the left raises the exponent by 2.' }, { v:6.33e-12, msg:'Nano is 10<sup>−9</sup>, not 10<sup>−12</sup> (pico).' } ] }),
          num('A 2.45 GHz microwave-oven frequency, in Hz:', 2.45e9, { unit:'Hz', traps:[ { v:2.45e6, msg:'That is mega. Giga is 10<sup>9</sup>.' }, { v:2.45e-9, msg:'Giga is 10<sup>+9</sup>: the oven field oscillates billions of times per second.' } ] })
        ],
        hint:['Replace the prefix by its power of ten from the table, then tidy up into scientific notation.', '633 nm = 633 × 10<sup>−9</sup> m = 6.33 × 10<sup>2</sup> × 10<sup>−9</sup> m. Add the exponents.'],
        wrap:'<p>3500 m, 0.250 m, 4.70 × 10<sup>−6</sup> s, <b>6.33 × 10<sup>−7</sup> m</b>, 2.45 × 10<sup>9</sup> Hz. Before substituting into any equation, convert to SI: then the answer comes out in SI units automatically.</p>' },
      { tab:'Squares & cubes', title:'Areas, volumes and densities',
        given:'<p class="utm">1 cm = 10<sup>−2</sup> m,  1 L = 1000 cm<sup>3</sup>,  1 g = 10<sup>−3</sup> kg</p>',
        fig:function(){ return squareFig(); },
        fields:[
          num('1 cm<sup>2</sup> in m<sup>2</sup>:', 1e-4, { unit:'m<sup>2</sup>', traps:[ { v:1e-2, msg:'Square the factor too: (10<sup>−2</sup> m)<sup>2</sup> = 10<sup>−4</sup> m<sup>2</sup>. Count the small squares in the figure.' }, { v:1e4, msg:'A square centimetre is much smaller than a square metre: the exponent is negative.' } ] }),
          num('A sheet of paper has an area of 624 cm<sup>2</sup>. In m<sup>2</sup>:', 0.0624, { unit:'m<sup>2</sup>', traps:[ { v:6.24, msg:'You used 10<sup>−2</sup> once. For cm<sup>2</sup> use (10<sup>−2</sup>)<sup>2</sup> = 10<sup>−4</sup>.' } ] }),
          num('1 L in m<sup>3</sup>:', 1e-3, { unit:'m<sup>3</sup>', traps:[ { v:1e-6, msg:'That is 1 cm<sup>3</sup>. A litre is 1000 cm<sup>3</sup> = 1000 × 10<sup>−6</sup> m<sup>3</sup>.' }, { v:1000, msg:'A litre is much smaller than a cubic metre (a 1 m cube holds 1000 L).' } ] }),
          num('Aluminum has a density of 2.70 g/cm<sup>3</sup>. In kg/m<sup>3</sup>:', 2700, { unit:'kg/m<sup>3</sup>', traps:[
            { v:2.7e-3, msg:'You converted the grams but not the cm<sup>3</sup>. Dividing by 10<sup>−6</sup> m<sup>3</sup> multiplies by 10<sup>6</sup>.' },
            { v:0.27, msg:'cm<sup>3</sup> needs the factor 100 cubed (10<sup>6</sup>), not 100.' },
            { v:2.7e-9, msg:'cm<sup>3</sup> is in the <i>denominator</i>: replacing it with 10<sup>−6</sup> m<sup>3</sup> multiplies by 10<sup>6</sup>.' } ] })
        ],
        hint:['Write the unit with its factor in brackets, then apply the power: 1 cm<sup>3</sup> = (10<sup>−2</sup> m)<sup>3</sup>.', '2.70 g/cm<sup>3</sup> = 2.70 × 10<sup>−3</sup> kg / 10<sup>−6</sup> m<sup>3</sup>.'],
        wrap:'<p>1 cm<sup>2</sup> = 10<sup>−4</sup> m<sup>2</sup>, 624 cm<sup>2</sup> = 0.0624 m<sup>2</sup>, 1 L = 10<sup>−3</sup> m<sup>3</sup>, and <b>2.70 g/cm<sup>3</sup> = 2700 kg/m<sup>3</sup></b>. Handy check: water is 1.00 g/cm<sup>3</sup> = 1000 kg/m<sup>3</sup>, so a litre of water has a mass of 1 kg.</p>' },
      { tab:'Derived units', title:'Building units from m, kg and s',
        given:'<p>Use the defining equations: <span class="utm"><i>F</i> = <i>ma</i>, <i>W</i> = <i>Fd</i>, <i>P</i> = <i>W</i>/<i>t</i>, <i>p</i> = <i>F</i>/<i>A</i></span>.</p>',
        fields:[
          ch('The SI base unit of mass is the\u2026', [['kg', 'kilogram (kg)'], ['g', 'gram (g)'], ['N', 'newton (N)']], 'kg', { fb:{ g:'The gram is not the base unit. The kilogram is the only SI base unit that already carries a prefix.', N:'The newton is a unit of force (weight), not mass.' } }),
          ch('1 N (newton) equals\u2026', [['a', 'kg·m/s²'], ['b', 'kg·m²/s²'], ['c', 'kg·m/s']], 'a', { fb:{ b:'That is a joule. F = ma: kg × m/s².', c:'kg·m/s is a unit of momentum. Acceleration has s².' } }),
          ch('1 J (joule = N·m) equals\u2026', [['a', 'kg·m/s²'], ['b', 'kg·m²/s²'], ['c', 'kg·m²/s³']], 'b', { fb:{ a:'That is a newton. Multiply by one more metre.', c:'That is a watt (J/s).' } }),
          ch('1 W (watt = J/s) equals\u2026', [['a', 'kg·m²/s²'], ['b', 'kg·m²/s³'], ['c', 'kg·m/s³']], 'b', { fb:{ a:'That is a joule. Divide by one more second.', c:'A joule has m²; dividing by s does not change that.' } }),
          ch('1 Pa (pascal = N/m²) equals\u2026', [['a', 'kg/(m·s²)'], ['b', 'kg·m/s²'], ['c', 'kg/(m²·s²)']], 'a', { fb:{ b:'That is a newton. Divide by m².', c:'N already contains one metre on top: kg·m/s² ÷ m² = kg/(m·s²).' } })
        ],
        hint:'Start from the newton (kg·m/s²) and multiply or divide by metres and seconds.',
        wrap:'<p>N = kg·m/s², J = kg·m²/s², W = kg·m²/s³, Pa = kg/(m·s²). When every quantity is in SI units, the answer of any formula comes out in SI units too, so you never need to carry these combinations by hand.</p>' }
      ] },
    /* ================================ STAGE 2 ================================ */
    { name:'Converting units',
      subtitle:'A chain of conversion factors, each equal to 1, changes the units without changing the quantity.',
      instr:INSTR, ruleTitle:'Conversion factors', rule:CONV_RULE,
      doneMsg:'You can convert anything. Last stage: using dimensions to check (and even find) equations.',
      items:[
      { tab:'Speed of light', title:'The speed of light in miles per hour',
        given:'<p class="utm"><i>c</i> = 3.00 × 10<sup>8</sup> m/s</p>' + chain([fr('3.00 × 10<sup>8</sup> ' + strike('m'), strike('s')), fr('1 mi', '1609 ' + strike('m')), fr('3600 ' + strike('s'), '1 h')]),
        fields:[
          num('Step 1: <i>c</i> in mi/s:', cMis, { unit:'mi/s', traps:[ { v:3.00e8 * MI, msg:'The factor is upside down: put 1609 m on the <i>bottom</i> so that m cancels.' } ] }),
          num('Step 2: <i>c</i> in mi/h:', cMih, { unit:'mi/h', traps:[ { v:cMis / 3600, msg:'An hour is 3600 s, so in an hour light goes 3600 times farther: multiply. (The s must cancel: 3600 s goes on top.)' } ] })
        ],
        hint:'Write each factor so that the unit you want to remove appears once on top and once on the bottom.',
        wrap:'<p>1.86 × 10<sup>5</sup> mi/s, so <b><i>c</i> = 6.71 × 10<sup>8</sup> mi/h</b>. Light circles the Earth (about 25 000 mi) more than 7 times in one second.</p>' },
      { tab:'Highway speed', title:'A highway speed in SI units',
        given:'<p>A car travels at 65.0 mi/h.</p>' + chain([fr('65.0 ' + strike('mi'), strike('h')), fr('1609 m', '1 ' + strike('mi')), fr('1 ' + strike('h'), '3600 s')]),
        fields:[
          num('Speed in m/s:', hw, { unit:'m/s', traps:[ { v:65.0 * 3600 / MI, msg:'Both factors are upside down. Miles should cancel (1609 m on top) and hours should cancel (3600 s on the bottom).' }, { v:65.0 * MI, msg:'You still need to convert hours to seconds: divide by 3600.' } ] }),
          num('Speed in km/h:', hwk, { unit:'km/h', traps:[ { v:65.0 / 1.609, msg:'A kilometre is shorter than a mile, so the number of km is larger: multiply by 1.609.' } ] })
        ],
        hint:'For km/h only the distance changes: 1 mi = 1.609 km.',
        wrap:'<p><b>29.1 m/s</b> and 105 km/h. Useful benchmark: 1 m/s ≈ 2.24 mi/h, so walking at 1.4 m/s is about 3 mi/h.</p>' },
      { tab:'Room area', title:'Converting an area',
        given:'<p>A room is 12.0 ft by 15.0 ft.  <span class="utm">1 ft = 0.3048 m</span></p>',
        fields:[
          num('Floor area in ft<sup>2</sup>:', room, { unit:'ft<sup>2</sup>' }),
          num('Floor area in m<sup>2</sup>:', roomM, { unit:'m<sup>2</sup>', traps:[ { v:room * FT, msg:'ft<sup>2</sup> = ft × ft: use the factor 0.3048 m/ft <b>twice</b>.' }, { v:room / FT / FT, msg:'A square foot is smaller than a square metre, so the number of m<sup>2</sup> must be smaller.' } ] }),
          num('Check: convert each side to metres first, then multiply. Area =', roomM, { unit:'m<sup>2</sup>' })
        ],
        hint:'180 ft<sup>2</sup> × (0.3048 m/ft)<sup>2</sup>, or (12.0 × 0.3048 m)(15.0 × 0.3048 m).',
        wrap:'<p>180 ft<sup>2</sup> = <b>16.7 m<sup>2</sup></b> both ways. Squared units need the conversion factor squared.</p>' },
      { tab:'Acceleration', title:'Converting a rate of a rate',
        given:'<p>Free-fall acceleration: <span class="utm"><i>g</i> = 9.80 m/s<sup>2</sup></span>.</p>',
        fields:[
          num('<i>g</i> in ft/s<sup>2</sup>:', 9.80 / FT, { unit:'ft/s<sup>2</sup>', traps:[ { v:9.80 * FT, msg:'A foot is shorter than a metre, so there are more feet: divide by 0.3048.' } ] }),
          num('<i>g</i> in (km/h) per second, the speed gained each second:', 9.80 * 3600 / 1000, { unit:'(km/h)/s', traps:[ { v:9.80 / 3.6, msg:'1 m/s = 3.6 km/h, so multiply by 3.6.' }, { v:9.80 * 3600 * 3600 / 1000, msg:'Only one of the two seconds is converted: the speed (m/s → km/h). The other “per second” stays.' } ] })
        ],
        hint:'(m/s)/s → (km/h)/s: convert only the speed part, using 1 m/s = 3600 m/h = 3.6 km/h.',
        wrap:'<p><b>32.2 ft/s<sup>2</sup></b>, and 35.3 km/h gained every second: a falling object passes highway speed in about 3 s (ignoring air drag).</p>' }
      ] },
    /* ================================ STAGE 3 ================================ */
    { name:'Dimensional analysis and estimates',
      subtitle:'Dimensions are a free check on every equation you write, and sometimes they can even tell you what the equation must be.',
      instr:INSTR, ruleTitle:'Dimensional analysis', rule:DIM_RULE,
      doneMsg:'',
      items:[
      { tab:'Dimensions', title:'Dimensions of common quantities',
        given:'<p>Build each one from the defining equation: <span class="utm"><i>v</i> = <i>dx</i>/<i>dt</i>, <i>a</i> = <i>dv</i>/<i>dt</i>, <i>F</i> = <i>ma</i>, <i>K</i> = ½<i>mv</i><sup>2</sup>, <i>p</i> = <i>F</i>/<i>A</i>, <i>F</i> = <i>kx</i></span></p>',
        fields:[
          ch('[acceleration] =', dims(['LT-1', 'LT-2', 'L2T-2']), 'LT-2', { fb:{ 'LT-1':'That is velocity. Acceleration is velocity per time.', 'L2T-2':'Only one L: (L T⁻¹)/T.' } }),
          ch('[force] =', dims(['MLT-2', 'ML2T-2', 'LT-2']), 'MLT-2', { fb:{ 'ML2T-2':'That is energy (force × distance).', 'LT-2':'Do not forget the mass: F = ma.' } }),
          ch('[kinetic energy] =', dims(['MLT-2', 'ML2T-2', 'L2T-2']), 'ML2T-2', { fb:{ 'MLT-2':'Velocity is squared: M (L T⁻¹)².', 'L2T-2':'Do not forget the mass.' } }),
          ch('[pressure] =', dims(['ML-1T-2', 'MLT-2', 'ML2T-2']), 'ML-1T-2', { fb:{ 'MLT-2':'That is force. Divide by area, L².', 'ML2T-2':'Area is in the denominator: M L T⁻² / L².' } }),
          ch('[spring constant <i>k</i>] =', dims(['MT-2', 'MLT-2', 'ML-1T-2']), 'MT-2', { fb:{ 'MLT-2':'That is a force. k = F/x removes one L.', 'ML-1T-2':'k = F/x divides by L once, not twice.' } })
        ],
        hint:'Replace each quantity by its dimensions and simplify like algebra: [K] = M (L T⁻¹)².',
        wrap:'<p>L T⁻², M L T⁻², M L² T⁻², M L⁻¹ T⁻², M T⁻². Notice that energy = force × length: every form of energy (½<i>kx</i><sup>2</sup>, <i>mgh</i>, ½<i>mv</i><sup>2</sup>) has the same dimensions M L² T⁻².</p>' },
      { tab:'Check equations', title:'Is the equation dimensionally consistent?',
        given:'<p><i>x</i>: position, <i>v</i>: speed, <i>a</i>: acceleration, <i>t</i>: time, <i>m</i>: mass, <i>L</i>: length, <i>g</i>: free-fall acceleration, <i>ω</i>: angular frequency (s<sup>−1</sup>), <i>A</i>: a length.</p>',
        fields:[
          ch('<i>x</i> = ½<i>at</i><sup>2</sup>', OKBAD, 'ok', { fb:{ bad:'[<i>at</i><sup>2</sup>] = L T⁻² T² = L. It matches [<i>x</i>].' } }),
          ch('<i>x</i> = <i>at</i>', OKBAD, 'bad', { fb:{ ok:'[<i>at</i>] = L T⁻² × T = L T⁻¹, a speed, not a length.' } }),
          ch('<i>v</i><sup>2</sup> = <i>v</i><sub>0</sub><sup>2</sup> + 2<i>ax</i>', OKBAD, 'ok', { fb:{ bad:'[<i>ax</i>] = L T⁻² × L = L² T⁻², the same as [<i>v</i><sup>2</sup>].' } }),
          ch('<i>T</i> = 2π√(<i>L</i>/<i>g</i>)', OKBAD, 'ok', { fb:{ bad:'[<i>L</i>/<i>g</i>] = L / (L T⁻²) = T², and √(T²) = T.' } }),
          ch('<i>K</i> = ½<i>mv</i>', OKBAD, 'bad', { fb:{ ok:'[<i>mv</i>] = M L T⁻¹ (momentum). Energy is M L² T⁻².' } }),
          ch('<i>x</i> = <i>A</i> cos(<i>ωt</i>)', OKBAD, 'ok', { fb:{ bad:'[<i>ωt</i>] = T⁻¹ × T: dimensionless, as an argument of cos must be. And [<i>A</i>] = L.' } })
        ],
        hint:'Replace every symbol by its dimensions and compare the two sides term by term. Ignore pure numbers like ½ and 2π.',
        wrap:'<p>Only <i>x</i> = <i>at</i> and <i>K</i> = ½<i>mv</i> fail. A consistent equation can still be wrong (a missing ½ is invisible to the check), but an inconsistent one is <b>always</b> wrong: check before you calculate.</p>' },
      { tab:'Find exponents', title:'Predicting a formula from dimensions',
        given:'<p>The speed of a wave on a string depends on the tension <i>F</i> (N) and the mass per length <i>μ</i> (kg/m):</p>' + EQ('<i>v</i> = <i>C F</i><sup><i>a</i></sup> <i>μ</i><sup><i>b</i></sup>') + '<p>where <i>C</i> is a pure number.</p>',
        instr:'Type exponents as decimals (0.5, not 1/2). The final speed needs at least three significant figures.',
        fields:[
          ch('[<i>μ</i>] =', [['a', 'M L⁻¹'], ['b', 'M L'], ['c', 'M L⁻³']], 'a', { fb:{ b:'Mass <i>per</i> length: divide by L.', c:'That is a volume density.' } }),
          num('Matching T: [<i>F</i><sup><i>a</i></sup>] contributes T<sup>−2<i>a</i></sup> and <i>v</i> has T<sup>−1</sup>. So <i>a</i> =', 0.5, { traps:[ { v:2, msg:'−2<i>a</i> = −1, so <i>a</i> = ½.' }, { v:-0.5, msg:'−2<i>a</i> = −1 gives a positive <i>a</i>.' } ] }),
          num('Matching M: M<sup><i>a</i> + <i>b</i></sup> must be M<sup>0</sup>. So <i>b</i> =', -0.5, { traps:[ { v:0.5, msg:'<i>a</i> + <i>b</i> = 0, so <i>b</i> = −<i>a</i>.' } ] }),
          num('With <i>C</i> = 1 (the exact result), <i>F</i> = 40.0 N and <i>μ</i> = 0.0100 kg/m, <i>v</i> =', vStr, { unit:'m/s', traps:[ { v:40.0 / 0.0100, msg:'Do not forget the square root: <i>v</i> = √(<i>F</i>/<i>μ</i>).' }, { v:Math.sqrt(0.01 / 40), msg:'Upside down: <i>v</i> = √(<i>F</i>/<i>μ</i>).' } ] })
        ],
        hint:['Write [<i>F</i><sup><i>a</i></sup><i>μ</i><sup><i>b</i></sup>] = (M L T⁻²)<sup><i>a</i></sup>(M L⁻¹)<sup><i>b</i></sup> = M<sup><i>a</i>+<i>b</i></sup> L<sup><i>a</i>−<i>b</i></sup> T<sup>−2<i>a</i></sup>, and set it equal to L¹ T⁻¹ M⁰.', 'Check the L exponent with your answers: <i>a</i> − <i>b</i> should be 1.'],
        wrap:'<p><i>a</i> = ½, <i>b</i> = −½: <b><i>v</i> = √(<i>F</i>/<i>μ</i>) = 63.2 m/s</b>. Dimensions fixed the whole formula except the number <i>C</i> (which turns out to be exactly 1). Tighter strings carry faster waves; heavier strings, slower ones.</p>' },
      { tab:'Estimates', title:'Orders of magnitude',
        given:'<p>A heart beats about 70 times per minute. Take a lifetime of 80.0 years and 365.25 days per year.</p>',
        fields:[
          num('Seconds in one year:', yr, { unit:'s', traps:[ { v:365.25 * 24 * 60, msg:'That is minutes. Multiply by 60 once more.' } ] }),
          num('Heartbeats in a lifetime:', beats, { traps:[ { v:70 * 60 * 24 * 365.25, msg:'That is one year. Multiply by 80.0.' }, { v:70 * 24 * 365.25 * 80, msg:'70 beats per <i>minute</i>: there are 60 minutes in each hour.' } ] }),
          num('Order of magnitude: the power of ten closest to that number is 10<sup><i>n</i></sup> with <i>n</i> =', 9, { traps:[ { v:10, atol:0.01, msg:'2.9 × 10<sup>9</sup> is closer to 10<sup>9</sup> than to 10<sup>10</sup> (log<sub>10</sub> of it is 9.47).' } ] }),
          num('A useful benchmark: π × 10<sup>7</sup> =', Math.PI * 1e7, { unit:'s', miss:'Just multiply 3.1416 by 10<sup>7</sup>.' })
        ],
        hint:'Chain the factors: beats/min × min/h × h/day × day/yr × yr.',
        wrap:'<p>3.16 × 10<sup>7</sup> s per year (≈ π × 10<sup>7</sup> s), and about <b>2.9 × 10<sup>9</sup></b> heartbeats: order of magnitude 10<sup>9</sup>. Before any long calculation, a quick order-of-magnitude estimate tells you roughly what to expect, so a calculator slip (a missing 10<sup>3</sup>, a wrong prefix) stands out immediately.</p>' }
      ] }
    ]
  };

  U.start(thisq, TUT);
})();
