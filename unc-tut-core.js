/* =====================================================================
UNCERTAINTY, ENERGY AND TRIG TUTORIALS — SHARED ENGINE  (unc-tut-core.js)
Loaded once per page, before a tutorial content file (unc-tut-t1/2/3/4.js).
Provides: number parsing and precision checking, the stage/item engine,
math-layout helpers, shared per-question state and accessibility helpers.
A content file calls  UTCore.start(thisq, TUTORIAL)  where TUTORIAL is
{ id, title, stages:[ { name, subtitle, instr, rule, items:[ ITEM ] } ] }
ITEM  = { tab, title, given, rule?, fig?, figInit?, fields:[ FIELD ], hint, wrap }
FIELD = { type:'num'|'round'|'choice', prompt, unit?, ... } (see check()).
Optional TUTORIAL flags:
 grade:'sf'      numeric answers are judged by significant figures (see sfCheck)
 challenge:true  each stage offers a one-try "test out" challenge on its last item
DEBUGGING (authors only): set  window.utDebug = true  (every tutorial on the page),
 window.utDebug = { '4009':true }  (one question), or add ?utdebug=1 to the page URL.
 Debug mode opens every stage, unlocks every item tab, adds a "Fill answers" button
 and a stage/item jump menu, and never writes to the MOM completion box.
fig(thisq) returns HTML (usually an SVG) shown under the given values;
figInit(el, api) makes it interactive. api = { thisq, st (persistent
per-item object), done, say(msg), every(ms, fn), calm (reduced motion) }.
===================================================================== */
(function(){
'use strict';
if (window.UTCore) return;          /* already loaded by another question */
var UT = {};

/* ---------------------------------------------------------------------
MATH LAYOUT HELPERS (used by the content files)
--------------------------------------------------------------------- */
UT.fr = function(n, d){
return '<span class="utfrac"><span class="utnum">' + n + '</span><span class="utsr"> over </span><span class="utden">' + d + '</span></span><span class="utsr">, end fraction, </span>';
};
UT.sq = function(x){
return '<span class="utsqrt"><span class="utrsign" aria-hidden="true">\u221A</span><span class="utsr">square root of </span><span class="utrin">' + x + '</span></span><span class="utsr">, end root, </span>';
};
UT.eq = function(h){ return '<span class="uteq utm">' + h + '</span>'; };
UT.esc = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
UT.plain = function(h){ return String(h).replace(/<span class="utsr">([^<]*)<\/span>/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); };

/* ---------------------------------------------------------------------
NUMBER PARSING
Accepts 0.013, -2.5, .5, 1.30e3, 1.30E-3, 1.30x10^3, 1.30×10^(-3), 1.30*10^3.
Returns { v, sci, lo, hi } where lo..hi is the range of possible
place values (powers of ten) of the last significant digit. A whole
number written without a decimal point (1300) is ambiguous: lo=0, hi=2.
--------------------------------------------------------------------- */
UT.parse = function(s){
s = String(s == null ? '' : s).replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, '').replace(/,/g, '');
if (!s) return null;
var m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+)|[x\u00D7*\u00B7]10\^\(?([+-]?\d+)\)?)?$/);
if (!m) return null;
var ip = m[2] || '', fp = m[3], hasDot = fp !== undefined; fp = fp || '';
if (!ip && !fp) return null;
var ex = m[4] !== undefined ? parseInt(m[4], 10) : (m[5] !== undefined ? parseInt(m[5], 10) : 0);
var sci = m[4] !== undefined || m[5] !== undefined;
var v = Number((m[1] === '-' ? '-' : '') + (ip || '0') + '.' + (fp || '0') + 'e' + ex);
if (!isFinite(v)) return null;
var lo, hi;
if (hasDot) { lo = hi = ex - fp.length; }
else {
var dg = ip.replace(/^0+/, ''), tz = 0;
if (!dg) { lo = hi = ex; }
else { while (tz < dg.length - 1 && dg.charAt(dg.length - 1 - tz) === '0') tz++; lo = ex; hi = ex + tz; }
}
return { v:v, sci:sci, lo:lo, hi:hi };
};
UT.roundTo = function(x, place){
var p = Math.pow(10, place), y = x / p;
return Math.round(y + (y >= 0 ? 1e-9 : -1e-9)) * p;
};
UT.same = function(a, b, place){
var sc = Math.max(Math.abs(b), place === undefined ? 0 : Math.pow(10, place), 1e-12);
return Math.abs(a - b) <= 1e-9 * sc;
};
UT.placeName = function(p){
var n = { '-4':'ten-thousandths', '-3':'thousandths', '-2':'hundredths', '-1':'tenths', '0':'ones', '1':'tens', '2':'hundreds', '3':'thousands' };
return n[String(p)] || ('10^' + p);
};
UT.leading = function(x){ x = Math.abs(x); if (!x) return 0; return Math.floor(x / Math.pow(10, Math.floor(Math.log(x) / Math.LN10 + 1e-12)) + 1e-9); };
UT.nsigFor = function(x){ return UT.leading(x) === 1 ? 2 : 1; };
/* place of the target answer of a 'round' field */
UT.targetPlace = function(f){ if (f.place !== undefined) return f.place; var p = UT.parse(f.ans); return p ? p.lo : 0; };

/* ---------------------------------------------------------------------
FIELD CHECKING  ->  { ok:bool, msg:html }
num   : { ans, tol (relative, default 0.01) | atol (absolute), traps:[{v,tol?,atol?,msg}], miss, help }
round : { ans (string), alt:[strings], place?, raw?, role:'unc'|'val'|'sf', why?, sci?, traps:[{s|v,msg}], help }
choice: { opts:[[value,label]], ans, fb:{value:msg}, miss }
--------------------------------------------------------------------- */
function near(a, b, f, tr){
if (tr && tr.atol !== undefined) return Math.abs(a - b) <= tr.atol;
if (!tr && f.atol !== undefined) return Math.abs(a - b) <= f.atol;
var t = (tr && tr.tol) || f.tol || 0.01;
return Math.abs(a - b) <= t * Math.max(Math.abs(b), 1e-15);
}
UT.check = function(f, val){
var s = String(val == null ? '' : val).trim();
if (f.type === 'choice') {
if (!s) return { ok:false, empty:true, msg:'Choose an answer.' };
if (s === String(f.ans)) return { ok:true };
return { ok:false, msg:(f.fb && f.fb[s]) || f.miss || 'Not this one. Look at the rule card again.' };
}
if (!s) return { ok:false, empty:true, msg:'This box is empty.' };
var p = UT.parse(s);
if (!p) return { ok:false, fmt:true, msg:'Type a plain number such as 0.013, 2.3e-2 or 2.3\u00D710^-2 (no units, no \u00B1 sign).' };
var i, tr;
if (f.type === 'num' && f.sf) return sfCheck(f, p, s);
if (f.type === 'num') {
if (near(p.v, f.ans, f)) return { ok:true };
if (f.traps) for (i=0; i<f.traps.length; i++) { tr = f.traps[i]; if (near(p.v, tr.v, f, tr)) return { ok:false, msg:tr.msg, trap:true }; }
return { ok:false, msg:f.miss || 'Not quite. Recompute this step, keeping a few extra digits (do not round yet).' };
}
/* round */
var place = UT.targetPlace(f), tgt = [f.ans].concat(f.alt || []);
if (f.sci && !p.sci) return { ok:false, msg:'Write this one in scientific notation, for example 1.30e3 or 1.30\u00D710^3.' };
for (i=0; i<tgt.length; i++) {
var tp = UT.parse(tgt[i]);
if (UT.same(p.v, tp.v, place) && p.lo <= place && place <= p.hi) return { ok:true, alt:i > 0 };
}
if (f.traps) for (i=0; i<f.traps.length; i++) {
tr = f.traps[i];
if ((tr.s !== undefined && s.replace(/\s+/g, '') === tr.s) || (tr.v !== undefined && UT.same(p.v, tr.v))) return { ok:false, msg:tr.msg, trap:true };
}
var T = UT.parse(f.ans).v, pn = UT.placeName(place), role = f.role || 'sf';
var raw = f.raw, why = f.why || '';
var nsig = raw !== undefined ? UT.nsigFor(raw) : null;
var uncWhy = raw !== undefined ? ('The leading (first nonzero) digit of the uncertainty is ' + UT.leading(raw) + ', so keep ' + (nsig === 2 ? '<b>two</b> significant figures (a leading 1 keeps two).' : '<b>one</b> significant figure.')) : '';
var valWhy = 'Round the value to the same decimal place as its rounded uncertainty: the <b>' + pn + '</b> place.';
var rule = role === 'unc' ? uncWhy : role === 'val' ? valWhy : why;
if (raw !== undefined && p.hi < place && Math.abs(p.v - raw) <= Math.pow(10, p.hi) * 1.0001 && !UT.same(UT.roundTo(p.v, place), T, place))
return { ok:false, msg:'This is (close to) the unrounded number. ' + rule };
if (raw !== undefined && p.hi < place && Math.abs(p.v - raw) <= Math.pow(10, p.hi) * 1.0001)
return { ok:false, msg:'This is the unrounded number. ' + rule };
if (p.hi < place) {
if (UT.same(UT.roundTo(p.v, place), T, place)) return { ok:false, msg:'The right number, but with too many digits. ' + rule };
return { ok:false, msg:'Too many digits, and the value is off too. ' + rule };
}
if (p.lo > place) {
if (UT.same(UT.roundTo(T, p.lo), p.v)) return { ok:false, msg:'You rounded too far: too few digits. ' + rule };
return { ok:false, msg:'Too few digits. ' + rule };
}
if (raw !== undefined && Math.abs(p.v - T) <= 1.01 * Math.pow(10, place) && Math.abs(p.v - T) > 0)
return { ok:false, msg:'The number of digits is right, but the last digit is off. Round the unrounded value (' + UT.fmt(raw) + ') carefully: look at the first digit you drop.' };
return { ok:false, msg:f.miss || ('The number of digits is right but the value is not. ' + (role === 'sf' ? 'Recompute, then round.' : 'Check the earlier steps.')) };
};
/* ---------------------------------------------------------------------
SIGNIFICANT-FIGURE GRADING  (fields with f.sf = number of sig figs, default 3)
The student's value and the exact answer are both rounded to f.sf significant
figures (the decimal place is set by the exact answer). They must agree to
within f.slack (default 1) in that last digit, which allows for rounding in
earlier steps. Extra digits are fine; fewer are not, unless the entry is
exactly right (0, 90, 0.75, 1.5 ...). Traps keep their own tolerance.
--------------------------------------------------------------------- */
function sfCheck(f, p, s){
var a = f.ans, v = p.v, n = f.sf, slack = f.slack === undefined ? 1 : f.slack, i, tr;
if (Math.abs(v - a) <= 1e-9 * Math.max(Math.abs(a), 1e-12)) return { ok:true };
function traps(){
if (f.traps) for (i=0; i<f.traps.length; i++) { tr = f.traps[i]; if (near(v, tr.v, f, tr)) return { ok:false, msg:tr.msg, trap:true }; }
return null;
}
if (a === 0) return traps() || { ok:false, msg:f.miss || 'Not quite. Recompute this step.' };
var place = Math.floor(Math.log(Math.abs(a)) / Math.LN10 + 1e-12) - (n - 1);
var unit = Math.pow(10, place), ra = UT.roundTo(a, place);
if (p.lo <= place && Math.abs(UT.roundTo(v, place) - ra) <= unit * (slack + 1e-6)) return { ok:true };
var t = traps(); if (t) return t;
var words = ['zero','one','two','three','four','five','six'][n] || String(n);
if (p.lo > place && UT.same(UT.roundTo(a, p.lo), v, p.lo))
return { ok:false, msg:'Right value, but rounded too far. Give at least <b>' + words + ' significant figures</b>.' };
if (Math.abs(v - a) <= 0.03 * Math.abs(a))
return { ok:false, msg:'Close, but it does not agree to ' + words + ' significant figures. Avoid rounding in the middle of the calculation: keep extra digits until the final answer.' };
return { ok:false, msg:f.miss || 'Not quite. Recompute this step, keeping a few extra digits (do not round yet).' };
}
UT.fmt = function(x){ if (!isFinite(x)) return String(x); var a = Math.abs(x); if (a !== 0 && (a < 1e-3 || a >= 1e6)) return x.toExponential(4); return String(Number(x.toPrecision(6))); };

/* ---------------------------------------------------------------------
SHARED PER-QUESTION STATE
--------------------------------------------------------------------- */
UT.state = function(thisq, T){
var k = 'utState_' + thisq;
if (!window[k]) {
var st = [];
T.stages.forEach(function(S){
var items = []; S.items.forEach(function(){ items.push({ inp:{}, mark:{}, wrong:{}, msg:null, done:false, tries:0, hints:0 }); });
st.push({ cur:0, items:items, open:false });
});
st[0].open = true;
window[k] = { a11y:{ lm:false, nr:true, hc:false, cb:false, fs:0 }, st:st, finishedAt:null,
reportPart:(typeof window.utReportPart === 'number') ? window.utReportPart : null };
}
return window[k];
};
/* which MOM part receives the completion status (null = none)
priority: opts.part > T.reportPart > window.utReportPart (map keyed by thisq, or a number) */
UT.reportPartFor = function(thisq, T, opts){
 var v = (opts && opts.part !== undefined) ? opts.part : T.reportPart, g = window.utReportPart;
 if (v === undefined && g !== undefined && g !== null) v = (typeof g === 'object') ? g[thisq] : g;
 v = (v === undefined || v === null || v === '') ? NaN : Number(v);
 return (isFinite(v) && v >= 0) ? Math.floor(v) : null;
};
/* ---------------------------------------------------------------------
THE ENGINE
--------------------------------------------------------------------- */
UT.tuts = {};
UT.start = function(thisq, T, opts){
UT.tuts[thisq] = T;
if (T.grade === 'sf') T.stages.forEach(function(S){ S.items.forEach(function(It){ It.fields.forEach(function(f){
if (f.type === 'num' && f.sf !== false && !f.sf) f.sf = 3; }); }); });
var SH = UT.state(thisq, T), NS = T.stages.length;
var DBG = (function(){ var g = window.utDebug; if (opts && opts.debug) return true;
 if (g === true || g === 1) return true; if (g && typeof g === 'object' && g[thisq]) return true;
 try { return /[?&]utdebug=1(&|$)/.test(window.location.search); } catch(e){ return false; } })();
if (DBG) SH.st.forEach(function(x){ x.open = true; });
var timers = {};
function stopTimers(n){ (timers[n] || []).forEach(clearInterval); timers[n] = []; }
function id(n, name){ return 'ut' + n + name + '_' + thisq; }
function $(n, name){ return document.getElementById(id(n, name)); }
function stageDone(n){ return SH.st[n].items.every(function(it){ return it.done; }); }
function lastI(n){ return T.stages[n].items.length - 1; }
function chalOn(n){ return SH.st[n].chal === 'active'; }
function canChal(n){
var st = SH.st[n];
return !!T.challenge && T.stages[n].items.length > 1 && !st.chal && !st.items.some(function(d){ return d.done; });
}
function chalBar(n){
var S = T.stages[n], L = lastI(n), st = SH.st[n];
if (canChal(n))
return '<div class="utchal"><p><b>Already know this?</b> Skip ahead with the <b>stage challenge</b>: item ' + (L+1) + ', \u201C' + S.items[L].title + '\u201D. '
+ 'You get <b>one try</b> and no hints. Get every box right and the whole stage is complete; miss any box and you work through the stage from item 1.</p>'
+ '<button type="button" class="utbtn utbtnmain" id="' + id(n,'ChalGo') + '">Take the challenge</button></div>';
if (chalOn(n))
return '<div class="utchal utchalon" role="status"><p><b>Challenge in progress.</b> One try, no hints. Empty boxes and unreadable entries do not use up your try.</p>'
+ '<button type="button" class="utbtn" id="' + id(n,'ChalNo') + '">Cancel the challenge</button></div>';
if (st.chal === 'passed') return '<div class="utchal utchalok"><p><b>Challenge passed.</b> The other items are marked as skipped; open any of them to see its worked answer.</p></div>';
return '';
}

 /* ---- reporting to an optional hidden MOM answer box ---- */
 function partNow(){ var p = UT.reportPartFor(thisq, T, opts); return p !== null ? p : SH.reportPart; }
 function getBox(){
 if (opts && opts.boxId) return document.getElementById(opts.boxId);
 var p = partNow(); if (p === null || p === undefined) return null;
 var pad = String(p); while (pad.length < 3) pad = '0' + pad;
 return document.getElementById('qn' + thisq + pad);
 }
 /* 'complete' -> NS, 'incomplete:k' -> k, anything else -> -1 */
 function rank(v){
 v = String(v || '').replace(/\s+/g, '').toLowerCase();
 if (v === 'complete') return NS;
 var m = v.match(/^incomplete:(\d+)$/);
 return m ? Math.min(NS, parseInt(m[1], 10)) : -1;
 }
 function report(){
 if (DBG) return;
 var box = getBox(); if (!box) return;
 var k = 0; for (var n=0; n<NS; n++) if (stageDone(n)) k++;
 if (rank(box.value) >= k) return; /* never lower what is already recorded */
 box.value = k === NS ? 'complete' : ('incomplete:' + k);
 ['input','change'].forEach(function(t){
 var ev; try { ev = new Event(t, { bubbles:true }); } catch(e){ ev = document.createEvent('Event'); ev.initEvent(t, true, true); }
 box.dispatchEvent(ev);
 });
 }
 /* after a MOM submit/reload: rebuild stage completion from the saved box value */
 function restoreFromBox(){
 if (SH.restoreChecked) return; SH.restoreChecked = true;
 var box = getBox(), k = box ? rank(box.value) : -1;
 if (k <= 0) return;
 for (var n=0; n<k; n++){
 SH.st[n].open = true;
 if (!stageDone(n)) SH.st[n].items.forEach(function(d){ d.done = true; d.restored = true; });
 }
 if (k < NS) SH.st[k].open = true;
 SH.restored = k;
 }
 
/* ---- accessibility toolbar ---- */
function toolbarHTML(n){
function b(k, label, on){ return '<button type="button" class="uta11ybtn' + (on ? ' uta11yon' : '') + '" data-a11y="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + label + '</button>'; }
return '<div class="uta11y" role="toolbar" aria-label="Display options">'
+ b('lm','LIGHT MODE',false) + b('nr','NARRATION: ON',true) + b('hc','HIGH CONTRAST',false)
+ b('cb','COLOR-BLIND SAFE',false) + b('fs','FONT SIZE: NORMAL',false) + '</div>'
+ '<div class="utnarbar utnarshow" id="' + id(n,'Nar') + '" role="status" aria-live="polite" aria-atomic="true"></div>';
}
function applyA11y(){
var a = SH.a11y, labels = { lm:'LIGHT MODE', hc:'HIGH CONTRAST', cb:'COLOR-BLIND SAFE' };
for (var n=0; n<NS; n++){
var root = $(n, 'Root'); if (!root) continue;
root.classList.toggle('utlm', a.lm); root.classList.toggle('uthc', a.hc); root.classList.toggle('utcb', a.cb);
root.style.setProperty('--utfs', ['15px','17px','20px'][a.fs]);
var btns = root.querySelectorAll('.uta11ybtn');
for (var i=0; i<btns.length; i++){
var k = btns[i].getAttribute('data-a11y'), on = k === 'fs' ? a.fs > 0 : !!a[k];
btns[i].classList.toggle('uta11yon', on); btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
btns[i].textContent = k === 'nr' ? ('NARRATION: ' + (a.nr ? 'ON' : 'OFF')) : k === 'fs' ? ('FONT SIZE: ' + ['NORMAL','LARGE','XL'][a.fs]) : labels[k];
}
var nar = root.querySelector('.utnarbar'); if (nar) nar.classList.toggle('utnarshow', a.nr);
}
}
function announce(n, msg){
var plain = UT.plain(msg), nar = $(n, 'Nar'), live = $(n, 'Live');
if (nar && SH.a11y.nr) nar.textContent = plain;
if (live) { live.textContent = ''; setTimeout(function(){ live.textContent = plain; }, 60); }
}

/* ---- stage shell ---- */
function shellHTML(n){
var S = T.stages[n], pills = '';
T.stages.forEach(function(X, k){
var done = stageDone(k);
pills += '<li class="utpill' + (k === n ? ' utpillactive' : (done ? ' utpilldone' : '')) + '"' + (k === n ? ' aria-current="step"' : '') + '>'
+ (k+1) + '. ' + X.name + (done && k !== n ? '<span class="utsr"> (completed)</span>' : '') + '</li>';
});
return '<div class="utroot" id="' + id(n,'Root') + '" role="region" aria-label="' + UT.esc(T.title + ', stage ' + (n+1) + ': ' + S.name) + '">'
+ toolbarHTML(n)
+ (DBG ? dbgBar(n) : '')
+ '<h3 class="uttitle">' + T.title + ' \u2014 Stage ' + (n+1) + ': ' + S.name + '</h3>'
+ '<p class="utsubtitle">' + S.subtitle + '</p>'
+ '<ol class="utstagebar" aria-label="Tutorial stages" id="' + id(n,'Pills') + '">' + pills + '</ol>'
+ '<div id="' + id(n,'Tabs') + '"></div>'
+ '<div class="utlayout"><div id="' + id(n,'Card') + '"></div>'
+ '<section class="utwork" id="' + id(n,'Work') + '" aria-label="Your work"></section></div>'
+ '<div class="utcomplete" id="' + id(n,'Comp') + '" role="status"></div>'
+ '<span class="utsr" id="' + id(n,'Live') + '" aria-live="polite" aria-atomic="true"></span>'
+ '</div>';
}
function tabsHTML(n){
var st = SH.st[n], S = T.stages[n], h = chalBar(n) + '<div class="uttabs" role="group" aria-label="Items in this stage">';
S.items.forEach(function(It, i){
var done = st.items[i].done, unlocked = DBG || (chalOn(n) ? i === lastI(n) : (done || i === 0 || st.items[i-1].done));
h += '<button type="button" class="uttab' + (i === st.cur ? ' uttabcur' : '') + (done ? ' uttabdone' : '') + '" data-item="' + i + '"'
+ (unlocked ? '' : ' disabled') + (i === st.cur ? ' aria-current="true"' : '') + '>'
+ '<span class="uttabn">' + (i+1) + '</span> ' + It.tab
+ (st.items[i].skipped ? ' <span aria-hidden="true">\u21B7</span><span class="utsr"> (skipped)</span>' : done ? ' <span aria-hidden="true">\u2713</span><span class="utsr"> (done)</span>' : (unlocked ? '' : '<span class="utsr"> (locked)</span>'))
+ '</button>';
});
return h + '</div>';
}
function cardHTML(n){
var S = T.stages[n], It = S.items[SH.st[n].cur], rule = It.rule || S.rule;
return '<figure class="utcard"><figcaption class="utcardt">' + (SH.st[n].cur + 1) + '. ' + It.title + '</figcaption>'
+ '<div class="utgiven" role="group" aria-label="Given">' + It.given + '</div>'
+ (It.fig ? '<div class="utfig" id="' + id(n,'Fig') + '">' + It.fig(thisq) + '</div>' : '')
+ (rule ? '<div class="utrule" role="group" aria-label="Rule"><div class="utruleh">' + (It.ruleTitle || S.ruleTitle || 'Rule') + '</div>' + rule + '</div>' : '')
+ '</figure>';
}
function fieldHTML(n, i, k, f, d, done){
var fid = id(n, 'F' + i + '_' + k), mk = d.mark[k], v = d.inp[k] === undefined ? '' : d.inp[k], ctl;
var cls = mk === 'ok' ? ' utinok' : mk === 'bad' ? ' utinbad' : '';
if (f.type === 'choice') {
ctl = '<select id="' + fid + '" data-k="' + k + '" class="' + cls + '"' + (done ? ' disabled' : '') + '><option value="">\u2014 choose \u2014</option>';
f.opts.forEach(function(o){ ctl += '<option value="' + UT.esc(o[0]) + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; });
ctl += '</select>';
} else {
ctl = '<input type="text" id="' + fid + '" data-k="' + k + '" class="' + cls + '" value="' + UT.esc(v) + '" autocomplete="off" autocapitalize="off" spellcheck="false"'
+ (done ? ' disabled' : '') + '>' + (f.unit ? ' <span class="utunit">' + f.unit + '</span>' : '');
}
return '<div class="utfield' + (mk === 'ok' ? ' utfok' : mk === 'bad' ? ' utfbad' : '') + '">'
+ '<label class="utflabel" for="' + fid + '"><span class="utstep">' + (k+1) + '.</span>' + f.prompt + '</label>'
+ '<div class="utfin">' + ctl
+ '<span class="utmark ' + (mk === 'ok' ? 'utmarkok' : 'utmarkbad') + '" aria-hidden="true">' + (mk === 'ok' ? '\u2713' : mk === 'bad' ? '\u2717' : '') + '</span>'
+ (mk ? '<span class="utsr">' + (mk === 'ok' ? 'correct' : 'needs another look') + '</span>' : '')
+ '</div></div>';
}
function render(n){
var st = SH.st[n], S = T.stages[n];
if (chalOn(n)) st.cur = lastI(n);
var i = st.cur, It = S.items[i], d = st.items[i], lock = d.done || !!d.chalLock, ch = chalOn(n);
$(n,'Tabs').innerHTML = tabsHTML(n);
$(n,'Card').innerHTML = cardHTML(n);
stopTimers(n);
if (It.figInit && $(n,'Fig')) {
if (!d.fig) d.fig = {};
It.figInit($(n,'Fig'), { thisq:thisq, st:d.fig, done:d.done, say:function(m){ announce(n, m); },
every:function(ms, fn){ timers[n] = timers[n] || []; timers[n].push(setInterval(fn, ms)); },
calm:!!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) });
}
var fl = '';
It.fields.forEach(function(f, k){ fl += fieldHTML(n, i, k, f, d, lock); });
$(n,'Work').innerHTML = '<h4 class="utworkh" id="' + id(n,'WorkH') + '" tabindex="-1">' + (It.task || 'Work it out, step by step') + '</h4>'
+ '<p class="utinstr">' + (It.instr || S.instr) + '</p>'
+ (ch ? '<p class="utinstr"><b>Stage challenge: one try, no hints.</b></p>' : '')
+ '<div class="utfields">' + fl + '</div>'
+ '<div class="utbtnrow">'
+ '<button type="button" class="utbtn utbtnmain" id="' + id(n,'Check') + '"' + (lock ? ' disabled' : '') + '>' + (ch ? 'Submit my challenge' : 'Check my work') + '</button>'
+ '<button type="button" class="utbtn" id="' + id(n,'Hint') + '"' + (lock || ch ? ' disabled' : '') + '>Hint</button>'
+ '<button type="button" class="utbtn" id="' + id(n,'Clear') + '"' + (lock ? ' disabled' : '') + '>Clear</button>'
+ (DBG && !lock ? '<button type="button" class="utbtn" id="' + id(n,'DbgFill') + '" style="border-style:dashed">Fill answers (debug)</button>' : '')
+ '</div><div class="utfb" id="' + id(n,'Fb') + '"></div>';
bind(n);
 if (d.skipped) { setFb(n, '<span class="utfbhead">Skipped: you passed the stage challenge.</span>' + (It.wrap ? '<div class="utwrapnote"><p><b>Worked answer</b></p>' + It.wrap + '</div>' : '') + nextBtn(n, i), 'info'); bindNext(n, i); }
 else if (d.restored) { setFb(n, '<span class="utfbhead">Completed in an earlier session.</span>' + (It.wrap ? '<div class="utwrapnote"><p><b>Worked answer</b></p>' + It.wrap + '</div>' : '') + nextBtn(n, i), 'info'); bindNext(n, i); }
 else if (d.done) showSuccess(n, false);
 else if (d.chalLock) chalFailFb(n);
else if (d.msg) setFb(n, d.msg.html, d.msg.tone);
else setFb(n, 'Fill in every box, then select <b>Check my work</b>. Keep a few extra digits in the steps that say \u201Cunrounded\u201D.', '');
if (stageDone(n)) stageBanner(n, false);
}
function setFb(n, html, tone){
var fb = $(n,'Fb'); if (!fb) return;
fb.className = 'utfb' + (tone ? ' utfb' + tone : '');
fb.innerHTML = html;
}
function bind(n){
var W = $(n,'Work'), st = SH.st[n];
var ins = W.querySelectorAll('input[type=text], select');
for (var j=0; j<ins.length; j++){
ins[j].addEventListener(ins[j].tagName === 'SELECT' ? 'change' : 'input', function(){
var d = st.items[st.cur], k = +this.getAttribute('data-k');
d.inp[k] = this.value; delete d.mark[k];
this.classList.remove('utinok', 'utinbad');
var fld = this.closest ? this.closest('.utfield') : null; if (fld) fld.classList.remove('utfok', 'utfbad');
var mk = fld ? fld.querySelector('.utmark') : null; if (mk) mk.textContent = '';
});
if (ins[j].tagName === 'INPUT') ins[j].addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); check(n); } });
}
$(n,'Check').addEventListener('click', function(){ check(n); });
var cg = $(n,'ChalGo'), cn = $(n,'ChalNo');
if (cg) cg.addEventListener('click', function(){
st.chal = 'active'; st.cur = lastI(n); var d = st.items[st.cur]; d.inp = {}; d.mark = {}; d.msg = null;
render(n); var h = $(n,'WorkH'); if (h) { try { h.focus({ preventScroll:true }); } catch(e){ h.focus(); } }
announce(n, 'Challenge started: item ' + (st.cur+1) + ', ' + T.stages[n].items[st.cur].title + '. One try, no hints.');
});
if (cn) cn.addEventListener('click', function(){
var d = st.items[lastI(n)]; d.inp = {}; d.mark = {}; d.msg = null;
delete st.chal; st.cur = 0; render(n); announce(n, 'Challenge cancelled. Item 1: ' + T.stages[n].items[0].title + '.');
});
$(n,'Hint').addEventListener('click', function(){ hint(n); });
var df = $(n,'DbgFill'); if (df) df.addEventListener('click', function(){ dbgFill(n); });
$(n,'Clear').addEventListener('click', function(){
var d = st.items[st.cur]; d.inp = {}; d.mark = {}; d.msg = null; render(n); announce(n, 'Boxes cleared.');
});
}
function dbgBar(n){
var o = '';
T.stages.forEach(function(S, k){ S.items.forEach(function(It, i){ o += '<option value="' + k + ':' + i + '"' + (k === n && i === SH.st[n].cur ? ' selected' : '') + '>Stage ' + (k+1) + ', item ' + (i+1) + ': ' + UT.esc(It.tab) + '</option>'; }); });
return '<div class="utchal" style="border-color:#e66"><p><b>DEBUG MODE</b> (utDebug): all stages open, all items unlocked; completion is not reported.</p>'
+ '<label>Jump to <select id="' + id(n,'DbgGo') + '">' + o + '</select></label></div>';
}
function dbgFill(n){
var st = SH.st[n], It = T.stages[n].items[st.cur], d = st.items[st.cur];
It.fields.forEach(function(f, k){ d.inp[k] = f.type === 'num' ? String(Number(f.ans).toPrecision(4)) : String(f.ans); });
d.mark = {}; d.msg = null; render(n); announce(n, 'Debug: answers filled.');
}
function check(n){
var st = SH.st[n], i = st.cur, It = T.stages[n].items[i], d = st.items[i], issues = [], blanks = 0, firstBad = -1;
if (chalOn(n)) return checkChal(n);
d.tries++;
It.fields.forEach(function(f, k){
var r = UT.check(f, d.inp[k]);
if (r.ok) { d.mark[k] = 'ok'; return; }
if (r.empty) { blanks++; delete d.mark[k]; if (firstBad < 0) firstBad = k; return; }
d.mark[k] = 'bad'; d.wrong[k] = (d.wrong[k] || 0) + 1; if (firstBad < 0) firstBad = k;
issues.push('<b>Step ' + (k+1) + ':</b> ' + r.msg + (d.wrong[k] >= 2 && f.help ? ' <i>' + f.help + '</i>' : ''));
});
if (blanks) issues.unshift(blanks + (blanks === 1 ? ' box is' : ' boxes are') + ' still empty.');
if (!issues.length) {
d.done = true; d.msg = null; report(); render(n); showSuccess(n, true); return;
}
var html = '<span class="utfbhead">Not yet \u2014 ' + issues.length + (issues.length === 1 ? ' thing' : ' things') + ' to fix:</span><ul><li>' + issues.join('</li><li>') + '</li></ul>';
d.msg = { html:html, tone:'bad' };
render(n);
announce(n, 'Not yet. ' + issues[0]);
var el = firstBad >= 0 ? $(n, 'F' + i + '_' + firstBad) : null; if (el) { try { el.focus({ preventScroll:true }); } catch(e){ el.focus(); } }
}
function checkChal(n){
var st = SH.st[n], i = st.cur, It = T.stages[n].items[i], d = st.items[i], res = [], pre = [];
It.fields.forEach(function(f, k){
var r = UT.check(f, d.inp[k]); res.push(r);
if (r.empty) pre.push('Step ' + (k+1) + ' is empty.');
else if (r.fmt) pre.push('<b>Step ' + (k+1) + ':</b> ' + r.msg);
});
if (pre.length) {   /* not graded: the try is not used up */
d.msg = { html:'<span class="utfbhead">Not submitted yet: your try is not used up.</span><ul><li>' + pre.join('</li><li>') + '</li></ul>', tone:'info' };
render(n); announce(n, 'Not submitted yet. ' + UT.plain(pre[0])); return;
}
d.tries++;
var issues = [];
res.forEach(function(r, k){
if (r.ok) d.mark[k] = 'ok';
else { d.mark[k] = 'bad'; issues.push('<b>Step ' + (k+1) + ':</b> ' + r.msg); }
});
if (!issues.length) {
st.chal = 'passed';
st.items.forEach(function(x, j){ if (j !== i) { x.done = true; x.skipped = true; } });
d.done = true; d.msg = null; report(); render(n); showSuccess(n, true); return;
}
st.chal = 'failed'; d.chalLock = true; d.chalIssues = issues;
render(n);
announce(n, 'Challenge not passed. ' + UT.plain(issues[0]) + ' Select Start at item 1.');
}
function chalFailFb(n){
var st = SH.st[n], d = st.items[st.cur], issues = d.chalIssues || [];
setFb(n, '<span class="utfbhead">Challenge not passed: ' + issues.length + (issues.length === 1 ? ' box' : ' boxes') + ' to fix.</span><ul><li>' + issues.join('</li><li>') + '</li></ul>'
+ '<p>No problem: work through the stage from item 1. You will meet this item again at the end.</p>'
+ '<div class="utbtnrow" style="margin-top:8px"><button type="button" class="utbtn utbtnnext" id="' + id(n,'Restart') + '">Start at item 1: ' + T.stages[n].items[0].tab + '</button></div>', 'bad');
$(n,'Restart').addEventListener('click', function(){
d.inp = {}; d.mark = {}; d.msg = null; delete d.chalLock; delete d.chalIssues; d.wrong = {};
goTo(n, 0);
});
}
function nextBtn(n, i){
if (i >= T.stages[n].items.length - 1) return '';
return '<div class="utbtnrow" style="margin-top:8px"><button type="button" class="utbtn utbtnnext" id="' + id(n,'Next') + '">Go to item ' + (i+2) + ': ' + T.stages[n].items[i+1].tab + '</button></div>';
}
function bindNext(n, i){ var nb = $(n,'Next'); if (nb) nb.addEventListener('click', function(){ goTo(n, i + 1); }); }
function hint(n){
var st = SH.st[n], It = T.stages[n].items[st.cur], d = st.items[st.cur], H = It.hint;
var list = Array.isArray(H) ? H : [H || 'Use the rule card on the left.'];
var msg = list[Math.min(d.hints, list.length - 1)];
d.hints++;
setFb(n, '<span class="utfbhead">Hint' + (list.length > 1 ? ' ' + Math.min(d.hints, list.length) + ' of ' + list.length : '') + ':</span> ' + msg, 'info');
announce(n, 'Hint. ' + msg);
}
function showSuccess(n, say){
var st = SH.st[n], i = st.cur, It = T.stages[n].items[i], next = '';
if (i < T.stages[n].items.length - 1)
next = '<div class="utbtnrow" style="margin-top:8px"><button type="button" class="utbtn utbtnnext" id="' + id(n,'Next') + '">Go to item ' + (i+2) + ': ' + T.stages[n].items[i+1].tab + '</button></div>';
setFb(n, '<span class="utfbhead">Correct.</span>' + (It.wrap ? '<div class="utwrapnote">' + It.wrap + '</div>' : '') + next, 'good');
var nb = $(n,'Next'); if (nb) nb.addEventListener('click', function(){ goTo(n, i + 1); });
if (say) {
announce(n, 'Correct. ' + (It.wrap || ''));
if (stageDone(n)) { stageBanner(n, true); }
else if (nb) nb.focus();
}
}
function stageBanner(n, focus){
var comp = $(n,'Comp'); if (!comp) return;
var S = T.stages[n];
if (n < NS - 1) {
comp.innerHTML = '<h4>Stage ' + (n+1) + ' complete</h4><p>' + (S.doneMsg || 'Well done.') + '</p>'
+ '<div class="utbtnrow" style="margin-top:8px"><button type="button" class="utbtn utbtnnext" id="' + id(n,'Cont') + '">Continue to Stage ' + (n+2) + ': ' + T.stages[n+1].name + '</button></div>';
comp.classList.add('utshow');
var b = $(n,'Cont');
b.addEventListener('click', function(){ openStage(n + 1, true); });
if (focus) b.focus();
} else finalSummary(focus);
}
 function finalSummary(fresh){
  var n = NS - 1, comp = $(n,'Comp'); if (!comp) return;
  var allDone = true; for (var k=0; k<NS; k++) if (!stageDone(k)) allDone = false;
  if (!allDone) return;
  if (!SH.finishedAt) SH.finishedAt = new Date();
  var rows = '';
  T.stages.forEach(function(S, k){
   var ch = 0, hi = 0; SH.st[k].items.forEach(function(d){ ch += d.tries; hi += d.hints; });
   var c = SH.st[k].chal, route = c === 'passed' ? 'Challenge passed' : c === 'failed' ? 'Worked through (challenge missed)' : 'Worked through';
   var early = SH.st[k].items.every(function(d){ return d.restored; });
   rows += '<tr><td>' + (k+1) + '. ' + S.name + (early ? ' (earlier session)' : '') + '</td><td>' + S.items.length + '</td><td>' + ch + '</td><td>' + hi + '</td>'
    + (T.challenge ? '<td>' + (early ? 'Recorded earlier' : route) + '</td>' : '') + '</tr>';
  });
  var linked = !!getBox();
  comp.innerHTML = '<h4>' + T.title + ' complete</h4><p>All ' + NS + ' stages are complete. '
   + (linked ? 'Your completion has been recorded. Select <b>Submit</b> to receive credit.' : 'Take a snapshot of this panel and paste it in the answer box below.') + '</p>'
   + '<table class="utsummary"><caption class="utsr">Checks and hints used per stage</caption><thead><tr><th scope="col">Stage</th><th scope="col">Items</th><th scope="col">Checks used</th><th scope="col">Hints used</th>'
   + (T.challenge ? '<th scope="col">Route</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table>'
   + '<p style="margin-top:6px">' + (SH.restored === NS ? 'Completion was recorded in an earlier session.' : 'Completed ' + SH.finishedAt.toLocaleString() + '.') + '</p>';
  comp.classList.add('utshow');
  report();
  if (fresh) {
   comp.setAttribute('tabindex', '-1'); try { comp.focus({ preventScroll:false }); } catch(e){}
   announce(n, linked ? 'Tutorial complete. Your completion has been recorded. Select Submit to receive credit.' : 'Tutorial complete. Take a snapshot of the summary and paste it in the answer box.');
  }
 }
function goTo(n, i){
SH.st[n].cur = i; render(n);
var h = $(n,'WorkH'); if (h) { try { h.focus({ preventScroll:true }); } catch(e){ h.focus(); } }
var It = T.stages[n].items[i];
announce(n, 'Item ' + (i+1) + ': ' + It.title + '. ' + It.given);
}
function openStage(n, scroll){
SH.st[n].open = true;
var host = $(n,'Host'); if (!host) return;
host.style.display = 'block';
host.innerHTML = shellHTML(n);
wire(n); applyA11y(); render(n);
report();
if (scroll) {
var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
host.scrollIntoView({ behavior:calm ? 'auto' : 'smooth', block:'start' });
var h = $(n,'WorkH'); if (h) { try { h.focus({ preventScroll:true }); } catch(e){ h.focus(); } }
announce(n, 'Stage ' + (n+1) + ' ready: ' + T.stages[n].name + '. Item 1: ' + T.stages[n].items[0].title + '.');
}
}
function wire(n){
var root = $(n,'Root');
var btns = root.querySelectorAll('.uta11ybtn');
for (var i=0; i<btns.length; i++) btns[i].addEventListener('click', function(){
var a = SH.a11y, k = this.getAttribute('data-a11y');
if (k === 'fs') a.fs = (a.fs + 1) % 3; else a[k] = !a[k];
if (k === 'hc' && a.hc) a.lm = false;
if (k === 'lm' && a.lm) a.hc = false;
applyA11y();
});
var dg = $(n,'DbgGo'); if (dg) dg.addEventListener('change', function(){
var p = this.value.split(':'), k = +p[0], i = +p[1]; this.value = n + ':' + SH.st[n].cur;
if (!$(k,'Root')) openStage(k, false);
SH.st[k].cur = i; render(k); var r = $(k,'Root'); if (r) r.scrollIntoView({ block:'start' });
var g = $(k,'DbgGo'); if (g) g.value = k + ':' + i;
});
$(n,'Tabs').addEventListener('click', function(e){
var b = e.target.closest ? e.target.closest('.uttab') : null;
if (!b || b.disabled) return;
goTo(n, parseInt(b.getAttribute('data-item'), 10));
});
}
/* ---- mount ---- */
 function build(){
 var host = document.getElementById('utRoot' + thisq);
 if (!host) return false;
 if (partNow() !== null && !getBox() && tries < 20) return false; /* hidden box not on the page yet */
 restoreFromBox();
 var h = '';
 for (var n=0; n<NS; n++) h += '<div id="' + id(n,'Host') + '" style="display:none"></div>';
host.innerHTML = h;
for (n=0; n<NS; n++) if (SH.st[n].open) openStage(n, false);
setTimeout(function(){ announce(0, T.title + '. Stage 1: ' + T.stages[0].name + '. Item 1: ' + T.stages[0].items[0].title + '.'); }, 300);
return true;
}
var tries = 0;
(function go(){ if (build()) return; if (tries++ < 50) setTimeout(go, 100); })();
};
window.UTCore = UT;
})();
