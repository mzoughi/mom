/* =====================================================================
PULLEY TUTORIAL — STAGE 1: IDENTIFY THE FORCES ON EACH OBJECT
   Students add rows (force type + agent) for block 1, block 2 and the pulley.
   ===================================================================== */
(function(){
'use strict';
var TB = window.TPCore; if (!TB) return;
var thisq = window.tpThisq, N = 1, MAXR = 7;
var id = TB.ids(thisq, N);
var stKey = 'tpSt1_' + thisq;
if (!window[stKey]) window[stKey] = { cur:0, rows:{}, bad:{}, msg:{} };
var S = window[stKey];
var sh = TB.shared(thisq);

var GRAV_OTHER = 'Gravity on a block is always exerted by Earth. The other block\u2019s weight acts on the other block; where two blocks touch, they push on each other with contact forces (normal force and friction).';
var PULLEY = 'The pulley only guides the string. The string is what pulls on the block.';

function rows(i, b){
    if (!S.rows[i]) S.rows[i] = { 1:[], 2:[], 3:[] };
  return S.rows[i][b];
}

/* ---------- rendering ---------- */
  function bodyCard(i, b, done, lock){
    var R = rows(i, b), bad = (S.bad[i] && S.bad[i][b]) || {};
  var h = '<div class="tbbody" role="group" aria-labelledby="' + id('BH' + b) + '">'
      + '<div class="tbbodyh" id="' + id('BH' + b) + '"><span class="tbbodytag">' + TB.btag(b) + '</span> Forces on ' + TB.bname(b) + '</div>'
    + '<div class="tbrows">';
if (!R.length) h += '<p class="tbempty">No forces yet. Select \u201CAdd a force on ' + TB.bname(b) + '\u201D.</p>';
  R.forEach(function(r, k){
var lab = 'force ' + (k+1) + ' on ' + TB.bname(b);
    var to = '<option value="">\u2014 type of force \u2014</option>';
    TB.TYPE_ORDER.forEach(function(t){ to += '<option value="' + t + '"' + (r.type === t ? ' selected' : '') + '>' + TB.TYPES[t].name + '</option>'; });
    var ao = '<option value="">\u2014 exerted by \u2014</option>';
    TB.AGENTS.forEach(function(a){ ao += '<option value="' + a.id + '"' + (r.agent === a.id ? ' selected' : '') + '>' + a.t + '</option>'; });
      var dis = done || lock ? ' disabled' : '';
    h += '<div class="tbrow' + (bad[k] ? ' tbrowbad' : '') + '">'
      + '<select data-b="' + b + '" data-k="' + k + '" data-f="type" aria-label="Type of ' + lab + '"' + dis + '>' + to + '</select>'
      + '<select data-b="' + b + '" data-k="' + k + '" data-f="agent" aria-label="Who exerts ' + lab + '"' + dis + '>' + ao + '</select>'
      + (bad[k] ? '<span class="ntmark ntmarkbad" aria-hidden="true">\u2717</span><span class="ntsr">needs another look</span>' : '')
        + (done ? '<span class="ntmark ntmarkok" aria-hidden="true">\u2713</span>' : '<button type="button" class="ntbtn" data-rm="' + b + ':' + k + '" aria-label="Remove ' + lab + '"' + dis + '>\u2715</button>')
      + '</div>';
  });
  h += '</div>';
    if (!done) h += '<div class="ntbtnrow"><button type="button" class="ntbtn" data-add="' + b + '"' + (lock ? ' disabled' : '') + '>Add a force on ' + TB.bname(b) + '</button></div>';
  return h + '</div>';
}
function render(){
    if (TB.chalOn(thisq, N)) S.cur = TB.LAST();
    var i = S.cur, done = sh.sits[i].done[0], lock = TB.chalLocked(thisq, N, i), ch = TB.chalOn(thisq, N), dis = done || lock;
  TB.renderTabsScene(thisq, N, i);
  var W = document.getElementById(id('Work'));
    W.innerHTML = '<h4 class="ntworkh" id="' + id('WorkH') + '" tabindex="-1">Which forces act on each object?</h4>'
      + '<p class="ntinstr">Treat each object separately: block 1, block 2 and the pulley, which now has mass. For every force <b>on</b> that object, choose its type and the object that exerts it. Ask: what touches it, and what pulls on it without touching?</p>'
      + (ch ? '<p class="ntinstr"><b>Stage challenge: one try, no hints.</b></p>' : '')
      + bodyCard(i, 1, done, lock) + bodyCard(i, 2, done, lock) + bodyCard(i, 3, done, lock)
      + '<div class="ntbtnrow">'
      + '<button type="button" class="ntbtn ntbtnmain" id="' + id('Check') + '"' + (dis ? ' disabled' : '') + '>' + (ch ? 'Submit my challenge' : 'Check my forces') + '</button>'
      + '<button type="button" class="ntbtn" id="' + id('Hint') + '"' + (dis || ch ? ' disabled' : '') + '>Hint</button>'
      + '<button type="button" class="ntbtn" id="' + id('Reset') + '"' + (dis ? ' disabled' : '') + '>Clear</button></div>'
    + '<div class="ntfb" id="' + id('Fb') + '"></div>';
  bind();
    if (done) showSuccess(false);
    else if (lock) setFb(TB.chalFailHTML(thisq, N), 'bad');
    else if (S.msg[i]) setFb(S.msg[i].html, S.msg[i].tone);
    else setFb('List the forces on all three objects, then select <b>Check my forces</b>.', '');
  if (TB.allDone(thisq, N)) completeBanner();
}
function setFb(html, tone){ TB.setFb(document.getElementById(id('Fb')), html, tone); }
function bind(){
  var W = document.getElementById(id('Work'));
  if (!W.getAttribute('data-bound')) { W.setAttribute('data-bound', '1'); delegate(W); }
  document.getElementById(id('Check')).addEventListener('click', check);
  document.getElementById(id('Hint')).addEventListener('click', hint);
  document.getElementById(id('Reset')).addEventListener('click', function(){
      S.rows[S.cur] = { 1:[], 2:[], 3:[] }; S.bad[S.cur] = null; S.msg[S.cur] = null; render(); TB.announce(thisq, N, 'All rows cleared.');
  });
}
function delegate(W){
  W.addEventListener('change', function(e){
    var t = e.target; if (!t.getAttribute('data-f')) return;
    var r = rows(S.cur, parseInt(t.getAttribute('data-b'), 10))[parseInt(t.getAttribute('data-k'), 10)];
    r[t.getAttribute('data-f')] = t.value;
  });
  W.addEventListener('click', function(e){
    var t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
    var add = t.getAttribute('data-add'), rm = t.getAttribute('data-rm');
    if (add) {
      var b = parseInt(add, 10), R = rows(S.cur, b);
        if (R.length >= MAXR) { TB.announce(thisq, N, TB.Bname(b) + ' already has ' + MAXR + ' rows.'); return; }
      R.push({ type:'', agent:'' }); render();
      var sels = W.querySelectorAll('select[data-b="' + b + '"][data-f="type"]'); if (sels.length) sels[sels.length-1].focus();
        TB.announce(thisq, N, 'New force row on ' + TB.bname(b) + '. Choose its type and who exerts it.');
    } else if (rm) {
      var p = rm.split(':'); rows(S.cur, parseInt(p[0], 10)).splice(parseInt(p[1], 10), 1);
      if (S.bad[S.cur]) S.bad[S.cur] = null;
render(); TB.announce(thisq, N, 'Force removed from ' + TB.bname(parseInt(p[0], 10)) + '.');
    }
  });
}
function hint(){
      if (TB.chalOn(thisq, N)) return;
      var i = S.cur, n1 = TB.bodyForces(i, 1).length, n2 = TB.bodyForces(i, 2).length, n3 = TB.bodyForces(i, 3).length;
      var m = 'Start with the long-range force on each object (Earth). Then trace its outline and list everything touching it: a string, a surface, an axle. Each contact can push, pull, or rub. The string touches the pulley on <b>two</b> sides. Block 1 has <b>' + n1 + '</b> forces, block 2 has <b>' + n2 + '</b> and the pulley has <b>' + n3 + '</b>.';
    setFb(m, 'info'); TB.announce(thisq, N, m);
}

/* ---------- checking ---------- */
function checkBody(i, b, issues, bad){
    var Sit = TB.SITS[i], R = rows(i, b), req = TB.bodyForces(i, b), used = {}, tag = '<b>' + TB.Bname(b) + ':</b> ';
  R.forEach(function(r, k){
    if (!r.type || !r.agent) { issues.push(tag + 'row ' + (k+1) + ' needs both a type and an agent.'); bad[k] = 1; return; }
    var T = TB.TYPES[r.type], nm = T.name.toLowerCase();
    if (!T.real) { issues.push(tag + T.why); bad[k] = 1; return; }
      if (r.agent === 'b' + b || (b === 3 && r.agent === 'pulley')) { issues.push(tag + 'an object cannot exert a force on itself. Which other object exerts this ' + nm + '?'); bad[k] = 1; return; }
    for (var j=0;j<req.length;j++){
      var f = req[j];
      if (!used[f.slot] && f.types.indexOf(r.type) >= 0 && f.agents.indexOf(r.agent) >= 0) { used[f.slot] = 1; return; }
    }
    var special = Sit.agentMsg[b + ':' + r.type + ':' + r.agent];
    if (special) { issues.push(tag + special); bad[k] = 1; return; }
    var sameType = req.filter(function(f){ return f.types.indexOf(r.type) >= 0; });
    var sameBoth = sameType.filter(function(f){ return f.agents.indexOf(r.agent) >= 0; });
      if (sameBoth.length) { issues.push(tag + 'you listed the ' + nm + ' by ' + TB.agentText(r.agent).toLowerCase() + ' too many times. ' + (b === 3 && r.type === 'ten' ? 'The string pulls on the pulley on its two sides only.' : 'Each interaction gives one force on this object.')); bad[k] = 1; return; }
    if (sameType.length) {
      var m = r.type === 'grav' ? GRAV_OTHER : (r.type === 'ten' && r.agent === 'pulley') ? PULLEY
              : 'there is a ' + nm + ' on ' + TB.bname(b) + ', but check who exerts it. Which object is actually in contact and doing this?';
      issues.push(tag + m); bad[k] = 1; return;
    }
    issues.push(tag + (Sit.absent[b + ':' + r.type] || 'no ' + nm + ' acts on ' + TB.bname(b) + '. Ask: which object would be exerting it?'));
    bad[k] = 1;
  });
  var miss = req.filter(function(f){ return !used[f.slot]; });
    if (miss.length >= 3) issues.push(tag + '<b>' + miss.length + ' forces are still missing.</b> Go around ' + TB.bname(b) + '\u2019s outline: what touches it (strings, surfaces, an axle)? Then add Earth\u2019s pull. Hint gives the total count.');
  else miss.forEach(function(f){ issues.push(tag + '<b>a force is missing.</b> ' + f.miss); });
}
function check(){
    var i = S.cur, issues = [], bad = { 1:{}, 2:{}, 3:{} }, ch = TB.chalOn(thisq, N);
    if (ch) {
      var inc = [];
      TB.BODIES.forEach(function(b){
        var R = rows(i, b);
        if (!R.length) inc.push(TB.Bname(b) + ' has no forces yet.');
        R.forEach(function(r, k){ if (!r.type || !r.agent) inc.push(TB.Bname(b) + ', row ' + (k+1) + ' needs both a type and an agent.'); });
      });
      if (inc.length) { setFb(TB.chalNotYet(inc), 'info'); TB.announce(thisq, N, 'Not submitted yet. ' + inc[0]); return; }
    }
    sh.sits[i].tries[0]++;
    checkBody(i, 1, issues, bad[1]);
    checkBody(i, 2, issues, bad[2]);
    checkBody(i, 3, issues, bad[3]);
    S.bad[i] = bad;
    if (!issues.length) {
      if (ch) TB.chalPass(thisq, N); else sh.sits[i].done[0] = true;
      S.msg[i] = null; TB.report(thisq);
      render(); showSuccess(true); return;
    }
    var html = '<span class="ntfbhead">Not yet \u2014 ' + issues.length + (issues.length === 1 ? ' thing' : ' things') + ' to fix:</span><ul><li>' + issues.join('</li><li>') + '</li></ul>';
    if (ch) { TB.chalFail(thisq, N, '<ul><li>' + issues.join('</li><li>') + '</li></ul>'); render(); TB.announce(thisq, N, 'Challenge not passed. ' + issues[0]); return; }
  S.msg[i] = { html:html, tone:'bad' };
  render();
  TB.announce(thisq, N, 'Not yet. ' + issues[0]);
}
function showSuccess(say){
  var i = S.cur, Sit = TB.SITS[i];
  function list(b){
    return TB.bodyForces(i, b).map(function(f){ return TB.symH(f.slot, true) + ' (' + TB.LBL[f.slot].name + ')'; }).join(', ');
  }
    setFb(TB.okHead(thisq, N, i, 'Correct.') + Sit.wrap1
      + '<div class="ntwrapnote">From here on, the forces carry these labels.<br><b>Block 1:</b> ' + list(1) + '.<br><b>Block 2:</b> ' + list(2) + '.<br><b>Pulley:</b> ' + list(3) + '.</div>'
    + TB.nextButtonHTML(thisq, N, i), 'good');
  var nb = document.getElementById(id('Next')); if (nb) nb.addEventListener('click', function(){ goTo(i + 1); });
  if (say) {
    TB.announce(thisq, N, 'Correct. ' + Sit.wrap1);
    if (TB.allDone(thisq, N)) { completeBanner(); var c = document.getElementById(id('Cont')); if (c) c.focus(); }
  }
}
function completeBanner(){
    TB.showStageComplete(thisq, N, 'You identified the forces on both blocks and on the pulley in all four situations. Next, write Newton\u2019s second law for each object as a vector equation, and link them.');
}
function goTo(i){
  S.cur = i; render(); TB.focusHeading(thisq, N);
  TB.announce(thisq, N, 'Situation ' + (i+1) + ': ' + TB.SITS[i].title + '.');
}

TB.mount(thisq, N, 'tpRoot' + thisq, {
    label:'Pulley tutorial, stage 1: identify the forces',
    subtitle:'Four two-block systems in which the pulley has mass, from simplest to most complex. For each block, and for the pulley, list every force acting on it and the object that exerts it.',
    render:render, onTab:goTo,
    resetSit:function(k){ S.rows[k] = { 1:[], 2:[], 3:[] }; S.bad[k] = null; S.msg[k] = null; }
});
setTimeout(function(){ TB.announce(thisq, N, 'Stage 1 ready. Situation ' + (S.cur+1) + ': ' + TB.SITS[S.cur].title + '. Add the forces on each block.'); }, 300);
})();
