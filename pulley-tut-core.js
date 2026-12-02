/* =====================================================================
   TWO BLOCKS AND A PULLEY WITH MASS — SHARED CORE  (pulley-tut-core.js)
   Loaded once per page, before the four stage files. Uses twobody-tut.css.
   Namespace: window.TPCore, events tpStageComplete / tpA11yChange,
   element ids tp<stage><name>_<thisq>. CSS classes reuse the .nt* look.
   Three objects per situation: block 1, block 2 and the pulley (body 3),
   a uniform disk of mass M and radius R. Each stage offers a one-try
   challenge on its last situation (see CHALLENGE below).
   ===================================================================== */
(function(){
'use strict';
if (window.TPCore) return;
var TB = {};
(function(){
  if (document.getElementById('tpStyle')) return;
  var st = document.createElement('style'); st.id = 'tpStyle';
  st.textContent =
    '.ntroot .tpchal{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;border:1px dashed var(--nt-accent);border-radius:4px;background:var(--nt-inset);padding:8px 10px;margin-bottom:10px;font-size:.92em}' +
    '.ntroot .tpchal p{flex:1 1 280px}.ntroot .tpchal.tpon{border-style:solid}.ntroot .tpchal.tpok{border-style:solid;border-color:var(--nt-good)}' +
    '.ntroot .tppul{fill:var(--nt-scenefill);stroke:var(--nt-scene);stroke-width:2}' +
    '.ntroot .tpdisk{fill:none;stroke:var(--nt-muted);stroke-width:1.6;stroke-dasharray:6 4}' +
    '.ntroot .tpspin path{fill:none;stroke:var(--nt-accent);stroke-width:1.8}.ntroot .tpspin polygon{fill:var(--nt-accent)}' +
    '.ntroot .tpskip{color:var(--nt-info)}' +
    '.ntroot .tpextra{display:flex;flex-direction:column;gap:4px}.ntroot .tpextra select{max-width:100%}';
  document.head.appendChild(st);
})();

/* ---------------------------------------------------------------------
   FORCE TYPES (Stage 1) and LABELS (Stages 2-4)
   --------------------------------------------------------------------- */
TB.TYPES = {
  grav:   { name:'Gravitational force', real:true },
  norm:   { name:'Normal force',        real:true },
  fric:   { name:'Friction',            real:true },
  ten:    { name:'Tension',             real:true },
  sup:    { name:'Support force (from the axle)', real:true },
  app:    { name:'Applied force (push or pull)', real:true },
  net:    { name:'Net force',           real:false,
            why:'The net force is the vector sum of the real forces, not one more force on the object. Listing it would count every force twice.' },
  motion: { name:'Force of motion',     real:false,
            why:'A moving object does not carry a \u201Cforce of motion\u201D. Every force needs an agent that pushes or pulls on the object right now.' },
  rot:    { name:'Force of rotation',   real:false,
            why:'A spinning pulley does not carry a \u201Cforce of rotation\u201D. It turns because the string pulls harder on one side than on the other.' }
};
TB.TYPE_ORDER = ['grav','norm','fric','ten','sup','app','net','motion','rot'];
TB.AGENTS = [
  { id:'earth',   t:'Earth' },
  { id:'surface', t:'The floor, table or incline' },
  { id:'string',  t:'The string' },
  { id:'axle',    t:'The axle (pulley support)' },
  { id:'person',  t:'A person' },
  { id:'b1',      t:'Block 1' },
  { id:'b2',      t:'Block 2' },
  { id:'pulley',  t:'The pulley' }
];
TB.agentText = function(id){
  for (var i=0;i<TB.AGENTS.length;i++) if (TB.AGENTS[i].id===id) return TB.AGENTS[i].t;
  return '';
};

/* bodies: 1 = block 1, 2 = block 2, 3 = the pulley */
TB.BODIES = [1, 2, 3];
TB.bname = function(b){ return b === 3 ? 'the pulley' : 'block ' + b; };
TB.Bname = function(b){ return b === 3 ? 'The pulley' : 'Block ' + b; };
TB.btag  = function(b){ return b === 3 ? 'P' : String(b); };

/* sub: subscript; type: colour + type; mag: subscript used for the magnitude in Stage 4 */
TB.LBL = {
  g1:  { sub:'g1',   type:'grav', name:'gravity on block 1' },
  g2:  { sub:'g2',   type:'grav', name:'gravity on block 2' },
  gP:  { sub:'gP',   type:'grav', name:'gravity on the pulley' },
  N1:  { sub:'N1',   type:'norm', name:'normal force on block 1 by the surface' },
  N2:  { sub:'N2',   type:'norm', name:'normal force on block 2 by the surface' },
  S:   { sub:'S',    type:'norm', name:'support force on the pulley by the axle' },
  f1:  { sub:'f1',   type:'fric', name:'friction on block 1 by the surface' },
  T1:  { sub:'T1',   type:'ten',  name:'tension on block 1 (string on block 1)', mag:'T1' },
  T2:  { sub:'T2',   type:'ten',  name:'tension on block 2 (string on block 2)', mag:'T2' },
  T1P: { sub:'T1,P', type:'ten',  name:'tension on the pulley, block 1\u2019s side', mag:'T1' },
  T2P: { sub:'T2,P', type:'ten',  name:'tension on the pulley, block 2\u2019s side', mag:'T2' },
  net: { sub:'net',  type:'other',name:'net force', fake:true }
};
TB.LBL_ORDER = ['g1','g2','gP','N1','N2','S','f1','T1','T2','T1P','T2P','net'];
TB.RHS = {
  '0':    { t:'0', h:'0' },
  '+m1a': { t:'m\u2081a',        h:'<i>m</i><sub>1</sub><i>a</i>' },
  '-m1a': { t:'\u2212m\u2081a',  h:'\u2212<i>m</i><sub>1</sub><i>a</i>' },
  '+m2a': { t:'m\u2082a',        h:'<i>m</i><sub>2</sub><i>a</i>' },
  '-m2a': { t:'\u2212m\u2082a',  h:'\u2212<i>m</i><sub>2</sub><i>a</i>' },
  '+m1g': { t:'m\u2081g',        h:'<i>m</i><sub>1</sub><i>g</i>' },
  '+m2g': { t:'m\u2082g',        h:'<i>m</i><sub>2</sub><i>g</i>' },
  '+mta': { t:'(m\u2081 + m\u2082)a', h:'(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>)<i>a</i>' },
  '+Ia':  { t:'I\u03B1',         h:'<i>I\u03B1</i>' },
  '-Ia':  { t:'\u2212I\u03B1',   h:'\u2212<i>I\u03B1</i>' },
  '+Ma':  { t:'Ma',             h:'<i>Ma</i>' }
};

/* ---------------------------------------------------------------------
   SHARED PULLEY PIECES
   at: 'c' (acts at the centre / axle) or 'r' (acts at the rim);
   rim: where the string leaves the rim (degrees, page frame);
   range: accepted direction range for the axle force, which depends
          on the masses (it balances the other three forces).
   --------------------------------------------------------------------- */
function pulleyForces(d1, rim1, d2, rim2, sup){
  return [
    { slot:'gP',  body:3, types:['grav'], agents:['earth'], dir:270, at:'c', miss:'The pulley has mass, so Earth pulls on it too.', tip:'Gravity on the pulley acts at its centre and points straight down (270\u00B0).' },
    { slot:'S',   body:3, types:['sup','norm'], agents:['axle'], dir:sup.dir, range:sup.range, at:'c',
      miss:'Something holds the pulley up: the axle it turns on pushes on it.', tip:sup.tip },
    { slot:'T1P', body:3, types:['ten'], agents:['string'], dir:d1, at:'r', rim:rim1,
      miss:'The string wraps over the pulley and pulls on it on <b>both</b> sides. Add the pull on block 1\u2019s side.',
      tip:'The string on block 1\u2019s side pulls the rim toward block 1, along that part of the string (' + d1 + '\u00B0).' },
    { slot:'T2P', body:3, types:['ten'], agents:['string'], dir:d2, at:'r', rim:rim2,
      miss:'The string wraps over the pulley and pulls on it on <b>both</b> sides. Add the pull on block 2\u2019s side.',
      tip:'The string on block 2\u2019s side pulls the rim toward block 2, along that part of the string (' + d2 + '\u00B0).' }
  ];
}
var PULLEY_ABSENT = {
  '3:fric':'The pulley turns freely on its axle (no friction in the bearing), and the string does not slip.',
  '3:app':'No one pushes the pulley. The string makes it turn.',
  '3:norm':'Nothing presses on the pulley\u2019s surface except the string (a tension). The axle\u2019s push on it is the support force.'
};
var PULLEY_AGENT = {
  '3:ten:b1':'Block 1 never touches the pulley. The string pulls on the pulley.',
  '3:ten:b2':'Block 2 never touches the pulley. The string pulls on the pulley.',
  '3:grav:b1':'Block 1\u2019s weight acts on block 1. It reaches the pulley only through the string\u2019s tension.',
  '3:grav:b2':'Block 2\u2019s weight acts on block 2. It reaches the pulley only through the string\u2019s tension.',
  '3:sup:surface':'The pulley is held by its axle, not by the table or ramp surface.',
  '3:norm:surface':'The pulley is held by its axle, not by the table or ramp surface.',
  '1:ten:pulley':'The pulley only guides the string. The string is what pulls on block 1.',
  '2:ten:pulley':'The pulley only guides the string. The string is what pulls on block 2.'
};
function merge(a, b){ var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

/* the four connection questions, worded for each situation */
function pulleyLinks(sameA){
  return [
    { q:'How do the magnitudes of the two blocks\u2019 accelerations compare?', correct:'same',
      opts:[ {id:'same',t:'Same magnitude a: the string does not stretch'}, {id:'diff',t:'Different: block 2 has the larger acceleration'} ],
      fb:{ diff:sameA } },
    { q:'Now the pulley has mass. How do F<sub>T1</sub> (string on block 1) and F<sub>T2</sub> (string on block 2) compare?', correct:'t2',
      opts:[ {id:'t2',t:'F_T2 > F_T1: the pulley needs a net torque to spin up'}, {id:'eq',t:'Equal: it is one string'}, {id:'t1',t:'F_T1 > F_T2'} ],
      fb:{ eq:'They are equal only for a light (massless) pulley. A pulley with mass needs a net torque to speed up its rotation, so the string must pull harder on one side than on the other.',
           t1:'The pulley speeds up in the direction block 2 pulls it. For that, block 2\u2019s side of the string must pull harder: F<sub>T2</sub> &gt; F<sub>T1</sub>.' } },
    { q:'The string does not slip on the pulley (radius <i>R</i>). How are the blocks\u2019 acceleration <i>a</i> and the pulley\u2019s angular acceleration <i>\u03B1</i> related?', correct:'aR',
      opts:[ {id:'aR',t:'a = \u03B1R: the rim moves with the string'}, {id:'adR',t:'a = \u03B1/R'}, {id:'none',t:'They are unrelated'} ],
      fb:{ adR:'Check the units: \u03B1 is in rad/s\u00B2 and <i>a</i> in m/s\u00B2, so <i>a</i> = <i>\u03B1R</i>. A point on the rim has tangential acceleration <i>\u03B1R</i>, and it moves with the string.',
           none:'If the string does not slip, the rim moves exactly as fast as the string: <i>a</i> = <i>\u03B1R</i>.' } },
    { q:'How does F<sub>T1</sub> (string on block 1) compare with F<sub>T1,P</sub> (string on the pulley, block 1\u2019s side)?', correct:'eq',
      opts:[ {id:'eq',t:'Same magnitude: that straight part of the string is light'}, {id:'third',t:'Same magnitude, because they are a third-law pair'}, {id:'less',t:'F_T1,P is smaller'} ],
      fb:{ third:'Same size, yes, but not a third-law pair: <b>both</b> forces are exerted by the string. Each straight piece of a light string pulls equally at both of its ends.',
           less:'A light string pulls equally hard at both ends of each straight piece. The difference in tension appears only across the pulley.' } }
  ];
}
var ROT_FB = {
  ccw:'Follow the string. Block 2 moves away from the pulley, pulling its side of the rim with it: the pulley turns clockwise, faster and faster.',
  none:'The blocks speed up, and the rim moves with the string, so the pulley\u2019s rotation speeds up too: it has an angular acceleration.'
};
function pulleyAccel(){
  return { correct:'zero', opts:[ {id:'zero',t:'Zero: its centre stays put on the axle'}, {id:'with2',t:'The same as block 2\u2019s'}, {id:'down',t:'Downward, pulled by the string'} ],
    fb:{ with2:'The pulley\u2019s centre is held by the axle; it does not move. Only its rim moves with the string.', down:'The axle holds the centre in place, so the centre does not accelerate. The pulley only rotates.' } };
}
function pulleyComps(){
  return [ { axis:'\u03C4', torque:true, terms:{ gP:'0', S:'0', T1P:'-', T2P:'+' }, rhsOpts:['0','+Ia','-Ia','+Ma'], rhs:'+Ia',
    extra:[
      { q:'Since the string does not slip, \u03B1 =', correct:'aR', opts:[ ['aR','a/R'], ['ar','aR'], ['a','a'] ],
        fb:{ ar:'<i>a</i> = <i>\u03B1R</i>, so <i>\u03B1</i> = <i>a</i>/<i>R</i>. Check the units: rad/s\u00B2.', a:'<i>a</i> is a linear acceleration (m/s\u00B2); <i>\u03B1</i> is angular (rad/s\u00B2). They are linked by the radius: <i>\u03B1</i> = <i>a</i>/<i>R</i>.' } },
      { q:'With I = \u00BDMR\u00B2 (a uniform disk), the torque equation becomes', correct:'half', opts:[ ['half','F_T2 \u2212 F_T1 = \u00BDMa'], ['full','F_T2 \u2212 F_T1 = Ma'], ['zero','F_T2 \u2212 F_T1 = 0'], ['sum','F_T2 + F_T1 = \u00BDMa'] ],
        fb:{ full:'(\u00BD<i>MR</i>\u00B2)(<i>a</i>/<i>R</i>) = \u00BD<i>MRa</i>. Divide both sides by <i>R</i>: the \u00BD stays.', zero:'That would be a massless pulley (<i>M</i> = 0).', sum:'The two string forces turn the pulley in opposite directions, so their torques subtract.' } }
    ] } ];
}

/* ---------------------------------------------------------------------
   THE FOUR SITUATIONS (simple -> complex). Every pulley is a uniform
   disk of mass M and radius R turning on a frictionless axle; the string
   is light and does not slip. Positive rotation: clockwise.
   forces[]: slot, body (1, 2 or 3 = pulley), types/agents accepted in
   Stage 1, dir (degrees from page +x, y up), miss, tip; pulley forces
   also have at ('c' or 'r') and rim; the axle force has a range.
   --------------------------------------------------------------------- */
TB.SITS = [
/* 1 ----------------------------------------------------------- Atwood */
{
  id:'atw', tab:'Atwood machine', title:'An Atwood machine with a heavy pulley',
  desc:'Blocks 1 and 2 hang from a light string over a pulley that is a uniform disk of mass <i>M</i> and radius <i>R</i>, turning on a frictionless axle. The string does not slip. Block 2 is heavier (<i>m</i><sub>2</sub> &gt; <i>m</i><sub>1</sub>). Released from rest, block 2 speeds up downward and block 1 speeds up upward.',
  aria:'Scene: a large pulley, a disk of mass M and radius R, hangs from the ceiling on an axle. A string passes over it. Block 1, smaller, hangs on the left with a dashed velocity arrow pointing up. Block 2, larger, hangs on the right with a dashed velocity arrow pointing down. A curved arrow shows the pulley turning clockwise.',
  forces:[
    { slot:'g1', body:1, types:['grav'], agents:['earth'],  dir:270, miss:'Every block near Earth is pulled down by Earth.', tip:'Gravity points straight down (270\u00B0).' },
    { slot:'T1', body:1, types:['ten'],  agents:['string'], dir:90,  miss:'The string is attached to block 1 and pulls on it.', tip:'The string pulls straight up on block 1 (90\u00B0).' },
    { slot:'g2', body:2, types:['grav'], agents:['earth'],  dir:270, miss:'Every block near Earth is pulled down by Earth.', tip:'Gravity points straight down (270\u00B0).' },
    { slot:'T2', body:2, types:['ten'],  agents:['string'], dir:90,  miss:'The string is attached to block 2 and pulls on it.', tip:'The string pulls straight up on block 2 (90\u00B0), even though block 2 moves down.' }
  ].concat(pulleyForces(270, 180, 270, 0, { dir:90, tip:'Both string pulls and the pulley\u2019s weight point straight down, so the axle pushes straight up (90\u00B0).' })),
  absent:merge(PULLEY_ABSENT, { '1:norm':'Nothing solid supports a hanging block; only the string holds it.', '2:norm':'Nothing solid supports a hanging block; only the string holds it.',
           '1:fric':'A hanging block touches no surface, so there is no friction.', '2:fric':'A hanging block touches no surface, so there is no friction.',
           '1:app':'No one is pushing the blocks; they were simply released.', '2:app':'No one is pushing the blocks; they were simply released.' }),
  agentMsg:PULLEY_AGENT,
  wrap1:'Two forces on each block. The pulley now counts as an object too: Earth pulls it down, the axle holds it up, and the string pulls down on its rim on <b>both</b> sides.',
  accel:{
    1:{ correct:'up', opts:[ {id:'up',t:'Upward'}, {id:'down',t:'Downward'}, {id:'zero',t:'Zero'} ],
        fb:{ down:'Block 1 rises while speeding up, so its acceleration points up.', zero:'The blocks were released from rest and are speeding up, so they accelerate.' } },
    2:{ correct:'down', opts:[ {id:'down',t:'Downward'}, {id:'up',t:'Upward'}, {id:'zero',t:'Zero'} ],
        fb:{ up:'Block 2 falls while speeding up, so its acceleration points down.', zero:'The blocks were released from rest and are speeding up, so they accelerate.' } },
    3:pulleyAccel() },
  rot:{ correct:'cw', opts:[ {id:'cw',t:'Clockwise'}, {id:'ccw',t:'Counterclockwise'}, {id:'none',t:'None: it turns at a steady rate'} ], fb:ROT_FB },
  distract:{ 1:['other:T2','other:T1P','neg:g1','ma'], 2:['other:T1','mag:T2','net'], 3:['other:T1','other:g2','neg:T2P','ma'] },
  links:pulleyLinks('The string does not stretch, so whenever block 2 moves down a distance, block 1 moves up the same distance: same speed, same acceleration magnitude.'),
  wrap2:'Three objects, three equations. The blocks share the magnitude <i>a</i>, but because the pulley has mass, the tensions on the two sides are different: F<sub>T2</sub> &gt; F<sub>T1</sub>. The pulley\u2019s centre does not move, so its forces add to zero; its spin is handled with torques in Stage 4.',
  axes:{ correct:'motion',
    opts:[ {id:'motion', t:'For each block, y vertical and positive along its own motion: up for block 1, down for block 2. For the pulley, clockwise positive (the way it speeds up).'},
           {id:'up', t:'y positive upward for both blocks; counterclockwise positive for the pulley', fb:'That works, but block 2\u2019s acceleration would be \u2212a and the pulley\u2019s angular acceleration \u2212\u03B1. Making each positive direction follow the motion gives +a for both blocks and +\u03B1 for the pulley.'} ],
    bodies:{ 1:{ dirs:[{n:'x',d:0},{n:'y',d:90}],  xdesc:'to the right; +y points up, along block 1\u2019s motion', marks:[] },
             2:{ dirs:[{n:'x',d:0},{n:'y',d:270}], xdesc:'to the right; +y points down, along block 2\u2019s motion', marks:[] },
             3:{ dirs:[{n:'x',d:0},{n:'y',d:90}],  xdesc:'to the right', marks:[] } } },
  angles:{},
  comps:{
    1:[ { axis:'y', terms:{ g1:'-', T1:'+' }, rhsOpts:['0','+m1a','-m1a','+m1g','+mta'], rhs:'+m1a' } ],
    2:[ { axis:'y', terms:{ g2:'+', T2:'-' }, rhsOpts:['0','+m2a','-m2a','+m2g','+mta'], rhs:'+m2a' } ],
    3:pulleyComps()
  },
  wrap4:'Add the three equations: {T2} \u2212 {T1} cancels between the blocks and the pulley, leaving {g2} \u2212 {g1} = (<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + \u00BD<i>M</i>)<i>a</i>, so <i>a</i> = (<i>m</i><sub>2</sub> \u2212 <i>m</i><sub>1</sub>)<i>g</i>/(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + \u00BD<i>M</i>). The pulley acts like an extra mass \u00BD<i>M</i> that has to be accelerated but does not fall.'
},
/* 2 ------------------------------------------- block on a rough table */
{
  id:'tab', tab:'Table + hanging', title:'A block on a table pulled by a hanging block',
  desc:'Block 1 slides on a rough horizontal table. A light string runs from it over a pulley at the table\u2019s edge (a uniform disk of mass <i>M</i> and radius <i>R</i>, frictionless axle) down to block 2, which hangs freely. The string does not slip. Block 2 moves down and block 1 moves toward the pulley; both are <b>speeding up</b>.',
  aria:'Scene: a table with block 1 on its rough top. A horizontal string runs from block 1 to a large pulley mounted on a bracket at the right edge of the table, then straight down to block 2, which hangs beside the table. Dashed velocity arrows: block 1 moves right, toward the pulley; block 2 moves down. A curved arrow shows the pulley turning clockwise.',
  forces:[
    { slot:'g1', body:1, types:['grav'], agents:['earth'],   dir:270, miss:'Earth pulls on every block.', tip:'Gravity points straight down (270\u00B0).' },
    { slot:'N1', body:1, types:['norm'], agents:['surface'], dir:90,  miss:'Block 1 rests on the table, which pushes back perpendicular to itself.', tip:'The table pushes straight up (90\u00B0).' },
    { slot:'f1', body:1, types:['fric'], agents:['surface'], dir:180, miss:'Block 1 slides along a rough table.', tip:'Kinetic friction opposes the sliding: to the left (180\u00B0).' },
    { slot:'T1', body:1, types:['ten'],  agents:['string'],  dir:0,   miss:'The string pulls block 1 toward the pulley.', tip:'The string pulls block 1 toward the pulley: to the right (0\u00B0).' },
    { slot:'g2', body:2, types:['grav'], agents:['earth'],   dir:270, miss:'Earth pulls on every block.', tip:'Gravity points straight down (270\u00B0).' },
    { slot:'T2', body:2, types:['ten'],  agents:['string'],  dir:90,  miss:'The string holds block 2 from above.', tip:'The string pulls straight up on block 2 (90\u00B0), even though block 2 moves down.' }
  ].concat(pulleyForces(180, 90, 270, 0, { range:[5,85], tip:'The two string pulls (left and down) and the weight together point down and to the left. The axle must balance them, so it pushes <b>up and to the right</b>, somewhere between 0\u00B0 and 90\u00B0.' })),
  absent:merge(PULLEY_ABSENT, { '2:norm':'Block 2 hangs freely; it touches no surface.', '2:fric':'Block 2 hangs freely; it does not rub on anything.',
           '1:app':'No person is involved; the hanging block does the pulling, through the string.', '2:app':'No person is involved here.' }),
  agentMsg:merge(PULLEY_AGENT, { '1:ten:b2':'Block 2 never touches block 1. The string pulls on block 1.' }),
  wrap1:'Block 1 feels four forces and block 2 feels two. The pulley feels four: its weight, the axle\u2019s support, and the string pulling its rim to the left (toward block 1) and down (toward block 2).',
  accel:{
    1:{ correct:'right', opts:[ {id:'right',t:'Toward the pulley (to the right)'}, {id:'left',t:'Away from the pulley'}, {id:'zero',t:'Zero'} ],
        fb:{ left:'Block 1 moves toward the pulley while speeding up.', zero:'The blocks are speeding up.' } },
    2:{ correct:'down', opts:[ {id:'down',t:'Downward'}, {id:'right',t:'To the right, like block 1'}, {id:'zero',t:'Zero'} ],
        fb:{ right:'The pulley changes the direction of motion: block 2 moves straight down.', zero:'The blocks are speeding up.' } },
    3:pulleyAccel() },
  rot:{ correct:'cw', opts:[ {id:'cw',t:'Clockwise'}, {id:'ccw',t:'Counterclockwise'}, {id:'none',t:'None: it turns at a steady rate'} ], fb:ROT_FB },
  distract:{ 1:['other:T2','other:T1P','neg:f1','ma'], 2:['other:T1','neg:g2','net'], 3:['other:T2','other:g1','neg:T1P','ma'] },
  links:pulleyLinks('The string does not stretch, so both blocks move the same distance in the same time: same acceleration magnitude, in different directions.'),
  wrap2:'The pulley bends the string and the motion: block 1 accelerates horizontally, block 2 vertically, both with magnitude <i>a</i>. The two tensions differ because the pulley has mass.',
  axes:{ correct:'motion',
    opts:[ {id:'motion', t:'Block 1: x toward the pulley, y up. Block 2: y vertical, positive downward (along its motion). Pulley: clockwise positive.'},
           {id:'std', t:'Both blocks: x to the right, y up. Pulley: counterclockwise positive.', fb:'Workable, but block 2 would need \u2212a and the pulley \u2212\u03B1. Choosing the positive directions along each object\u2019s motion gives +a and +\u03B1 everywhere.'} ],
    bodies:{ 1:{ dirs:[{n:'x',d:0},{n:'y',d:90}],  xdesc:'to the right, toward the pulley', marks:[] },
             2:{ dirs:[{n:'x',d:0},{n:'y',d:270}], xdesc:'to the right; +y points down, along block 2\u2019s motion', marks:[] },
             3:{ dirs:[{n:'x',d:0},{n:'y',d:90}],  xdesc:'to the right', marks:[] } } },
  angles:{},
  comps:{
    1:[ { axis:'x', terms:{ g1:'0', N1:'0', f1:'-', T1:'+' }, rhsOpts:['0','+m1a','-m1a','+mta'], rhs:'+m1a' },
        { axis:'y', terms:{ g1:'-', N1:'+', f1:'0', T1:'0' }, rhsOpts:['0','+m1a','-m1a','+m1g','+mta'], rhs:'0' } ],
    2:[ { axis:'y', terms:{ g2:'+', T2:'-' }, rhsOpts:['0','+m2a','-m2a','+m2g','+mta'], rhs:'+m2a' } ],
    3:pulleyComps()
  },
  wrap4:'Add block 1\u2019s x-equation, block 2\u2019s equation and the pulley\u2019s: the tensions cancel, giving {g2} \u2212 {f1} = (<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + \u00BD<i>M</i>)<i>a</i>, with {f1} = <i>\u03BC</i><sub>k</sub>{N1} = <i>\u03BC</i><sub>k</sub><i>m</i><sub>1</sub><i>g</i> from block 1\u2019s y-equation.'
},
/* 3 --------------------------------------- incline + hanging block */
{
  id:'ramp', tab:'Ramp + hanging', title:'A block on a ramp pulled by a hanging block',
  desc:'Block 1 sits on a rough ramp inclined at <i>\u03B8</i> = 30\u00B0. A light string parallel to the ramp runs over a pulley at the top (a uniform disk of mass <i>M</i> and radius <i>R</i>, frictionless axle) to block 2, which hangs freely. The string does not slip. Block 2 moves down and block 1 moves up the ramp; both are <b>speeding up</b>.',
  aria:'Scene: a ramp rising to the right at angle theta of 30 degrees. Block 1 sits on the ramp. A string runs from block 1 up along the ramp, over a large pulley on a post at the top, and down to block 2, which hangs beside the vertical right side of the ramp. Dashed velocity arrows: block 1 moves up the ramp, block 2 moves down. A curved arrow shows the pulley turning clockwise.',
  forces:[
    { slot:'g1', body:1, types:['grav'], agents:['earth'],   dir:270, miss:'Earth pulls on every block.', tip:'In this rotated diagram, gravity makes \u03B8 = 30\u00B0 with \u2212y, leaning toward \u2212x (down the ramp): 240\u00B0 from +x.' },
    { slot:'N1', body:1, types:['norm'], agents:['surface'], dir:120, miss:'Block 1 rests on the ramp, which pushes back perpendicular to itself.', tip:'The normal force is perpendicular to the ramp: exactly +y (90\u00B0).' },
    { slot:'f1', body:1, types:['fric'], agents:['surface'], dir:210, miss:'Block 1 slides along a rough ramp.', tip:'Friction opposes the sliding, so it points down the ramp: \u2212x (180\u00B0).' },
    { slot:'T1', body:1, types:['ten'],  agents:['string'],  dir:30,  miss:'The string pulls block 1 up the ramp.', tip:'The string is parallel to the ramp and pulls up it: +x (0\u00B0).' },
    { slot:'g2', body:2, types:['grav'], agents:['earth'],   dir:270, miss:'Earth pulls on every block.', tip:'Gravity points straight down (270\u00B0).' },
    { slot:'T2', body:2, types:['ten'],  agents:['string'],  dir:90,  miss:'The string holds block 2 from above.', tip:'The string pulls straight up on block 2 (90\u00B0), even though block 2 moves down.' }
  ].concat(pulleyForces(210, 120, 270, 0, { range:[35,85], tip:'The string pulls the rim down the ramp (210\u00B0) and straight down (270\u00B0), and gravity pulls down. Their sum points down and to the left, between 210\u00B0 and 270\u00B0, so the axle pushes the opposite way: <b>up and to the right</b>, between 30\u00B0 and 90\u00B0.' })),
  absent:merge(PULLEY_ABSENT, { '2:norm':'Block 2 hangs freely; it does not touch the ramp.', '2:fric':'Block 2 hangs freely; it does not rub on anything.',
           '1:app':'No person is involved; the hanging block does the pulling, through the string.', '2:app':'No person is involved here.' }),
  agentMsg:merge(PULLEY_AGENT, { '1:ten:b2':'Block 2 never touches block 1. The string pulls on block 1.' }),
  wrap1:'Block 1 feels four forces, block 2 feels two, and the pulley four. On the pulley, the string pulls its rim down the ramp on one side and straight down on the other.',
  accel:{
    1:{ correct:'upramp', opts:[ {id:'upramp',t:'Up the ramp'}, {id:'down',t:'Down the ramp'}, {id:'horiz',t:'Horizontally to the right'}, {id:'zero',t:'Zero'} ],
        fb:{ down:'Block 1 moves up the ramp while speeding up, so its acceleration points up the ramp.', horiz:'Block 1 moves along the ramp, so its acceleration is along the ramp.', zero:'The blocks are speeding up.' } },
    2:{ correct:'down', opts:[ {id:'down',t:'Downward'}, {id:'upramp',t:'Up the ramp, like block 1'}, {id:'zero',t:'Zero'} ],
        fb:{ upramp:'The pulley changes the direction of motion: block 2 moves straight down while speeding up.', zero:'The blocks are speeding up.' } },
    3:pulleyAccel() },
  rot:{ correct:'cw', opts:[ {id:'cw',t:'Clockwise'}, {id:'ccw',t:'Counterclockwise'}, {id:'none',t:'None: it turns at a steady rate'} ], fb:ROT_FB },
  distract:{ 1:['other:g2','other:T1P','neg:f1','ma'], 2:['other:T1','neg:g2','net'], 3:['other:T1','other:g2','neg:T2P','ma'] },
  links:pulleyLinks('Block 2 is held back by the string, so it does not fall freely. The string does not stretch, so both blocks share the magnitude a.'),
  wrap2:'The pulley turns the string around the corner, so the accelerations point in different directions but share one magnitude <i>a</i>. With a heavy pulley, the two tensions differ.',
  axes:{ correct:'motion',
    opts:[ {id:'motion', t:'Block 1: x up the ramp, y perpendicular to it. Block 2: y vertical, positive downward (along its motion). Pulley: clockwise positive.'},
           {id:'std', t:'Both blocks: x horizontal, y vertical (positive up). Pulley: counterclockwise positive.', fb:'Workable, but block 1\u2019s normal force, friction, tension and acceleration would all split into two components, block 2 would need \u2212a, and the pulley \u2212\u03B1. Choose positive directions along each object\u2019s motion.'} ],
    bodies:{ 1:{ dirs:[{n:'x',d:30},{n:'y',d:120}], xdesc:'up the ramp (y perpendicular to the ramp, away from it)', marks:[{a1:270,a2:300,l:'\u03B8'}] },
             2:{ dirs:[{n:'x',d:0},{n:'y',d:270}], xdesc:'to the right; +y points down, along block 2\u2019s motion', marks:[] },
             3:{ dirs:[{n:'x',d:0},{n:'y',d:90}],  xdesc:'to the right', marks:[] } } },
  angles:{ g1:['\u03B8'], N1:['\u03B8'], f1:['\u03B8'], T1:['\u03B8'] },
  comps:{
    1:[ { axis:'x', terms:{ g1:'-s0', N1:'0', f1:'-', T1:'+' }, rhsOpts:['0','+m1a','-m1a','+mta'], rhs:'+m1a' },
        { axis:'y', terms:{ g1:'-c0', N1:'+', f1:'0', T1:'0' }, rhsOpts:['0','+m1a','-m1a','+mta'], rhs:'0' } ],
    2:[ { axis:'y', terms:{ g2:'+', T2:'-' }, rhsOpts:['0','+m2a','-m2a','+m2g','+mta'], rhs:'+m2a' } ],
    3:pulleyComps()
  },
  wrap4:'Add block 1\u2019s x-equation, block 2\u2019s equation and the pulley\u2019s: the tensions cancel, giving {g2} \u2212 {g1} sin <i>\u03B8</i> \u2212 {f1} = (<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + \u00BD<i>M</i>)<i>a</i>. Taking every positive direction along the motion is what makes this sum work.'
},
/* 4 ------------------------------------------------- two inclines */
{
  id:'twin', tab:'Two ramps', title:'Blocks on two ramps joined over a heavy pulley',
  desc:'Block 1 sits on a smooth ramp at <i>\u03B8</i><sub>1</sub> = 30\u00B0, block 2 on a smooth ramp at <i>\u03B8</i><sub>2</sub> = 50\u00B0. A light string over a pulley at the peak (a uniform disk of mass <i>M</i> and radius <i>R</i>, frictionless axle) joins them; it does not slip. Block 2 slides down its ramp and block 1 slides up its ramp; both are <b>speeding up</b>.',
  aria:'Scene: two smooth ramps meet at a peak with a large pulley on top. The left ramp rises at theta 1 of 30 degrees and holds block 1. The right ramp falls at theta 2 of 50 degrees and holds block 2. A string over the pulley joins the blocks. Dashed velocity arrows: block 1 moves up its ramp toward the peak, block 2 moves down its ramp. A curved arrow shows the pulley turning clockwise.',
  forces:[
    { slot:'g1', body:1, types:['grav'], agents:['earth'],   dir:270, miss:'Earth pulls on every block.', tip:'In this rotated diagram, gravity makes \u03B8\u2081 = 30\u00B0 with \u2212y, leaning toward \u2212x (down the ramp): 240\u00B0 from +x.' },
    { slot:'N1', body:1, types:['norm'], agents:['surface'], dir:120, miss:'Block 1 rests on its ramp.', tip:'Perpendicular to the ramp: exactly +y (90\u00B0).' },
    { slot:'T1', body:1, types:['ten'],  agents:['string'],  dir:30,  miss:'The string pulls block 1 toward the pulley.', tip:'Toward the pulley, parallel to the ramp: +x (0\u00B0).' },
    { slot:'g2', body:2, types:['grav'], agents:['earth'],   dir:270, miss:'Earth pulls on every block.', tip:'In this rotated diagram, gravity makes \u03B8\u2082 = 50\u00B0 with \u2212y, leaning toward +x (down block 2\u2019s ramp): 320\u00B0 from +x.' },
    { slot:'N2', body:2, types:['norm'], agents:['surface'], dir:40,  miss:'Block 2 rests on its ramp.', tip:'Perpendicular to the ramp: exactly +y (90\u00B0).' },
    { slot:'T2', body:2, types:['ten'],  agents:['string'],  dir:130, miss:'The string pulls block 2 back toward the pulley.', tip:'Toward the pulley, up the ramp: \u2212x (180\u00B0), because +x points down block 2\u2019s ramp, along its motion.' }
  ].concat(pulleyForces(210, 120, 310, 40, { range:[35,125], tip:'The string pulls the rim down the left ramp (210\u00B0) and down the right ramp (310\u00B0), and gravity pulls straight down. Their sum points downward, so the axle pushes <b>upward</b>, tilted toward whichever side pulls less (somewhere between 30\u00B0 and 130\u00B0).' })),
  absent:merge(PULLEY_ABSENT, { '1:fric':'Both ramps are smooth (frictionless).', '2:fric':'Both ramps are smooth (frictionless).',
           '1:app':'No person is involved here.', '2:app':'No person is involved here.' }),
  agentMsg:merge(PULLEY_AGENT, { '1:ten:b2':'Block 2 never touches block 1; the string pulls on each block.', '2:ten:b1':'Block 1 never touches block 2; the string pulls on each block.' }),
  wrap1:'Three forces on each block (gravity, its ramp\u2019s normal force, the string) and four on the pulley. On the pulley, the string pulls the rim down each ramp.',
  accel:{
    1:{ correct:'upramp', opts:[ {id:'upramp',t:'Up its ramp, toward the pulley'}, {id:'down',t:'Down its ramp'}, {id:'horiz',t:'Horizontally'}, {id:'zero',t:'Zero'} ],
        fb:{ down:'Block 1 moves up its ramp while speeding up.', horiz:'Block 1 moves along its ramp, so its acceleration is along the ramp.', zero:'The blocks are speeding up.' } },
    2:{ correct:'downramp', opts:[ {id:'downramp',t:'Down its ramp, away from the pulley'}, {id:'down',t:'Straight down'}, {id:'upramp',t:'Up its ramp'}, {id:'zero',t:'Zero'} ],
        fb:{ down:'Block 2 is not falling freely; it slides along its ramp, so its acceleration is along the ramp.', upramp:'Block 2 moves down its ramp while speeding up.', zero:'The blocks are speeding up.' } },
    3:pulleyAccel() },
  rot:{ correct:'cw', opts:[ {id:'cw',t:'Clockwise'}, {id:'ccw',t:'Counterclockwise'}, {id:'none',t:'None: it turns at a steady rate'} ], fb:ROT_FB },
  distract:{ 1:['other:T2','other:T1P','neg:g1','mag:N1'], 2:['other:T1','neg:T2','ma'], 3:['other:T2','other:g1','neg:T1P','ma'] },
  links:pulleyLinks('The string does not stretch, so the blocks always move the same distance along their ramps: same acceleration magnitude.'),
  wrap2:'Three vector equations. Same <i>a</i> for both blocks, <i>a</i> = <i>\u03B1R</i> for the pulley, and two <b>different</b> tensions.',
  axes:{ correct:'motion',
    opts:[ {id:'motion', t:'For each block: x along its ramp in its direction of motion, y perpendicular to its ramp. Pulley: clockwise positive.'},
           {id:'std', t:'Both blocks: x horizontal, y vertical. Pulley: counterclockwise positive.', fb:'Workable, but every force except gravity, and both accelerations, would split into two components, and the pulley would need \u2212\u03B1. Tilt each block\u2019s axes along its own ramp and take the pulley\u2019s positive direction along its spin.'} ],
    bodies:{ 1:{ dirs:[{n:'x',d:30},{n:'y',d:120}], xdesc:'up block 1\u2019s ramp, toward the pulley (y perpendicular to the ramp)', marks:[{a1:270,a2:300,l:'\u03B8\u2081'}] },
             2:{ dirs:[{n:'x',d:310},{n:'y',d:40}],  xdesc:'down block 2\u2019s ramp, away from the pulley (y perpendicular to the ramp)', marks:[{a1:220,a2:270,l:'\u03B8\u2082'}] },
             3:{ dirs:[{n:'x',d:0},{n:'y',d:90}],    xdesc:'to the right', marks:[] } } },
  angles:{ g1:['\u03B8\u2081','\u03B8\u2082'], N1:['\u03B8\u2081'], T1:['\u03B8\u2081'], g2:['\u03B8\u2082','\u03B8\u2081'], N2:['\u03B8\u2082'], T2:['\u03B8\u2082'] },
  comps:{
    1:[ { axis:'x', terms:{ g1:'-s0', N1:'0', T1:'+' }, rhsOpts:['0','+m1a','-m1a','+mta'], rhs:'+m1a' },
        { axis:'y', terms:{ g1:'-c0', N1:'+', T1:'0' }, rhsOpts:['0','+m1a','-m1a','+mta'], rhs:'0' } ],
    2:[ { axis:'x', terms:{ g2:'+s0', N2:'0', T2:'-' }, rhsOpts:['0','+m2a','-m2a','+mta'], rhs:'+m2a' },
        { axis:'y', terms:{ g2:'-c0', N2:'+', T2:'0' }, rhsOpts:['0','+m2a','-m2a','+mta'], rhs:'0' } ],
    3:pulleyComps()
  },
  wrap4:'Add the two x-equations and the pulley\u2019s equation: {g2} sin <i>\u03B8</i><sub>2</sub> \u2212 {g1} sin <i>\u03B8</i><sub>1</sub> = (<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub> + \u00BD<i>M</i>)<i>a</i>. The heavy pulley slows everything down without changing which way the system moves.'
}
];


/* ---------------------------------------------------------------------
   SYMBOLS
   --------------------------------------------------------------------- */
TB.esc = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
TB.symH = function(key, vec, useMag){
  var L = TB.LBL[key], sub = useMag && L.mag ? L.mag : L.sub;
  return '<span class="ntsym' + (vec ? ' ntvec' : '') + '" aria-hidden="true"><span class="ntb">F</span><sub>' + sub + '</sub></span>';
};
TB.symT = function(key, useMag){ var L = TB.LBL[key]; return 'F_' + (useMag && L.mag ? L.mag : L.sub); };
TB.symSpeak = function(key, vec){ return (vec ? 'vector ' : '') + 'F sub ' + TB.LBL[key].sub.replace(',', ' '); };
TB.colorClass = function(key){ var t = TB.LBL[key] ? TB.LBL[key].type : 'other'; return 'ntk-' + (t === 'ten' || t === 'grav' || t === 'norm' || t === 'fric' || t === 'app' ? t : 'other'); };
TB.vecify = function(html){
  return String(html).replace(/([A-Za-z0-9])\u20D7/g, '<span class="ntsym ntvec"><span class="ntb">$1</span></span>');
};
TB.fillWrap = function(text){
  return text.replace(/\{(\w+)\}/g, function(m, k){ return TB.LBL[k] ? TB.symH(k, false, true) : m; });
};
/* real-world angle of block b's +x axis (each FBD is drawn rotated by this) */
TB.frame = function(i, b){ var a = TB.SITS[i].axes.bodies[b].dirs; for (var j=0;j<a.length;j++) if (a[j].n === 'x') return a[j].d; return 0; };
TB.yDown = function(i, b){
  var d = TB.SITS[i].axes.bodies[b].dirs, x = TB.frame(i, b);
  for (var j=0;j<d.length;j++) if (d[j].n === 'y') return (((d[j].d - x) % 360) + 360) % 360 === 270;
  return false;
};
TB.bodyForces = function(i, b){ return TB.SITS[i].forces.filter(function(f){ return f.body === b; }); };
TB.findForce = function(i, slot){ var f = TB.SITS[i].forces; for (var j=0;j<f.length;j++) if (f[j].slot===slot) return f[j]; return null; };

/* ---------------------------------------------------------------------
   SHARED STATE, REPORTING
   --------------------------------------------------------------------- */
TB.shared = function(thisq){
  var k = 'tpShared_' + thisq;
  if (!window[k]) {
    var sits = [];
    for (var i=0;i<TB.SITS.length;i++) sits.push({ done:[false,false,false,false], tries:[0,0,0,0] });
    for (var j=0;j<sits.length;j++) sits[j].skip = [false,false,false,false];
    window[k] = { a11y:{ lm:false, nr:true, hc:false, cb:false, fs:0 }, sits:sits, finishedAt:null, chal:{},
                  reportPart: (typeof window.tpReportPart === 'number') ? window.tpReportPart : null };
  }
  return window[k];
};
TB.report = function(thisq){
  var sh = TB.shared(thisq);
  if (sh.reportPart === null) return;
  var pad = String(sh.reportPart); while (pad.length < 3) pad = '0' + pad;
  var box = document.getElementById('qn' + thisq + pad);
  if (!box) return;
  var stagesDone = 0;
  for (var s=0;s<4;s++){ var all = true; for (var i=0;i<sh.sits.length;i++) if (!sh.sits[i].done[s]) all = false; if (all) stagesDone++; }
  var val = stagesDone === 4 ? 'complete' : ('incomplete:' + stagesDone);
  if (box.value === val) return;
  box.value = val;
  ['input','change'].forEach(function(t){
    var ev; try { ev = new Event(t, { bubbles:true }); } catch(e){ ev = document.createEvent('Event'); ev.initEvent(t, true, true); }
    box.dispatchEvent(ev);
  });
};

/* ---------------------------------------------------------------------
   ACCESSIBILITY + SHELL
   --------------------------------------------------------------------- */
TB.STAGE_NAMES = ['Identify the forces','Newton\u2019s 2nd law (vectors)','Free-body diagrams','Components'];
TB.ids = function(thisq, n){ return function(name){ return 'tp' + n + name + '_' + thisq; }; };

TB.toolbarHTML = function(thisq, n){
  function b(k, label, on){
    return '<button type="button" class="nta11ybtn' + (on ? ' nta11yon' : '') + '" data-a11y="' + k + '" aria-pressed="' + (on?'true':'false') + '">' + label + '</button>';
  }
  return '<div class="nta11y" role="toolbar" aria-label="Display options">'
    + b('lm','LIGHT MODE',false) + b('nr','NARRATION: ON',true) + b('hc','HIGH CONTRAST',false)
    + b('cb','COLOR-BLIND SAFE',false) + b('fs','FONT SIZE: NORMAL',false) + '</div>'
    + '<div class="ntnarbar ntnarshow" id="tb' + n + 'Nar_' + thisq + '" role="status" aria-live="polite" aria-atomic="true"></div>';
};
TB.headerHTML = function(n, subtitle){
  var pills = '';
  for (var s=1;s<=4;s++){
    pills += '<li class="ntpill' + (s===n ? ' ntpillactive' : (s<n ? ' ntpilldone' : '')) + '"' + (s===n ? ' aria-current="step"' : '') + '>'
          + s + '. ' + TB.STAGE_NAMES[s-1] + (s<n ? '<span class="ntsr"> (completed)</span>' : '') + '</li>';
  }
  return '<h3 class="nttitle">Two blocks and a pulley with mass \u2014 Stage ' + n + ': ' + TB.STAGE_NAMES[n-1] + '</h3>'
    + '<p class="ntsubtitle">' + subtitle + '</p>'
    + '<ol class="ntstagebar" aria-label="Tutorial stages">' + pills + '</ol>';
};
TB.applyA11y = function(host, thisq){
  var a = TB.shared(thisq).a11y, root = host.querySelector('.ntroot'); if (!root) return;
  root.classList.toggle('ntlm', a.lm); root.classList.toggle('nthc', a.hc); root.classList.toggle('ntcb', a.cb);
  root.style.setProperty('--ntfs', ['15px','17px','20px'][a.fs]);
  var labels = { lm:'LIGHT MODE', hc:'HIGH CONTRAST', cb:'COLOR-BLIND SAFE' };
  var btns = root.querySelectorAll('.nta11ybtn');
  for (var i=0;i<btns.length;i++){
    var k = btns[i].getAttribute('data-a11y'), on = k === 'fs' ? a.fs > 0 : !!a[k];
    btns[i].classList.toggle('nta11yon', on);
    btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    btns[i].textContent = k === 'nr' ? ('NARRATION: ' + (a.nr ? 'ON' : 'OFF')) : k === 'fs' ? ('FONT SIZE: ' + ['NORMAL','LARGE','XL'][a.fs]) : labels[k];
  }
  var nar = root.querySelector('.ntnarbar'); if (nar) nar.classList.toggle('ntnarshow', a.nr);
};
TB.announce = function(thisq, n, msg){
  var plain = String(msg).replace(/<[^>]+>/g,'').replace(/\u20D7/g,'');
  var nar = document.getElementById('tp' + n + 'Nar_' + thisq), live = document.getElementById('tp' + n + 'Live_' + thisq);
  if (nar && TB.shared(thisq).a11y.nr) nar.textContent = plain;
  if (live) { live.textContent = ''; setTimeout(function(){ live.textContent = plain; }, 60); }
};
/* ---------------------------------------------------------------------
   CHALLENGE: before any situation of a stage is done, the student may
   take the stage's LAST situation as a one-try challenge (no hints).
   Pass: every situation of the stage is marked done (skipped).
   Fail: the answers are shown, then the student starts at situation 1;
   the challenge is not offered again in that stage. Incomplete answers
   (blank boxes) are not graded and do not use up the try.
   sh.chal[n] = undefined | 'active' | 'passed' | 'failed'; sh.chalLock[n]
   --------------------------------------------------------------------- */
TB.LAST = function(){ return TB.SITS.length - 1; };
TB.chalOn = function(thisq, n){ return TB.shared(thisq).chal[n] === 'active'; };
TB.chalLocked = function(thisq, n, i){ var sh = TB.shared(thisq); return !!(sh.chalLock && sh.chalLock[n]) && i === TB.LAST(); };
TB.canChal = function(thisq, n){
  var sh = TB.shared(thisq);
  if (sh.chal[n]) return false;
  for (var i=0;i<sh.sits.length;i++) if (sh.sits[i].done[n-1]) return false;
  return true;
};
TB.chalBarHTML = function(thisq, n){
  var sh = TB.shared(thisq), L = TB.LAST(), c = sh.chal[n];
  if (TB.canChal(thisq, n))
    return '<div class="tpchal"><p><b>Already know this?</b> Take the <b>stage challenge</b>: situation ' + (L+1) + ', \u201C' + TB.SITS[L].title + '\u201D. '
      + 'One try, no hints. Get everything right and the whole stage is complete; miss anything and you work through the stage from situation 1.</p>'
      + '<button type="button" class="ntbtn ntbtnmain" data-chal="go">Take the challenge</button></div>';
  if (c === 'active')
    return '<div class="tpchal tpon" role="status"><p><b>Challenge in progress.</b> One try, no hints. Incomplete answers are not graded, so they do not use up your try.</p>'
      + '<button type="button" class="ntbtn" data-chal="no">Cancel the challenge</button></div>';
  if (c === 'passed') return '<div class="tpchal tpok"><p><b>Challenge passed.</b> The other situations are marked as skipped; open any of them to see its answer.</p></div>';
  return '';
};
TB.chalPass = function(thisq, n){
  var sh = TB.shared(thisq); sh.chal[n] = 'passed';
  for (var i=0;i<sh.sits.length;i++) if (!sh.sits[i].done[n-1]) { sh.sits[i].done[n-1] = true; if (i !== TB.LAST()) sh.sits[i].skip[n-1] = true; }
  TB.report(thisq);
};
TB.chalFail = function(thisq, n, issuesHTML){
  var sh = TB.shared(thisq); sh.chal[n] = 'failed'; if (!sh.chalLock) sh.chalLock = {}; sh.chalLock[n] = issuesHTML;
};
TB.chalFailHTML = function(thisq, n){
  var sh = TB.shared(thisq);
  return '<span class="ntfbhead">Challenge not passed.</span>' + sh.chalLock[n]
    + '<p>No problem: work through the stage from situation 1. You will meet this situation again at the end.</p>'
    + '<div class="ntbtnrow" style="margin-top:8px"><button type="button" class="ntbtn ntbtnnext" data-chal="restart">Start at situation 1: ' + TB.SITS[0].tab + '</button></div>';
};
TB.chalNotYet = function(list){
  return '<span class="ntfbhead">Not submitted yet: your try is not used up.</span><ul><li>' + list.join('</li><li>') + '</li></ul>';
};
TB.okHead = function(thisq, n, i, text){
  return TB.shared(thisq).sits[i].skip[n-1]
    ? '<span class="ntfbhead tpskip">Skipped: you passed the stage challenge. Here is the answer.</span> '
    : '<span class="ntfbhead">' + text + '</span> ';
};

TB.tabsHTML = function(thisq, n, cur){
  var sh = TB.shared(thisq), on = TB.chalOn(thisq, n), html = TB.chalBarHTML(thisq, n) + '<div class="nttabs" role="group" aria-label="Situations">';
  for (var i=0;i<TB.SITS.length;i++){
    var done = sh.sits[i].done[n-1], skip = sh.sits[i].skip[n-1];
    var unlocked = on ? i === TB.LAST() : (done || i === 0 || sh.sits[i-1].done[n-1]);
    html += '<button type="button" class="nttab' + (i===cur ? ' nttabcur' : '') + (done ? ' nttabdone' : '') + '" data-sit="' + i + '"'
      + (unlocked ? '' : ' disabled') + (i===cur ? ' aria-current="true"' : '') + '><span class="nttabn">' + (i+1) + '</span> ' + TB.SITS[i].tab
      + (skip ? ' <span aria-hidden="true">\u21B7</span><span class="ntsr"> (skipped)</span>' : done ? ' <span aria-hidden="true">\u2713</span><span class="ntsr"> (done)</span>' : (unlocked ? '' : '<span class="ntsr"> (locked)</span>')) + '</button>';
  }
  return html + '</div>';
};
TB.sceneCardHTML = function(i){
  var S = TB.SITS[i];
  return '<figure class="ntscene"><svg class="ntscenesvg" viewBox="0 0 360 220" role="img" aria-label="' + TB.esc(S.aria) + '">' + TB.sceneSVG(i) + '</svg>'
    + '<figcaption><span class="ntscenet">' + (i+1) + '. ' + S.title + '</span><span class="ntscened">' + S.desc + '</span>'
    + '<span class="tblegend">Labels: F<sub>T1</sub> = string on block 1; F<sub>T1,P</sub> = string on the <b>pulley</b>, block 1\u2019s side; F<sub>S</sub> = support force on the pulley by its axle.</span></figcaption></figure>';
};
TB.allDone = function(thisq, n){ var sh = TB.shared(thisq); for (var i=0;i<sh.sits.length;i++) if (!sh.sits[i].done[n-1]) return false; return true; };
TB.completeStage = function(thisq, n){
  TB.report(thisq);
  document.dispatchEvent(new CustomEvent('tpStageComplete', { detail:{ stage:n, thisq:thisq } }));
  var hook = window['tpOnStageComplete_' + thisq]; if (typeof hook === 'function') hook(n);
};
TB.mount = function(thisq, n, rootElId, opts){
  var id = TB.ids(thisq, n);
  function build(){
    var host = document.getElementById(rootElId); if (!host) return false;
    host.innerHTML = '<div class="ntroot" role="region" aria-label="' + TB.esc(opts.label) + '">'
      + TB.toolbarHTML(thisq, n) + TB.headerHTML(n, opts.subtitle)
      + '<div id="' + id('Tabs') + '"></div>'
      + '<div class="ntlayout"><div class="tbsticky" id="' + id('Scene') + '"></div>'
      + '<section class="ntwork" id="' + id('Work') + '" aria-label="Your work"></section></div>'
      + '<div class="ntcomplete" id="' + id('Comp') + '" role="status"></div>'
      + '<span class="ntsr" id="' + id('Live') + '" aria-live="polite" aria-atomic="true"></span></div>';
    var btns = host.querySelectorAll('.nta11ybtn');
    for (var b=0;b<btns.length;b++) btns[b].addEventListener('click', function(){
      var a = TB.shared(thisq).a11y, k = this.getAttribute('data-a11y');
      if (k === 'fs') a.fs = (a.fs + 1) % 3; else a[k] = !a[k];
      if (k === 'hc' && a.hc) a.lm = false;
      if (k === 'lm' && a.lm) a.hc = false;
      document.dispatchEvent(new CustomEvent('tpA11yChange', { detail:{ thisq:thisq } }));
    });
    TB.applyA11y(host, thisq);
    host.addEventListener('click', function(e){
      var c = e.target.closest ? e.target.closest('[data-chal]') : null;
      if (c) {
        var sh = TB.shared(thisq), what = c.getAttribute('data-chal'), L = TB.LAST();
        if (what === 'go') { sh.chal[n] = 'active'; opts.resetSit(L); opts.onTab(L); TB.announce(thisq, n, 'Challenge started: situation ' + (L+1) + ', ' + TB.SITS[L].title + '. One try, no hints.'); }
        else if (what === 'no') { delete sh.chal[n]; opts.resetSit(L); opts.onTab(0); TB.announce(thisq, n, 'Challenge cancelled. Situation 1: ' + TB.SITS[0].title + '.'); }
        else if (what === 'restart') { if (sh.chalLock) delete sh.chalLock[n]; opts.resetSit(L); opts.onTab(0); }
        return;
      }
      var t = e.target.closest ? e.target.closest('.nttab') : null;
      if (!t || t.disabled || !document.getElementById(id('Tabs')).contains(t)) return;
      opts.onTab(parseInt(t.getAttribute('data-sit'), 10));
    });
    document.addEventListener('tpA11yChange', function(e){ if (e.detail.thisq === thisq) TB.applyA11y(host, thisq); });
    document.addEventListener('tpStageComplete', function(e){
      if (e.detail.thisq === thisq && e.detail.stage === n - 1) { opts.render(); if (opts.onShow) opts.onShow(); }
    });
    opts.render();
    return true;
  }
  var tries = 0;
  (function go(){ if (build()) return; if (tries++ < 50) setTimeout(go, 100); })();
};
TB.renderTabsScene = function(thisq, n, cur){
  var id = TB.ids(thisq, n);
  document.getElementById(id('Tabs')).innerHTML = TB.tabsHTML(thisq, n, cur);
  document.getElementById(id('Scene')).innerHTML = TB.sceneCardHTML(cur);
};
TB.focusHeading = function(thisq, n){
  var h = document.getElementById(TB.ids(thisq, n)('WorkH'));
  if (h) { try { h.focus({ preventScroll:true }); } catch(e){ h.focus(); } }
};
TB.nextButtonHTML = function(thisq, n, cur){
  if (cur >= TB.SITS.length - 1) return '';
  return '<div class="ntbtnrow" style="margin-top:8px"><button type="button" class="ntbtn ntbtnnext" id="' + TB.ids(thisq, n)('Next') + '">Go to situation ' + (cur+2) + ': ' + TB.SITS[cur+1].tab + '</button></div>';
};
TB.showStageComplete = function(thisq, n, msg){
  var id = TB.ids(thisq, n), comp = document.getElementById(id('Comp')); if (!comp) return;
  var btn = n < 4 ? '<button type="button" class="ntbtn ntbtnnext" id="' + id('Cont') + '">Continue to Stage ' + (n+1) + ': ' + TB.STAGE_NAMES[n] + '</button>' : '';
  comp.innerHTML = '<h4>Stage ' + n + ' complete</h4><p>' + msg + '</p>' + (btn ? '<div class="ntbtnrow" style="margin-top:8px">' + btn + '</div>' : '');
  comp.classList.add('ntshow');
  var b = document.getElementById(id('Cont'));
  if (b) b.addEventListener('click', function(){ TB.completeStage(thisq, n); TB.announce(thisq, n, 'Stage ' + (n+1) + ' is open below.'); });
};
TB.setFb = function(el, html, tone){
  if (!el) return;
  el.className = 'ntfb' + (tone ? ' ntfb' + tone : '');
  el.innerHTML = TB.vecify(html);
};

/* ---------------------------------------------------------------------
   SVG HELPERS
   --------------------------------------------------------------------- */
function r2(v){ return Math.round(v*10)/10; }
TB.arrow = function(x1,y1,x2,y2,cls,opt){
  opt = opt || {};
  var dx=x2-x1, dy=y2-y1, L=Math.sqrt(dx*dx+dy*dy); if (L<2) return '';
  var ux=dx/L, uy=dy/L, hl=opt.head||12, hw=hl*0.45, bx=x2-ux*hl, by=y2-uy*hl;
  return '<g class="' + cls + '"><line x1="'+r2(x1)+'" y1="'+r2(y1)+'" x2="'+r2(bx)+'" y2="'+r2(by)+'" class="ntline"' + (opt.dash?' stroke-dasharray="6 5"':'') + '/>'
    + '<polygon class="nthead" points="'+r2(x2)+','+r2(y2)+' '+r2(bx-uy*hw)+','+r2(by+ux*hw)+' '+r2(bx+uy*hw)+','+r2(by-ux*hw)+'"/></g>';
};
TB.vecLabel = function(x, y, key, cls){
  var sub = TB.LBL[key].sub, w = 12 + sub.length*7, x0 = x - w/2;
  return '<g class="' + cls + ' ntvl"><text x="'+r2(x0)+'" y="'+r2(y+6)+'" class="ntvlt">F<tspan class="ntvls" dy="5">' + sub + '</tspan></text>'
    + '<path class="ntvla" d="M'+r2(x0+1)+' '+r2(y-10)+' h11 m-4 -3 l4 3 l-4 3"/></g>';
};
TB.angleArc = function(cx, cy, r, a1, a2, label, cls){
  var p1 = [cx + r*Math.cos(a1*Math.PI/180), cy - r*Math.sin(a1*Math.PI/180)];
  var p2 = [cx + r*Math.cos(a2*Math.PI/180), cy - r*Math.sin(a2*Math.PI/180)];
  var mid = (a1+a2)/2, lr = r + 14;
  return '<g class="' + (cls||'ntarc') + '"><path d="M'+r2(p1[0])+' '+r2(p1[1])+' A'+r+' '+r+' 0 '+(Math.abs(a2-a1)>180?1:0)+' '+(a2>a1?0:1)+' '+r2(p2[0])+' '+r2(p2[1])+'"/>'
    + '<text x="'+r2(cx+lr*Math.cos(mid*Math.PI/180))+'" y="'+r2(cy-lr*Math.sin(mid*Math.PI/180)+5)+'" text-anchor="middle">' + label + '</text></g>';
};

/* ---------------------------------------------------------------------
   SCENES (no force arrows)
   --------------------------------------------------------------------- */
function vel(x1,y1,x2,y2,lx,ly){ return TB.arrow(x1,y1,x2,y2,'ntscvel',{dash:true}) + '<text class="ntsclbl" x="'+lx+'" y="'+ly+'">v</text>'; }
function blockLbl(x,y,t){ return '<text class="tbblk" x="'+x+'" y="'+y+'" text-anchor="middle">' + t + '</text>'; }
function spin(cx, cy, r){
  /* clockwise arrow under the pulley: from lower right, through the bottom, to lower left */
  var a0 = 330*Math.PI/180, a1 = 205*Math.PI/180;
  var x0 = cx + r*Math.cos(a0), y0 = cy - r*Math.sin(a0), x1 = cx + r*Math.cos(a1), y1 = cy - r*Math.sin(a1);
  var tx = Math.sin(a1), ty = Math.cos(a1);          /* clockwise tangent, screen coordinates */
  var hx = x1 + tx*7, hy = y1 + ty*7, px = -ty, py = tx;
  return '<g class="tpspin"><path d="M' + r2(x0) + ' ' + r2(y0) + ' A' + r + ' ' + r + ' 0 0 1 ' + r2(x1) + ' ' + r2(y1) + '"/>'
    + '<polygon points="' + r2(hx) + ',' + r2(hy) + ' ' + r2(x1 + px*4.5) + ',' + r2(y1 + py*4.5) + ' ' + r2(x1 - px*4.5) + ',' + r2(y1 - py*4.5) + '"/></g>';
}
function wheel(cx, cy, r, lx, ly){
  return '<circle class="tppul" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/><circle class="ntscpivot" cx="' + cx + '" cy="' + cy + '" r="3"/>'
    + '<line class="ntscrope" x1="' + cx + '" y1="' + cy + '" x2="' + r2(cx + r*0.7) + '" y2="' + r2(cy + r*0.7) + '" style="stroke-width:1.2"/>'
    + '<text class="ntscnote" x="' + lx + '" y="' + ly + '">M, R</text>';
}
TB.sceneSVG = function(i){
  var s = '';
  if (i === 0){
    s += '<rect class="ntscsupport" x="120" y="8" width="120" height="7"/><line class="ntscrope" x1="180" y1="15" x2="180" y2="56"/>';
    s += '<line class="ntscrope" x1="150" y1="56" x2="150" y2="132"/><line class="ntscrope" x1="210" y1="56" x2="210" y2="104"/>';
    s += wheel(180, 56, 30, 222, 30) + spin(180, 56, 40);
    s += '<rect class="ntscobj" x="133" y="132" width="34" height="30" rx="3"/>' + blockLbl(150,152,'1');
    s += '<rect class="ntscobj" x="189" y="104" width="42" height="46" rx="3"/>' + blockLbl(210,132,'2');
    s += vel(118,162,118,122,100,146) + vel(248,106,248,150,256,132);
    s += '<text class="ntscnote" x="20" y="200">released from rest \u2022 m\u2082 &gt; m\u2081</text>';
    s += '<text class="ntscnote" x="20" y="214">pulley: uniform disk, mass M, radius R</text>';
  }
  else if (i === 1){
    s += '<rect class="ntscobj" x="14" y="110" width="250" height="10"/><rect class="ntscobj" x="26" y="120" width="10" height="84"/><rect class="ntscobj" x="232" y="120" width="10" height="84"/>';
    for (var h=20; h<262; h+=14) s += '<line class="ntschatch" x1="'+h+'" y1="110" x2="'+(h+8)+'" y2="104"/>';
    s += '<line class="ntscrope" x1="264" y1="114" x2="282" y2="96"/>';
    s += '<rect class="ntscobj" x="90" y="70" width="60" height="40" rx="3"/>' + blockLbl(120,95,'1');
    s += '<line class="ntscrope" x1="150" y1="78" x2="282" y2="78"/>';
    s += wheel(282, 96, 18, 300, 74) + spin(282, 96, 26);
    s += '<line class="ntscrope" x1="300" y1="96" x2="300" y2="150"/>';
    s += '<rect class="ntscobj" x="286" y="150" width="28" height="34" rx="3"/>' + blockLbl(300,172,'2');
    s += vel(96,52,150,52,118,44) + vel(330,152,330,196,336,178);
    s += '<text class="ntscnote" x="40" y="214">rough table \u2022 speeding up</text>';
  }
  else if (i === 2){
    s += '<polygon class="ntscramp" points="20,200 284,200 284,47.6"/>' + TB.angleArc(20,200,42,0,30,'\u03B8','ntscarc');
    s += '<g transform="translate(149.9 125) rotate(-30)"><rect class="ntscobj" x="-24" y="-32" width="48" height="32" rx="3"/></g>' + blockLbl(150,112,'1');
    s += '<line class="ntscrope" x1="284" y1="47.6" x2="292" y2="40"/>';
    s += '<line class="ntscrope" x1="162.7" y1="99.1" x2="285.5" y2="28.2"/>';
    s += wheel(292, 40, 13, 266, 16) + spin(292, 40, 20);
    s += '<line class="ntscrope" x1="305" y1="40" x2="305" y2="118"/>';
    s += '<rect class="ntscobj" x="293" y="118" width="24" height="34" rx="3"/>' + blockLbl(305,140,'2');
    s += vel(112,96,156,71,118,72) + vel(334,112,334,158,340,140);
    s += '<text class="ntscnote" x="20" y="214">rough ramp \u2022 speeding up</text>';
  }
  else {
    s += '<polygon class="ntscramp" points="24.1,200 180,110 255.5,200"/>';
    s += TB.angleArc(24.1,200,40,0,30,'\u03B8\u2081','ntscarc') + TB.angleArc(255.5,200,34,130,180,'\u03B8\u2082','ntscarc');
    s += '<g transform="translate(110.7 150) rotate(-30)"><rect class="ntscobj" x="-20" y="-28" width="40" height="28" rx="3"/></g>' + blockLbl(104,138,'1');
    s += '<g transform="translate(218.6 156) rotate(50)"><rect class="ntscobj" x="-18" y="-26" width="36" height="26" rx="3"/></g>' + blockLbl(232,148,'2');
    s += '<line class="ntscrope" x1="180" y1="110" x2="180" y2="92"/>';
    s += '<line class="ntscrope" x1="121" y1="127.9" x2="173" y2="80"/><line class="ntscrope" x1="217" y1="133.9" x2="189.2" y2="84.3"/>';
    s += wheel(180, 92, 14, 196, 66) + spin(180, 92, 21);
    s += vel(66,128,104,106,70,110) + vel(248,118,276,151,276,128);
    s += '<text class="ntscnote" x="20" y="214">smooth ramps \u2022 speeding up</text>';
  }
  return s;
};

window.TPCore = TB;
})();
