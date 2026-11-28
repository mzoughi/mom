/* =====================================================================
   VECTOR TUTORIALS — DRAWING HELPERS  (vec-tut-draw.js)
   Load after unc-tut-core.js and before a vector tutorial (vec-tut-1/2/3.js).
   VD.grid(opt) returns an SVG string of a coordinate grid with vectors.
     opt = { xmin, xmax, ymin, ymax, step (grid spacing, default 1),
             label (axis tick labels every n steps, default 1), w (px width, 320),
             vecs:[ { x0,y0, x,y (components), c:'a'|'b'|'r'|'n'|'m', lab, dash, thin, comp } ],
             pts, aria, extra(X,Y) }
   Colours come from the Okabe–Ito colour-blind-safe palette and are labelled
   in text as well, so nothing depends on colour alone.
   ===================================================================== */
(function(){
'use strict';
if (window.VD) return;
var VD = {};
var COL = { a:'#e69f00', b:'#56b4e9', r:'#009e73', n:'#d55e00', m:'#cc79a7', k:'#999999' };
var COLLM = { a:'#b36b00', b:'#0072b2', r:'#00775a', n:'#b34700', m:'#a1457f', k:'#666666' };
VD.col = function(c){ return 'var(--vt-' + c + ')'; };
VD.style = function(){
  if (document.getElementById('vtStyle')) return;
  var s = document.createElement('style'), css = ''; s.id = 'vtStyle';
  css += '.utroot{'; for (var k in COL) css += '--vt-' + k + ':' + COL[k] + ';'; css += '}';
  css += '.utroot.utlm{'; for (k in COLLM) css += '--vt-' + k + ':' + COLLM[k] + ';'; css += '}';
  css += '.utroot.uthc{--vt-a:#ffb000;--vt-b:#7fdfff;--vt-r:#00ff7f;--vt-n:#ff6b6b;--vt-m:#ff8cf0;--vt-k:#ffffff}';
  css += '.vtgrid{stroke:var(--ut-line);stroke-width:.7}.vtaxis{stroke:var(--ut-muted);stroke-width:1.4}'
    + '.vttick{fill:var(--ut-muted);font-family:Arial,sans-serif;font-size:9px}'
    + '.vtlab{font-family:"STIX Two Text","Cambria Math","Times New Roman",serif;font-size:15px;font-weight:700;font-style:italic;paint-order:stroke;stroke:var(--ut-inset);stroke-width:3px}'
    + '.vtrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'
    + '.vtread{font-family:var(--ut-math);font-size:.92em;color:var(--ut-muted)}'
    + '.vtkey{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.82em;color:var(--ut-muted)}'
    + '.vtkey span::before{content:"";display:inline-block;width:18px;height:3px;margin-right:4px;vertical-align:middle;background:var(--c)}';
  s.textContent = css; document.head.appendChild(s);
};
/* an arrow from (x1,y1) to (x2,y2) in screen coordinates */
VD.arrow = function(x1, y1, x2, y2, col, o){
  o = o || {};
  var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx*dx + dy*dy); if (L < 0.5) return '';
  var ux = dx / L, uy = dy / L, hw = o.thin ? 4.5 : 6, hl = o.thin ? 9 : 12, bx = x2 - ux*hl, by = y2 - uy*hl;
  var sw = o.thin ? 1.6 : 2.8;
  return '<g' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.id ? ' id="' + o.id + '"' : '') + '>'
    + '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="' + col + '" stroke-width="' + sw + '"' + (o.dash ? ' stroke-dasharray="6 4"' : '') + ' stroke-linecap="round"/>'
    + '<polygon points="' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + (bx - uy*hw).toFixed(1) + ',' + (by + ux*hw).toFixed(1) + ' ' + (bx + uy*hw).toFixed(1) + ',' + (by - ux*hw).toFixed(1) + '" fill="' + col + '"' + (o.dash ? ' fill-opacity=".7"' : '') + '/></g>';
};
VD.frame = function(o){
  var st = o.step || 1, w = o.w || 320, sc = w / (o.xmax - o.xmin), h = Math.round((o.ymax - o.ymin) * sc);
  function X(x){ return (x - o.xmin) * sc; } function Y(y){ return (o.ymax - y) * sc; }
  return { X:X, Y:Y, w:w, h:h, sc:sc, st:st };
};
VD.grid = function(o){
  VD.style();
  var F = VD.frame(o), X = F.X, Y = F.Y, s = '', st = F.st, lab = o.label || 1, k, x, y;
  if (!o.noGrid) {
    for (x = Math.ceil(o.xmin / st) * st; x <= o.xmax + 1e-9; x += st) s += '<line class="vtgrid" x1="' + X(x).toFixed(1) + '" y1="0" x2="' + X(x).toFixed(1) + '" y2="' + F.h + '"/>';
    for (y = Math.ceil(o.ymin / st) * st; y <= o.ymax + 1e-9; y += st) s += '<line class="vtgrid" x1="0" y1="' + Y(y).toFixed(1) + '" x2="' + F.w + '" y2="' + Y(y).toFixed(1) + '"/>';
  }
  if (o.ymin <= 0 && o.ymax >= 0) s += '<line class="vtaxis" x1="0" y1="' + Y(0) + '" x2="' + F.w + '" y2="' + Y(0) + '"/>';
  if (o.xmin <= 0 && o.xmax >= 0 && !o.noY) s += '<line class="vtaxis" x1="' + X(0) + '" y1="0" x2="' + X(0) + '" y2="' + F.h + '"/>';
  if (!o.noTicks) {
    k = 0;
    for (x = Math.ceil(o.xmin / st) * st; x <= o.xmax + 1e-9; x += st) { if (Math.abs(x) > 1e-9 && Math.round(x / st) % lab === 0 && x < o.xmax - 1e-9) s += '<text class="vttick" x="' + X(x).toFixed(1) + '" y="' + (Math.min(Math.max(Y(0), 0), F.h - 12) + 11).toFixed(1) + '" text-anchor="middle">' + +x.toFixed(3) + '</text>'; }
    if (!o.noY) for (y = Math.ceil(o.ymin / st) * st; y <= o.ymax + 1e-9; y += st) { if (Math.abs(y) > 1e-9 && Math.round(y / st) % lab === 0 && y < o.ymax - 1e-9) s += '<text class="vttick" x="' + (Math.min(Math.max(X(0), 0), F.w - 14) + 4).toFixed(1) + '" y="' + (Y(y) + 3).toFixed(1) + '">' + +y.toFixed(3) + '</text>'; }
    s += '<text class="vttick" x="' + (F.w - 4) + '" y="' + (Math.min(Math.max(Y(0), 10), F.h) - 3).toFixed(1) + '" text-anchor="end" font-style="italic">' + (o.xname || 'x') + '</text>';
    if (!o.noY) s += '<text class="vttick" x="' + (Math.min(Math.max(X(0), 0), F.w - 14) + 4).toFixed(1) + '" y="10" font-style="italic">' + (o.yname || 'y') + '</text>';
  }
  if (o.extra) s += o.extra(X, Y, F);
  (o.vecs || []).forEach(function(v){ s += VD.vec(v, X, Y); });
  return '<svg viewBox="0 0 ' + F.w + ' ' + F.h + '" role="img" aria-label="' + (o.aria ? window.UTCore.esc(o.aria) : 'Grid with vectors') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.maxw ? ' style="max-width:' + o.maxw + 'px;margin:0 auto"' : '') + '>' + s + '</svg>';
};
VD.vec = function(v, X, Y){
  var x0 = v.x0 || 0, y0 = v.y0 || 0, c = VD.col(v.c || 'a'), s = '';
  if (v.comp) {
    s += VD.arrow(X(x0), Y(y0), X(x0 + v.x), Y(y0), c, { thin:true, dash:true });
    s += VD.arrow(X(x0 + v.x), Y(y0), X(x0 + v.x), Y(y0 + v.y), c, { thin:true, dash:true });
  }
  s += VD.arrow(X(x0), Y(y0), X(x0 + v.x), Y(y0 + v.y), c, { dash:v.dash, thin:v.thin, id:v.id });
  if (v.lab) {
    var mx = X(x0 + v.x * (v.lp || 0.55)), my = Y(y0 + v.y * (v.lp || 0.55)), L = Math.sqrt(v.x*v.x + v.y*v.y) || 1;
    var nx = -v.y / L, ny = v.x / L, off = v.lo === undefined ? 13 : v.lo;
    s += '<text class="vtlab" x="' + (mx + nx * off).toFixed(1) + '" y="' + (my - ny * off + 5).toFixed(1) + '" text-anchor="middle" fill="' + c + '">' + v.lab + '</text>';
  }
  return s;
};
/* a vector name with an arrow above it, for HTML text */
VD.v = function(n){ return '<i style="position:relative;display:inline-block;font-weight:700">' + n + '<span aria-hidden="true" style="position:absolute;left:0;right:0;top:-.62em;text-align:center;font-style:normal;font-size:.8em;font-weight:400">\u2192</span></i>'; };
VD.hat = function(n){ return '<b class="utm">' + n + '\u0302</b>'; };
VD.key = function(list){ return '<div class="vtkey">' + list.map(function(p){ return '<span style="--c:' + VD.col(p[0]) + '">' + p[1] + '</span>'; }).join('') + '</div>'; };
VD.deg = function(r){ return r * 180 / Math.PI; };
VD.ang = function(x, y){ var a = VD.deg(Math.atan2(y, x)); return a < 0 ? a + 360 : a; };
window.VD = VD;
})();
