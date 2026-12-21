/* ===================== PLANCHES : ENCRE ET AQUARELLE (v1.20) =====================
   Les planches des carnets de Germinal sont des aquarelles à la plume, peintes sur la page du carnet.
   Une planche = plateOpen(g, w, h, t, clé, peintre) + quelques éléments animés + plateEnd(g, w, h).
     · peintre(q) dessine le décor FIXE dans le repère 480×270 ; il est cuit une fois par taille d'écran et par
       langue, puis recopié : on peut y mettre autant de détail qu'on veut ;
     · plateLayer(g, clé, peintre) : même chose, transparent, pour un premier plan qui passe DEVANT l'animé.
   Outils : aqua (lavis), bloc (lavis + trait), pen (trait de plume), hach (hachures dans une forme), ciel, sol,
   perso (personnage), foule. OBJETS PARTAGÉS (une seule version par objet, d'une planche à l'autre) :
   robinetEau/cuisine, bureau + bipeur, posteRadio, lampeBureau, citadelle, centreCalcul, chevalement, pyloneRadio,
   immeuble, drone (inkDrone), machine. Règle : un objet du récit se dessine ICI, jamais dans une planche. */
const ENCRE = '#1f1b17';
let INK_SD = 7;
const inkSeed = n => { INK_SD = (n|0) || 7; };
const inkR = () => (INK_SD = (INK_SD*16807)%2147483647)/2147483647;
const inkBet = (a, b) => a + (b-a)*inkR();
const inkBox = pts => { let x0=1e9, y0=1e9, x1=-1e9, y1=-1e9; for (let i=0;i<pts.length;i+=2){ x0=Math.min(x0,pts[i]); x1=Math.max(x1,pts[i]); y0=Math.min(y0,pts[i+1]); y1=Math.max(y1,pts[i+1]); } return [x0,y0,x1-x0,y1-y0]; };
const inkRect = (x, y, w, h) => [x,y, x+w,y, x+w,y+h, x,y+h];
const inkOval = (x, y, rx, ry, n, a0, a1) => { const o = []; n = n||18; a0 = a0||0; a1 = a1==null? 6.283 : a1; const m = a1-a0>6.2? n : n+1; for (let i=0;i<m;i++){ const a = a0+(a1-a0)*i/n; o.push(x+Math.cos(a)*rx, y+Math.sin(a)*ry); } return o; };

// courbe passant par les points (Catmull-Rom) ou ligne brisée, échantillonnée tous les ~4 px : [[x,y],…]
function inkSpline(pts, smooth, closed){
  const n = pts.length/2, P = i => { i = closed? (i+n)%n : clamp(i, 0, n-1); return [pts[i*2], pts[i*2+1]]; }, out = [], m = closed? n : n-1;
  for (let i=0;i<m;i++){ const a = P(i-1), b = P(i), c = P(i+1), d = P(i+2), k = Math.max(1, Math.ceil(Math.hypot(c[0]-b[0], c[1]-b[1])/4));
    for (let j=0;j<k;j++){ const u = j/k, v = u*u, w = v*u;
      out.push(smooth? [0,1].map(q => 0.5*(2*b[q] + (c[q]-a[q])*u + (2*a[q]-5*b[q]+4*c[q]-d[q])*v + (3*b[q]-a[q]-3*c[q]+d[q])*w)) : [lerp(b[0],c[0],u), lerp(b[1],c[1],u)]); } }
  if (m>0) out.push(closed? out[0].slice() : P(n-1)); return out; }
// trait de plume : épaisseur vivante, bouts effilés. o : { s:courbe, f:fermé, a:opacité }
function pen(g, pts, wd, col, o){
  o = o||{}; const P = inkSpline(pts, o.s, o.f), n = P.length; if (n<2) return; wd = wd||1.4;
  const f1 = inkR()*9, f2 = inkR()*9, D = [0]; for (let i=1;i<n;i++) D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0], P[i][1]-P[i-1][1]));
  const L = D[n-1], A = [], B = [];
  for (let i=0;i<n;i++){ const p = P[Math.max(0,i-1)], q = P[Math.min(n-1,i+1)], dx = q[0]-p[0], dy = q[1]-p[1], l = Math.hypot(dx,dy)||1, nx = -dy/l, ny = dx/l, d = D[i];
    const wob = (Math.sin(d*0.09+f1) + 0.5*Math.sin(d*0.27+f2))*0.32, e = Math.min(1, Math.min(d, L-d)/(wd*3+1)), hw = wd*0.5*(0.8+0.22*Math.sin(d*0.06+f2)+0.12*inkR())*(o.f? 1 : 0.45+0.55*e);
    A.push([P[i][0]+nx*(wob+hw), P[i][1]+ny*(wob+hw)]); B.push([P[i][0]+nx*(wob-hw), P[i][1]+ny*(wob-hw)]); }
  g.fillStyle = col||ENCRE; const ga = g.globalAlpha; g.globalAlpha = ga*(o.a==null? 1 : o.a); g.beginPath();
  A.forEach((p,i) => i? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1])); for (let i=n-1;i>=0;i--) g.lineTo(B[i][0],B[i][1]); g.closePath(); g.fill(); g.globalAlpha = ga; }
function inkTrace(g, pts, smooth, j){ g.beginPath(); const P = smooth? inkSpline(pts, true, true) : null, n = P? P.length : pts.length/2;
  for (let i=0;i<n;i++){ const x = (P? P[i][0] : pts[i*2]) + (j? (inkR()-0.5)*j : 0), y = (P? P[i][1] : pts[i*2+1]) + (j? (inkR()-0.5)*j : 0); i? g.lineTo(x,y) : g.moveTo(x,y); } g.closePath(); }
// lavis d'aquarelle dans une forme : aplat, pigment irrégulier, lumière à gauche / ombre à droite, bord plus chargé
// o : { s:courbe, a:opacité, sh:force de l'ombre (0..1), op:vrai = couvre ce qui est derrière }
function aqua(g, pts, col, o){
  o = o||{}; const a = o.a==null? 0.9 : o.a, [x,y,w,h] = inkBox(pts), R = Math.max(w,h), ga = g.globalAlpha, dk = shade(col, 0.55), lt = mix(col, '#fff6dc', 0.6);
  g.save(); if (o.op!==false && a>0.6){ g.fillStyle = '#e9dfc6'; inkTrace(g, pts, o.s); g.fill(); }
  g.fillStyle = col; g.globalAlpha = ga*a; inkTrace(g, pts, o.s); g.fill();
  g.save(); g.clip(); const n = Math.min(12, 3+(w*h/900|0));
  for (let i=0;i<n;i++){ const bx = x+inkR()*w, by = y+inkR()*h, r = R*inkBet(0.12, 0.34), q = g.createRadialGradient(bx,by,0,bx,by,r), c = inkR()<0.5? dk : lt;
    q.addColorStop(0, rgbaC(c, 0.20)); q.addColorStop(0.75, rgbaC(c, 0.13)); q.addColorStop(1, rgbaC(c, 0)); g.globalAlpha = ga; g.fillStyle = q; g.fillRect(bx-r, by-r, r*2, r*2); }
  const sh = o.sh==null? 0.5 : o.sh; if (sh){ const q = g.createLinearGradient(x, y, x+w, y+h*0.6); q.addColorStop(0, rgbaC('#fff3d0', 0.26*sh)); q.addColorStop(0.45, rgbaC('#fff3d0', 0)); q.addColorStop(1, rgbaC('#14101c', 0.62*sh)); g.fillStyle = q; g.fillRect(x,y,w,h); }
  g.restore();
  g.globalAlpha = ga*0.32*a; g.strokeStyle = dk; g.lineWidth = Math.min(1.8, 0.5+R*0.012); inkTrace(g, pts, o.s, 0.5); g.stroke(); g.restore(); }
// forme pleine : lavis opaque + contour à la plume
function bloc(g, pts, col, wd, o){ o = o||{}; aqua(g, pts, col, o); if (o.h) hach(g, pts, o.h===true? 4.5 : o.h, o.ha||0.3, o.s); if (wd!==0) pen(g, pts, wd||1.4, o.ink, { s:o.s, f:true, a:o.ia }); }
// hachures (ombre propre) dans une forme, serrées à droite
function hach(g, pts, step, a, smooth, col){ const [x,y,w,h] = inkBox(pts); g.save(); inkTrace(g, pts, smooth); g.clip(); g.strokeStyle = col||ENCRE; g.globalAlpha *= a==null? 0.3 : a; g.lineWidth = 0.6;
  g.beginPath(); for (let k=-h; k<w; k+=step||5){ const j = (inkR()-0.5)*1.2; g.moveTo(x+k+j, y+h); g.lineTo(x+k+h+j, y); } g.stroke(); g.restore(); }
// ombre portée douce, posée sur le sol
function ombre(g, x, y, rx, ry, a){ g.save(); g.translate(x,y); g.scale(1, ry/rx); const q = g.createRadialGradient(0,0,0,0,0,rx); q.addColorStop(0, 'rgba(20,16,24,'+(a||0.4)+')'); q.addColorStop(1, 'rgba(20,16,24,0)'); g.fillStyle = q; g.fillRect(-rx,-rx,rx*2,rx*2); g.restore(); }
function halo(g, x, y, r, col, a){ const q = g.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0, rgbaC(col, a)); q.addColorStop(0.35, rgbaC(col, a*0.45)); q.addColorStop(1, rgbaC(col, 0)); g.fillStyle = q; g.fillRect(x-r,y-r,r*2,r*2); }
// cône de lumière : part TOUJOURS de l'ampoule (x,y) rendue par la lampe
function cone(g, x, y, x1, x2, y2, col, a){ const q = g.createLinearGradient(0,y,0,y2); q.addColorStop(0, rgbaC(col, a)); q.addColorStop(1, rgbaC(col, a*0.12)); g.fillStyle = q; g.beginPath(); g.moveTo(x-3,y); g.lineTo(x+3,y); g.lineTo(x2,y2); g.lineTo(x1,y2); g.closePath(); g.fill(); }

/* ---------- la page ---------- */
let INK_GRAIN = null;                                     // grain de papier torchon, multiplié sur toute la peinture
function inkPaperGrain(){ if (INK_GRAIN) return INK_GRAIN; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const k = c.getContext('2d'), im = k.createImageData(n, n), d = im.data; let sd = 5; const r = () => (sd = (sd*16807)%2147483647)/2147483647;
  const lo = []; for (let i=0;i<33*33;i++) lo.push(r()); const at = (x,y) => lo[(y%32)*33+(x%32)];
  for (let y=0;y<n;y++) for (let x=0;x<n;x++){ const fx = x/8, fy = y/8, ix = fx|0, iy = fy|0, u = fx-ix, v = fy-iy, b = lerp(lerp(at(ix,iy),at(ix+1,iy),u), lerp(at(ix,iy+1),at(ix+1,iy+1),u), v), q = 236 + b*14 - r()*15, o = (y*n+x)*4; d[o] = q; d[o+1] = q-1; d[o+2] = q-5; d[o+3] = 255; }
  k.putImageData(im, 0, 0); return (INK_GRAIN = c); }
const PLATE_CACHE = new Map();                            // clé|langue|échelle → canvas (5 au plus : ~1 cinématique)
function plateBake(g, key, paint, page){
  const z = Math.min(SETTINGS.quality==='low'? 2 : 4, Math.ceil(g.getTransform().a*2)/2) || 1, k = key+'|'+SETTINGS.lang+'|'+z; let c = PLATE_CACHE.get(k) || PLATE_CACHE.get(key+'|'+SETTINGS.lang+'|'+(z-0.5));   // un léger zoom (travelling) ne recuit pas la planche
 
  if (!c){ c = document.createElement('canvas'); c.width = Math.round(480*z); c.height = Math.round(270*z); const q = c.getContext('2d'); q.scale(z, z); q.lineJoin = q.lineCap = 'round';
    let s = 7; for (const ch of key) s = (s*31+ch.charCodeAt(0))%2147483647; inkSeed(s);
    if (page){ q.save(); const e = [], J = () => inkBet(-1.6, 1.6);                                               // la peinture s'arrête avant le bord de la page, à main levée
        for (let x=9;x<471;x+=11) e.push(x, 8+J()); for (let y=8;y<262;y+=11) e.push(471+J(), y); for (let x=471;x>9;x-=11) e.push(x, 262+J()); for (let y=262;y>8;y-=11) e.push(9+J(), y);
        inkTrace(q, e, true); q.fillStyle = '#efe6cf'; q.fill(); q.clip(); paint(q); q.restore();
        q.save(); q.globalCompositeOperation = 'multiply'; q.scale(0.5, 0.5); q.fillStyle = q.createPattern(inkPaperGrain(), 'repeat'); inkTrace(q, e.map(v => v*2), true); q.fill(); q.restore();
        pen(q, [9,8, 471,8, 471,262, 9,262], 1.5, ENCRE, { f:true, a:0.85 }); }
    else paint(q);
    for (const o of PLATE_CACHE.keys()){ if (PLATE_CACHE.size<5) break; PLATE_CACHE.delete(o); } }
  else PLATE_CACHE.delete(k);
  PLATE_CACHE.set(k, c); g.drawImage(c, 0, 0, 480, 270); }
function plateLayer(g, key, paint){ plateBake(g, key, paint, false); }
function plateOpen(g, w, h, t, key, paint){
  const sc = Math.min(w/480, h/270); g.drawImage(cinePaper(), 0, 0, w, h);
  g.save(); g.translate((w-480*sc)/2, (h-270*sc)/2); g.scale(sc, sc);
  if (t<1.5){ g.beginPath(); for (let i=0;i<6;i++){ const p = clamp((t+0.12-i*0.13)/0.75, 0, 1), e = 1-(1-p)*(1-p); if (e>0) (g.roundRect||g.rect).call(g, -30, i*45-6, 30+e*500, 57, 24); } g.clip(); }   // la page se peint, en six coups de brosse
  plateBake(g, key, paint, true); g.beginPath(); g.rect(9.8, 8.8, 460.4, 252.4); g.clip(); }

/* ---------- ciel, sol, lointains ---------- */
// ciel : dégradé + nuages d'aquarelle. o : { n:nuages, c:couleur des nuages, st:étoiles, y:bas du ciel, sy }
function ciel(g, haut, bas, o){ o = o||{}; const y1 = o.y||240, q = g.createLinearGradient(0,0,0,y1); q.addColorStop(0, haut); q.addColorStop(1, bas); g.fillStyle = q; g.fillRect(0,0,480,270);
  for (let i=0;i<16;i++){ const x = inkR()*480, y = inkR()*y1, r = inkBet(40,120), c = inkR()<0.5? haut : bas; halo(g, x, y, r, c, 0.35); }
  for (let i=0;i<(o.st||0);i++){ g.fillStyle = 'rgba(245,238,214,'+inkBet(0.35,0.95).toFixed(2)+')'; g.beginPath(); g.arc(inkR()*480, inkR()*y1*0.7, inkBet(0.4,1.1), 0, 6.283); g.fill(); }
  for (let i=0;i<(o.n||0);i++) nuage(g, inkBet(0,480), inkBet(o.cy||20, (o.cy||20)+(o.ch||60)), inkBet(50,110), o.c||'#f4ecd8', o.ca||0.5); }
function nuage(g, x, y, w, col, a){ const n = 6+(w/18|0); g.save(); g.globalAlpha *= a;
  for (let i=0;i<n;i++){ const u = i/(n-1)*2-1, r = w*0.16*(1.25-u*u)*inkBet(0.8,1.2), px = x+u*w*0.5, py = y-r*0.5, q = g.createRadialGradient(px,py-r*0.3,r*0.2,px,py,r*1.3); q.addColorStop(0, col); q.addColorStop(0.6, rgbaC(col,0.55)); q.addColorStop(1, rgbaC(col,0)); g.fillStyle = q; g.beginPath(); g.ellipse(px, py, r*1.4, r, 0, 0, 6.283); g.fill(); }
  g.restore(); }
// sol : lavis + matière. genre : 'pave' (pavés), 'terre', 'neige', 'planche' (parquet en fuite), 'dalle', 'eau', '' (lavis seul)
function sol(g, y, col, genre){ aqua(g, inkRect(-4, y, 488, 276-y), col, { sh:0.25 }); const H = 270-y;
  if (genre==='pave') for (let j=0, yy=y+3; yy<270; j++, yy+=3+j*1.5){ const w = 9+j*5; g.strokeStyle = rgbaC(ENCRE, 0.26); g.lineWidth = 0.7; for (let x=-w+(j%2)*w/2; x<480; x+=w){ if (inkR()<0.22) continue; g.beginPath(); g.moveTo(x, yy+1); g.quadraticCurveTo(x+w*0.5, yy-1.6-j*0.4, x+w*0.92, yy+1); g.stroke(); } }
  else if (genre==='planche' || genre==='dalle'){ for (let i=-14;i<=14;i++) pen(g, [240+i*26, y, 240+i*26*(1+H/46), 270], 0.7, ENCRE, { a:0.3 }); if (genre==='dalle') for (let k=1;k<5;k++) pen(g, [0, y+H*k*k/22, 480, y+H*k*k/22], 0.7, ENCRE, { a:0.3 }); }
  else if (genre==='terre') for (let i=0;i<70;i++){ const u = inkR(), yy = y+4+u*H, x = inkR()*480; pen(g, [x, yy, x+inkBet(5,20)*(0.5+u), yy+inkBet(-1,1)], 0.7, ENCRE, { a:0.28 }); }
  else if (genre==='neige') for (let i=0;i<26;i++){ const u = inkR(), yy = y+5+u*H, x = inkR()*480; pen(g, [x, yy, x+inkBet(12,40), yy+inkBet(-1.5,1.5)], 0.8, '#7f8fa6', { a:0.35 }); }
  else if (genre==='eau') for (let i=0;i<46;i++){ const u = inkR(), yy = y+3+u*H, x = inkR()*480, w = inkBet(8,30)*(0.5+u); pen(g, [x, yy, x+w*0.5, yy+1.2, x+w, yy], 0.8, inkR()<0.4? '#f4ecd8' : ENCRE, { s:true, a:0.4 }); } }
// chaîne de collines / silhouettes lointaines
function collines(g, y, amp, col, a, sd){ inkSeed(sd||31); const p = [-6, 270]; for (let x=-6;x<=490;x+=31) p.push(x, y-inkR()*amp); p.push(490, 270); aqua(g, p, col, { s:false, a:a||0.8, sh:0.15 }); }
function skyline(g, y, hmax, col, a, sd){ inkSeed(sd||17); const p = [-6, y+40]; let x = -6; while (x<486){ const w = inkBet(14,40), h = inkBet(hmax*0.35, hmax); p.push(x, y-h, x+w, y-h); x += w; } p.push(486, y+40); g.save(); g.globalAlpha = a||0.5; aqua(g, p, col, { sh:0, a:0.95, op:false }); g.restore(); }
// immeuble : façade + pan d'ombre + fenêtres ; o : { c,r:colonnes/rangées, lit:part des fenêtres allumées, toit:'cit'|'ant'|'pente', no:vrai=pas de fenêtre } ; renvoie les fenêtres [[x,y,w,h]…]
function immeuble(g, x, y, w, h, col, o){ o = o||{}; const top = y-h, W = [];
  bloc(g, inkRect(x, top, w, h), col, 1.5, { sh:0.4 }); aqua(g, inkRect(x+w*0.86, top, w*0.14, h), '#2a2430', { a:0.34, op:false, sh:0 }); pen(g, [x+w*0.86, top, x+w*0.86, y], 0.8, ENCRE, { a:0.6 });
  if (o.toit==='pente') bloc(g, [x-3,top, x+w*0.5,top-w*0.3, x+w+3,top], o.tc||'#7a4a3a', 1.4); else bloc(g, inkRect(x-2, top-4, w+4, 5), shade(col,0.75), 1);
  if (o.toit==='cit'){ pen(g, [x+w*0.25,top-4, x+w*0.25,top-12], 1); pen(g, [x+w*0.45,top-4, x+w*0.45,top-12], 1); bloc(g, inkRect(x+w*0.18, top-24, w*0.34, 13), '#7d6a52', 1.1); }
  if (o.toit==='ant'){ pen(g, [x+w*0.7,top-4, x+w*0.7,top-22], 1); pen(g, [x+w*0.58,top-18, x+w*0.82,top-18], 0.8); pen(g, [x+w*0.62,top-14, x+w*0.78,top-14], 0.8); }
  if (o.no) return W; const c = o.c||Math.max(2, w*0.8/13|0), r = o.r||Math.max(2, (h-12)/19|0), gx = w*0.8/c, gy = (h-(o.bas==null? 12 : o.bas)-(o.haut||0))/r;
  for (let j=0;j<r;j++) for (let i=0;i<c;i++){ const wx = x+w*0.04+gx*(i+0.24), wy = top+(o.haut||0)+7+gy*j, ww = gx*0.52, wh = Math.min(gy*0.62, ww*1.6), on = inkR()<(o.lit||0); W.push([wx,wy,ww,wh]);
    g.fillStyle = on? '#e8a53c' : '#3b3a44'; g.fillRect(wx, wy, ww, wh); if (on) halo(g, wx+ww/2, wy+wh/2, ww*2.2, '#e8a53c', 0.35);
    pen(g, [wx,wy, wx+ww,wy, wx+ww,wy+wh, wx,wy+wh], 0.8, ENCRE, { f:true }); pen(g, [wx-1,wy+wh+1, wx+ww+1,wy+wh+1], 0.9, ENCRE, { a:0.7 }); }
  return W; }

/* ---------- personnages ---------- */
const PALETTE_GENS = ['#5a6470','#7a5540','#66694e','#46566a','#8a6844','#604c50','#4f5a52','#6e5f56'];
// postures : hanche→genou→pied (l1, l2), épaule→coude→main (a1 devant, a2 derrière), en part de la taille
const POSES = {
  stand:{ l1:[.05,.47,.06,.25,.075,.02], l2:[-.05,.47,-.055,.25,-.075,.02], a1:[.11,.78,.16,.60,.13,.45], a2:[-.11,.78,-.16,.60,-.13,.45] },
  walk: { l1:[.04,.47,.12,.27,.15,.02],  l2:[-.04,.47,-.05,.25,-.17,.05],   a1:[.10,.78,.03,.61,.13,.50], a2:[-.10,.78,-.18,.62,-.12,.49] },
  fist: { l1:[.05,.47,.07,.25,.09,.02],  l2:[-.05,.47,-.06,.25,-.08,.02],   a1:[.11,.78,.23,.88,.20,1.08], a2:[-.11,.78,-.16,.60,-.13,.45] },
  arm:  { l1:[.05,.47,.06,.25,.075,.02], l2:[-.05,.47,-.055,.25,-.075,.02], a1:[.11,.78,.20,.92,.25,1.12], a2:[-.11,.78,-.16,.60,-.13,.45] },
  point:{ l1:[.05,.47,.08,.25,.10,.02],  l2:[-.05,.47,-.06,.25,-.09,.02],   a1:[.11,.78,.26,.78,.41,.82], a2:[-.11,.78,-.17,.60,-.10,.47] },
  mega: { l1:[.05,.47,.08,.25,.10,.02],  l2:[-.05,.47,-.06,.25,-.09,.02],   a1:[.11,.78,.27,.72,.24,.88], a2:[-.11,.78,-.24,.90,-.20,1.10] },
  hold: { l1:[.05,.47,.06,.25,.075,.02], l2:[-.05,.47,-.055,.25,-.075,.02], a1:[.11,.78,.17,.60,.29,.62], a2:[-.08,.78,.02,.60,.25,.58] },
  sit:  { l1:[.05,.30,.25,.30,.25,.02],  l2:[-.03,.30,.18,.29,.17,.02],     a1:[.09,.60,.15,.43,.27,.42], a2:[-.06,.60,.05,.42,.22,.40], dy:.17 } };
// personnage : pieds en (x,y), taille s. o : { pose, dir:±1, coat, pant, skin, hair, hat:'cap'|'bun'|'casque'|'beret'|'bonnet'|'capuche'|'cheveux'|'long', hatc,
//   scarf:couleur, dos:vrai (vu de dos), sil:couleur (silhouette pleine) }  → position de la main avant {hx,hy}
function perso(g, x, y, s, o){
  o = o||{}; const P = POSES[o.pose||'stand'], d = o.dir||1, sil = o.sil, dy = P.dy||0, lw = clamp(s*0.017, 0.5, 1.5), coat = sil||o.coat||'#5a6470', pant = sil||o.pant||'#3a3640', skin = sil||o.skin||'#d9b08a', hair = sil||o.hair||'#3a2a22';
  const X = u => x+d*u*s, Y = v => y-v*s, ink = sil||ENCRE, small = s<34;
  const fill = (pts, col, sm) => { g.fillStyle = col; inkTrace(g, pts, sm); g.fill(); if (!sil && !small){ g.save(); g.clip(); const [bx,by,bw,bh] = inkBox(pts); const q = g.createLinearGradient(bx,by,bx+bw,by+bh*0.3); q.addColorStop(0,'rgba(255,243,208,0.22)'); q.addColorStop(0.5,'rgba(255,243,208,0)'); q.addColorStop(1,'rgba(20,16,28,0.42)'); g.fillStyle = q; g.fillRect(bx,by,bw,bh); g.restore(); }
    if (!sil){ if (small){ g.strokeStyle = ENCRE; g.lineWidth = lw; g.stroke(); } else pen(g, pts, lw*1.25, ink, { f:true, s:sm }); } };
  const limb = (m, w0, w1, col) => { const [ax,ay,bx,by,cx,cy] = [X(m[0]),Y(m[1]),X(m[2]),Y(m[3]),X(m[4]),Y(m[5])], N = (px,py,qx,qy) => { const l = Math.hypot(qx-px,qy-py)||1; return [-(qy-py)/l,(qx-px)/l]; }, n1 = N(ax,ay,bx,by), n2 = N(bx,by,cx,cy), nm = [(n1[0]+n2[0])/2,(n1[1]+n2[1])/2], wm = (w0+w1)/2;
    fill([ax+n1[0]*w0,ay+n1[1]*w0, bx+nm[0]*wm,by+nm[1]*wm, cx+n2[0]*w1,cy+n2[1]*w1, cx-n2[0]*w1,cy-n2[1]*w1, bx-nm[0]*wm,by-nm[1]*wm, ax-n1[0]*w0,ay-n1[1]*w0], col); };
  const hand = m => { g.fillStyle = skin; g.beginPath(); g.arc(X(m[4]), Y(m[5]), s*0.034, 0, 6.283); g.fill(); if (!sil && s>24){ g.strokeStyle = ENCRE; g.lineWidth = lw; g.stroke(); } };
  const boot = m => { const fx = X(m[4]), fy = Y(m[5]); fill([fx-d*s*0.045,fy-s*0.05, fx+d*s*0.04,fy-s*0.05, fx+d*s*0.10,fy+s*0.005, fx+d*s*0.10,fy+s*0.022, fx-d*s*0.05,fy+s*0.022], sil||'#2a2320'); };
  if (!o.nolegs){ limb(P.l2, s*0.06, s*0.042, sil||shade(pant,0.8)); boot(P.l2); limb(P.l1, s*0.062, s*0.044, pant); boot(P.l1); }
  limb(P.a2, s*0.045, s*0.036, sil||shade(coat,0.8)); hand(P.a2);
  const b = v => Y(v-dy), hem = dy? .47 : .38;                                                           // manteau
  fill([X(-.05),b(.845), X(-.125),b(.80), X(-.14),b(.62), X(-.15),b(hem), X(0),b(hem-.015), X(.15),b(hem), X(.135),b(.62), X(.125),b(.80), X(.05),b(.845)], coat);
  if (!sil && !small && !o.dos){ pen(g, [X(.01),b(.82), X(.02),b(.6), X(.015),b(hem)], lw, ENCRE, { a:0.7 }); for (const v of [.7,.6,.5]) { g.fillStyle = ENCRE; g.beginPath(); g.arc(X(.04),b(v),lw*0.7,0,6.283); g.fill(); } }
  const hx = X(.012), hy = b(.922), rx = s*0.076, ry = s*0.094;
  if (o.hat==='long'){ fill([hx-rx*1.35,hy+ry*1.5, hx-rx*1.3,hy-ry*0.4, hx,hy-ry*1.3, hx+rx*1.3,hy-ry*0.4, hx+rx*1.35,hy+ry*1.5], hair, true); }
  if (o.hat==='bun'){ g.fillStyle = hair; g.beginPath(); g.arc(hx-d*rx*1.05, hy-ry*0.95, rx*0.62, 0, 6.283); g.fill(); if (!sil){ g.strokeStyle = ENCRE; g.lineWidth = lw; g.stroke(); } }
  fill([hx-d*rx*0.45,hy+ry*0.6, hx+d*rx*0.5,hy+ry*0.6, hx+d*rx*0.55,hy+ry*1.3, hx-d*rx*0.55,hy+ry*1.3], sil||shade(skin,0.85));   // cou
  fill(inkOval(hx, hy, rx, ry, 14), o.dos? hair : skin, true);
  if (!sil && !o.dos && s>=54){ g.fillStyle = ENCRE; for (const e of o.face? [-.45,.45] : [.15,.7]){ g.beginPath(); g.ellipse(hx+d*rx*e, hy-ry*0.02, s*0.006, s*0.009, 0, 0, 6.283); g.fill(); }
    pen(g, o.face? [hx,hy+ry*0.05, hx+d*rx*0.12,hy+ry*0.28] : [hx+d*rx*0.92,hy-ry*0.05, hx+d*rx*1.2,hy+ry*0.22, hx+d*rx*0.85,hy+ry*0.26], lw); pen(g, [hx+d*rx*(o.face? -.25 : .25),hy+ry*0.52, hx+d*rx*(o.face? .3 : .7),hy+ry*0.5], lw);
    if (o.lun) for (const e of o.face? [-.45,.45] : [.15,.7]){ g.strokeStyle = ENCRE; g.lineWidth = lw; g.beginPath(); g.arc(hx+d*rx*e, hy-ry*0.02, rx*0.32, 0, 6.283); g.stroke(); }
    if (o.mous){ fill([hx+d*rx*0.0,hy+ry*0.42, hx+d*rx*0.5,hy+ry*0.26, hx+d*rx*1.05,hy+ry*0.44, hx+d*rx*0.5,hy+ry*0.55], o.mous, true); } }
  const hc = sil||o.hatc||'#2c3440', cal = (k) => [hx-rx*1.08,hy-ry*0.25, hx-rx*0.95,hy-ry*0.95*k, hx,hy-ry*1.28*k, hx+rx*0.95,hy-ry*0.95*k, hx+rx*1.08,hy-ry*0.25];   // calotte
  if (o.hat==='cap'){ fill(cal(0.95), hc, false); fill([hx+d*rx*0.5,hy-ry*0.42, hx+d*rx*1.75,hy-ry*0.18, hx+d*rx*1.7,hy-ry*0.05, hx+d*rx*0.5,hy-ry*0.2], hc); }
  else if (o.hat==='casque'){ fill(cal(1.05), sil||o.hatc||'#e9e4d4', true); fill([hx-rx*1.35,hy-ry*0.32, hx+rx*1.35,hy-ry*0.32, hx+rx*1.35,hy-ry*0.16, hx-rx*1.35,hy-ry*0.16], sil||o.hatc||'#e9e4d4'); }
  else if (o.hat==='beret'){ fill([hx-rx*1.5,hy-ry*0.5, hx-rx*0.7,hy-ry*1.2, hx+rx*0.6,hy-ry*1.15, hx+rx*1.15,hy-ry*0.45, hx,hy-ry*0.38], hc, true); }
  else if (o.hat==='bonnet'){ fill(cal(1.1), hc, true); fill([hx-rx*1.12,hy-ry*0.5, hx+rx*1.12,hy-ry*0.5, hx+rx*1.12,hy-ry*0.18, hx-rx*1.12,hy-ry*0.18], sil||shade(hc,1.25)); }
  else if (o.hat==='capuche'){ fill([hx-d*rx*1.4,hy+ry*1.2, hx-d*rx*1.45,hy-ry*0.3, hx-d*rx*0.4,hy-ry*1.4, hx+d*rx*0.7,hy-ry*1.0, hx+d*rx*0.25,hy-ry*0.5, hx-d*rx*0.1,hy+ry*1.1], coat, true); }
  else if (!o.dos) fill([hx-d*rx*1.05,hy+ry*0.35, hx-d*rx*1.1,hy-ry*0.5, hx-d*rx*0.3,hy-ry*1.18, hx+d*rx*0.75,hy-ry*0.95, hx+d*rx*0.85,hy-ry*0.45, hx-d*rx*0.2,hy-ry*0.45, hx-d*rx*0.55,hy+ry*0.1], hair, true);
  if (o.radio && !sil){ g.strokeStyle = ENCRE; g.lineWidth = s*0.022; g.beginPath(); g.arc(hx, hy-ry*0.1, rx*1.18, 3.5, 5.95); g.stroke(); fill(inkRect(hx-d*rx*0.55-rx*0.28,hy-ry*0.35,rx*0.56,ry*0.75), '#2a2a2e'); pen(g, [hx-d*rx*0.4,hy+ry*0.3, hx+d*rx*0.3,hy+ry*0.85, hx+d*rx*1.0,hy+ry*0.75], lw*1.3); }
  if (o.scarf) fill(o.dos? [X(-.09),b(.86), X(.09),b(.86), X(.1),b(.80), X(.03),b(.79), X(.05),b(.70), X(-.01),b(.71), X(-.02),b(.79), X(-.1),b(.80)] : [X(-.085),b(.86), X(.085),b(.86), X(.095),b(.81), X(.02),b(.72), X(-.09),b(.80)], sil||o.scarf);   // de dos : le nœud, pas la pointe
  const ha = o.lever==null? P.a1 : P.a1.map((v,i) => lerp(POSES.stand.a1[i], v, o.lever)), a1 = dy? ha : ha;                     // bras avant (o.lever 0..1 : geste en cours)
  limb(a1, s*0.047, s*0.037, coat); hand(a1);
  return { hx:X(a1[4]), hy:Y(a1[5]), tx:hx, ty:hy }; }
// SOL, toujours la même : chignon gris, lunettes rondes, foulard rouge, vareuse verte ; o.radio : casque radio
const solPerso = (g, x, y, s, o) => perso(g, x, y, s, Object.assign({ coat:'#5c6a52', pant:'#3d3a40', skin:'#e2c4a2', hair:'#b9b4ac', hat:'bun', scarf:'#c42a1c', lun:true }, o));
const madoPerso = (g, x, y, s, o) => perso(g, x, y, s, Object.assign({ coat:'#46607e', pant:'#3a3640', skin:'#c99a70', hair:'#2a1e18', hat:'cap', hatc:'#2c3440', scarf:'#c42a1c' }, o));
const inesPerso = (g, x, y, s, o) => perso(g, x, y, s, Object.assign({ coat:'#cf9a3e', pant:'#4a4a50', skin:'#e2c4a2', hat:'casque', hatc:'#f1ede2', lun:true }, o));
const anselmePerso = (g, x, y, s, o) => perso(g, x, y, s, Object.assign({ coat:'#5d6068', pant:'#3a3640', skin:'#d9b393', hat:'cap', hatc:'#2c3440', mous:'#f1eee6', scarf:'#8a7c5e' }, o));
// passant tiré au sort (vêtements, coiffure) : la même graine redonne la même personne
function passant(g, x, y, s, sd, o){ const keep = INK_SD; inkSeed(sd*7919+13); inkR(); const p = PALETTE_GENS, sk = ['#e2c4a2','#c99a70','#8a5c40','#d9b393'], ht = ['cap','bonnet','cheveux','cheveux','long','beret','bun','casque'];
  const q = Object.assign({ coat:p[inkR()*p.length|0], pant:['#3a3640','#45413a','#33404e'][inkR()*3|0], skin:sk[inkR()*4|0], hair:['#2a1e18','#5a4030','#8a7a68','#1f1b17'][inkR()*4|0], hat:ht[inkR()*ht.length|0], hatc:['#2c3440','#6a3a32','#4a5240'][inkR()*3|0] }, o); if (q.hat==='casque' && !(o&&o.hatc)) q.hatc = '#d8b23c'; const r = perso(g, x, y, s, q); inkSeed(keep); return r; }
// drapeau rouge au vent : (x,y) = bas de la hampe
function drapeau(g, x, y, h, w, t, col){ inkSeed(5); pen(g, [x,y, x,y-h], Math.max(1.2, h*0.02)); const q = [], n = 8, k = w*0.62; for (let i=0;i<=n;i++) q.push(x+w*i/n, y-h+Math.sin(i*0.9-t*4)*w*0.05*i/n*1.6); for (let i=n;i>=0;i--) q.push(x+w*i/n, y-h+k+Math.sin(i*0.9-t*4+0.3)*w*0.05*i/n*1.6);
  g.fillStyle = col||'#c42a1c'; inkTrace(g, q); g.fill(); g.save(); g.clip(); for (let i=1;i<4;i++){ const fx = x+w*((i/3.4 + t*0.2)%1), q2 = g.createLinearGradient(fx-w*0.14,0,fx+w*0.14,0); q2.addColorStop(0,'rgba(40,6,10,0)'); q2.addColorStop(0.5,'rgba(40,6,10,0.28)'); q2.addColorStop(1,'rgba(40,6,10,0)'); g.fillStyle = q2; g.fillRect(fx-w*0.14, y-h-6, w*0.28, k+14); } g.restore(); g.strokeStyle = ENCRE; g.lineWidth = 1; inkTrace(g, q); g.stroke(); }

/* ---------- objets du récit (une seule version de chacun) ---------- */
const plateText = (g, s, x, y, px, col, maxW, al, rot) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.fillStyle = col||ENCRE; g.textAlign = al||'center'; g.textBaseline = 'middle'; let p = px; do { g.font = '700 '+p+'px "Courier New",monospace'; p -= 0.5; } while (maxW && p>4 && g.measureText(s).width>maxW); g.fillText(s, 0, 0); g.restore(); };
// lampe d'architecte : pied en (x,y), penchée vers dir ; renvoie l'ampoule {x,y} d'où part le cône
function lampeBureau(g, x, y, s, dir){ const d = dir||1; bloc(g, inkOval(x, y-s*0.03, s*0.16, s*0.05), '#3a3c42', 1.2, { s:true }); pen(g, [x,y-s*0.05, x-d*s*0.16,y-s*0.52], s*0.04); pen(g, [x-d*s*0.16,y-s*0.52, x+d*s*0.24,y-s*0.86], s*0.04); g.fillStyle = ENCRE; g.beginPath(); g.arc(x-d*s*0.16, y-s*0.52, s*0.035, 0, 6.283); g.fill();
  const bx = x+d*s*0.36, by = y-s*0.68; bloc(g, [x+d*s*0.18,y-s*0.92, x+d*s*0.32,y-s*0.92, x+d*s*0.54,y-s*0.70, x+d*s*0.18,y-s*0.66], '#4a5a50', 1.4); g.fillStyle = '#fff0b8'; g.beginPath(); g.ellipse(bx, by, s*0.12, s*0.035, -0.08*d, 0, 6.283); g.fill(); return { x:bx, y:by }; }
// ampoule nue au bout de son fil
function ampoule(g, x, y, r){ pen(g, [x,0, x,y-r*1.6], 1.1); bloc(g, inkRect(x-r*0.42, y-r*1.7, r*0.84, r*0.8), '#4a4640', 0.9); g.fillStyle = '#fff2bf'; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.strokeStyle = ENCRE; g.lineWidth = 1; g.stroke(); return { x, y:y+r*0.4 }; }
// le poste de Sol : émetteur-récepteur de campagne vert, cadran, grille, antenne ; (x,y) = coin bas gauche, w = largeur ; renvoie le bout d'antenne
function posteRadio(g, x, y, w, o){ o = o||{}; const h = w*0.58; if (!o.noant){ pen(g, [x+w*0.9,y-h, x+w*0.99,y-h*2.05], w*0.014+0.6); g.fillStyle = ENCRE; g.beginPath(); g.arc(x+w*0.99, y-h*2.05, w*0.013+0.6, 0, 6.283); g.fill(); }
  bloc(g, inkRect(x, y-h, w, h), '#6f7f62', Math.max(1.2, w*0.014)); bloc(g, [x+w*0.3,y-h, x+w*0.34,y-h*1.12, x+w*0.62,y-h*1.12, x+w*0.66,y-h], '#5a6650', 1, { op:false }); bloc(g, inkRect(x+w*0.04, y-h*0.92, w*0.92, h*0.84), '#8c9a78', 0.9);
  bloc(g, inkOval(x+w*0.24, y-h*0.55, w*0.14, w*0.14), '#f2e6bd', 1.2, { s:true, sh:0.2 }); for (let i=0;i<9;i++){ const a = 2.6+i*0.46; pen(g, [x+w*0.24+Math.cos(a)*w*0.1,y-h*0.55+Math.sin(a)*w*0.1, x+w*0.24+Math.cos(a)*w*0.125,y-h*0.55+Math.sin(a)*w*0.125], 0.8); } pen(g, [x+w*0.24,y-h*0.55, x+w*0.31,y-h*0.72], 1.2, '#c42a1c');
  for (let i=0;i<6;i++) pen(g, [x+w*0.46,y-h*(0.82-i*0.075), x+w*0.72,y-h*(0.82-i*0.075)], 1, ENCRE, { a:0.75 }); for (const [u,v,r] of [[.84,.72,.045],[.84,.46,.045],[.52,.22,.035],[.64,.22,.035],[.12,.18,.02],[.2,.18,.02]]) bloc(g, inkOval(x+w*u, y-h*v, w*r, w*r, 10), '#2f3230', 0.9, { s:true });
  return { x:x+w*0.99, y:y-h*2.05 }; }
// drone d'Omnicorp vu de face — voir inkDrone (16c) ; ondes rouges d'une antenne amie, bleues de la machine
function ondes(g, x, y, t, col, n, r0){ for (let i=0;i<(n||3);i++){ const r = (t*0.45+i/(n||3))%1; g.strokeStyle = rgbaC(col||'#c42a1c', 0.75*(1-r)); g.lineWidth = 1.8*(1-r*0.5); for (const s of [0, Math.PI]){ g.beginPath(); g.arc(x, y, (r0||5)+r*26, s-0.62, s+0.62); g.stroke(); } } }
// LA CITADELLE : une coque posée comme un couvercle, une tour sombre à traits pâles, un anneau vide au sommet. (x,y) = milieu au sol ; r = demi-largeur
// o : { cut:vrai = câbles coupés, éteinte, lit:0..1 }
function citadelle(g, x, y, r, o){ o = o||{}; const lit = o.lit==null? 1 : o.lit, H = r*0.52, tx = x, tb = y-H*0.93, th = r*1.18, w0 = r*0.15, w1 = r*0.085, D = u => [x-r*Math.cos(u), y-H*Math.sin(u)], pale = lit? '#cfe2ea' : '#5f6068';
  bloc(g, [tx-w0,tb, tx-w1,tb-th, tx+w1,tb-th, tx+w0,tb], '#4a464e', Math.max(1.2, r*0.012), { sh:0.8 });                                     // la tour
  for (let i=1;i<11;i++){ const v = i/11.5, yy = tb-th*v, ww = lerp(w0,w1,v)*0.62; pen(g, [tx-ww,yy, tx+ww*0.7,yy], Math.max(0.8, r*0.012), pale, { a:lit? 0.95 : 0.6 }); }
  g.strokeStyle = ENCRE; g.lineWidth = Math.max(1.6, r*0.035); g.beginPath(); g.arc(tx, tb-th-r*0.1, r*0.085, 0, 6.283); g.stroke(); if (lit){ g.strokeStyle = '#7fb4cf'; g.lineWidth = Math.max(0.7, r*0.012); g.beginPath(); g.arc(tx, tb-th-r*0.1, r*0.085, 0, 6.283); g.stroke(); }   // l'anneau vide de « nous »
  const p = [x-r,y]; for (let i=1;i<20;i++) p.push(...D(i*Math.PI/20)); p.push(x+r,y); bloc(g, p, '#6b666c', Math.max(1.4, r*0.016), { sh:0.95, h:Math.max(3.4, r*0.05), ha:0.16 });   // la coque
  for (const k of [0.36,0.7]){ const q = []; for (let i=0;i<=14;i++){ const u = Math.asin(k)+(Math.PI-2*Math.asin(k))*i/14; q.push(x-r*Math.cos(u), y-H*k - Math.sin(Math.PI*i/14)*H*0.045); } pen(g, q, Math.max(0.7, r*0.008), ENCRE, { a:0.65 }); }
  for (let i=-3;i<=3;i++) if (i){ const q = []; for (let j=0;j<=8;j++){ const v = j/8*1.35; q.push(x+r*Math.sin(i*0.36)*Math.cos(v), y-H*Math.sin(v)); } pen(g, q, Math.max(0.7, r*0.007), ENCRE, { s:true, a:0.5 }); }
  for (let i=-7;i<=7;i++) if (Math.abs(i)>1){ g.fillStyle = pale; g.globalAlpha = lit? 0.9 : 0.5; g.fillRect(x+i*r*0.105-r*0.02, y-H*0.24, r*0.04, r*0.018); g.globalAlpha = 1; }
  bloc(g, [x-r*0.11,y, x-r*0.11,y-H*0.4, x+r*0.11,y-H*0.4, x+r*0.11,y], '#2c2a30', Math.max(1, r*0.01)); pen(g, [x,y, x,y-H*0.4], Math.max(0.8, r*0.01), lit? '#7fb4cf' : '#77747a');   // la porte
  return { px:x, py:y, top:tb-th, tx, tb }; }
// centre de calcul d'Omnicorp : halles basses, trois tours de refroidissement (panaches animés par la planche) ; (x,y) = coin bas gauche, w largeur ; renvoie les bouches
function centreCalcul(g, x, y, w, o){ o = o||{}; const h = w*0.2, out = [];
  for (const u of [0.2,0.5,0.8]){ const cx = x+w*u, b = w*0.095, th = w*0.24, c = w*0.062, q = [cx-b,y-h, cx-c,y-h-th*0.62, cx-c*1.14,y-h-th, cx+c*1.14,y-h-th, cx+c,y-h-th*0.62, cx+b,y-h]; bloc(g, q, '#bcb3a2', 1.4, { h:4, ha:0.2 }); bloc(g, inkOval(cx, y-h-th, c*1.14, c*0.28), '#5c564e', 1, { s:true }); out.push([cx, y-h-th]); }
  bloc(g, inkRect(x, y-h, w, h), '#8d8f94', 1.8); bloc(g, inkRect(x-3, y-h-5, w+6, 7), '#6d6f75', 1.2); for (let i=0;i<16;i++){ const vx = x+w*0.03+i*w*0.0605; if (o.nom && i>3 && i<12) continue; bloc(g, inkRect(vx, y-h*0.62, w*0.036, h*0.42), '#4c5058', 0.8, { sh:0.2 }); for (let k=1;k<4;k++) pen(g, [vx+1,y-h*(0.62-k*0.1), vx+w*0.034,y-h*(0.62-k*0.1)], 0.6, '#8fb0bd', { a:0.8 }); }
  if (o.nom){ bloc(g, inkRect(x+w*0.27, y-h*0.74, w*0.46, h*0.5), '#e4dcc6', 1.2, { sh:0.15 }); plateText(g, o.nom, x+w*0.5, y-h*0.48, w*0.034+3, ENCRE, w*0.43); }
  return out; }
function panache(g, x, y, t, r, col, a){ for (let i=0;i<6;i++){ const k = (t*0.09+i/6)%1, q = g.createRadialGradient(x+k*k*r*3.4, y-k*r*3.2, 0, x+k*k*r*3.4, y-k*r*3.2, r*(0.7+k*1.5)); q.addColorStop(0, rgbaC(col, a*(1-k))); q.addColorStop(1, rgbaC(col, 0)); g.fillStyle = q; g.fillRect(x-r*4, y-r*7, r*12, r*8); } }
// chevalement de mine (Sainte-Barbe) : (x,y) = pied gauche→droite centré, h = hauteur
function chevalement(g, x, y, h, o){ o = o||{}; const w = h*0.34, c = o.col||'#5b5048'; pen(g, [x+w*0.35,y-h*0.86, x+w*1.7,y], h*0.022, c); pen(g, [x+w*0.1,y-h*0.7, x+w*1.35,y], h*0.016, c); for (const u of [0.25,0.5,0.75]) pen(g, [lerp(x+w*0.35,x+w*1.7,u), y-h*0.86*(1-u), lerp(x+w*0.1,x+w*1.35,u), y-h*0.7*(1-u)], h*0.01, c);
  for (const q of [-1,1]) pen(g, [x+q*w*0.5,y, x+q*w*0.24,y-h*0.86], h*0.024, c); for (let i=0;i<5;i++){ const a = i/5.6, b = (i+1)/5.6, W = v => lerp(0.5,0.24,v/0.98)*w; pen(g, [x-W(b),y-h*0.86*b, x+W(b),y-h*0.86*b], h*0.012, c); pen(g, [x-W(a),y-h*0.86*a, x+W(b),y-h*0.86*b], h*0.009, c); pen(g, [x+W(a),y-h*0.86*a, x-W(b),y-h*0.86*b], h*0.009, c); }
  bloc(g, [x-w*0.36,y-h*0.86, x+w*0.36,y-h*0.86, x+w*0.3,y-h*0.8, x-w*0.3,y-h*0.8], c, 1); const r = h*0.085; for (const q of [-0.5,0.5]){ const cx = x+q*w*0.42, cy = y-h*0.86-r; g.strokeStyle = ENCRE; g.lineWidth = Math.max(1, h*0.014); g.beginPath(); g.arc(cx, cy, r, 0, 6.283); g.stroke(); for (let k=0;k<4;k++) pen(g, [cx-Math.cos(k*0.785)*r,cy-Math.sin(k*0.785)*r, cx+Math.cos(k*0.785)*r,cy+Math.sin(k*0.785)*r], 0.8); }
  if (o.neige){ bloc(g, [x-w*0.38,y-h*0.86, x-w*0.2,y-h*0.885, x+w*0.2,y-h*0.885, x+w*0.38,y-h*0.86], '#f3f2ee', 0.7, { sh:0.1 }); } }
// pylône radio haubané : pied (x,y), hauteur h ; renvoie le sommet
function pyloneRadio(g, x, y, h, o){ o = o||{}; const w = h*0.045; if (!o.nohaub) for (const [q,v] of [[-.5,.92],[-.3,.6],[.3,.6],[.5,.92]]) pen(g, [x,y-h*v, x+q*h,y], 0.8, ENCRE, { a:0.7 });
  pen(g, [x-w,y, x-w*0.6,y-h], Math.max(1.2,h*0.012)); pen(g, [x+w,y, x+w*0.6,y-h], Math.max(1.2,h*0.012)); const n = 13; for (let i=0;i<n;i++){ const a = i/n, b = (i+1)/n, W = v => lerp(w,w*0.6,v), k = i%2? 1 : -1; pen(g, [x-k*W(a),y-h*a, x+k*W(b),y-h*b], 0.9); pen(g, [x-W(b),y-h*b, x+W(b),y-h*b], 0.7); }
  pen(g, [x,y-h, x,y-h*1.1], 1.4); return { x, y:y-h*1.1 }; }
// machine d'Omnicorp / G·P·T, à l'image du « bot » du jeu : tête carrée à œil unique, antenne, plastron rayé. (x,y) pieds, s taille ; o.off : éteinte
function machine(g, x, y, s, o){ o = o||{}; const d = o.dir||1, c = o.col||'#8a979c', lw = Math.max(0.8, s*0.016); const J = (a) => a.map((v,i) => i%2? y-v*s : x+d*v*s);
  for (const q of [-1,1]){ pen(g, J([q*.07,.42, q*.10+.04,.24, q*.09,.05]), s*0.07, '#3a3f45'); bloc(g, J([q*.09-.07,.06, q*.09+.08,.06, q*.09+.11,0, q*.09-.08,0]), '#5d666b', lw); }
  const slump = o.off? .05 : 0; pen(g, J([-.17,.70-slump, -.24,.52-slump, -.20,.34-slump]), s*0.06, '#4c555b'); bloc(g, J([-.17,.76-slump, .17,.76-slump, .15,.42, -.15,.42]), c, lw*1.4); pen(g, J([.17,.70-slump, .23,.52-slump, .20,.32-slump]), s*0.06, '#5d676d');
  bloc(g, J([-.15,.48, .15,.48, .15,.42, -.15,.42]), '#d3a53a', lw, { sh:0.2 }); for (let i=0;i<4;i++) pen(g, J([-.13+i*.08,.42, -.09+i*.08,.48]), s*0.02);
  bloc(g, J([-.12+slump,.99-slump*1.4, .12+slump,1.0-slump*2, .12+slump,.80-slump*1.6, -.12+slump,.79-slump]), c, lw*1.3); pen(g, J([-.06,.99-slump, -.06,1.08-slump]), lw*1.3); g.fillStyle = o.off? '#4b2a26' : '#c42a1c'; g.beginPath(); g.arc(x-d*.06*s, y-(1.09-slump)*s, s*0.018, 0, 6.283); g.fill();
  const ex = x+d*(.04+slump)*s, ey = y-(.90-slump*1.6)*s; bloc(g, inkOval(ex, ey, s*0.055, s*0.055, 12), '#23272b', lw, { s:true }); g.fillStyle = o.off? '#41484c' : '#8fd0ea'; g.beginPath(); g.arc(ex, ey, s*0.03, 0, 6.283); g.fill(); return { ex, ey }; }

/* ---------- LA TABLE DE SOL, vue de dessus : le carnet, le bipeur, le crayon rouge ----------
   o : { nuit, extra(q) } — la même table dans les cinq carnets ; seul change ce qui traîne dessus. */
const BIP = { x:322, y:142, w:168, h:104, r:0.10 };                                      // le bipeur, posé sur la page de droite
function bureau(g, o){ o = o||{};
  aqua(g, inkRect(0,0,480,270), '#8a6648', { sh:0.35 }); for (let i=0;i<6;i++){ const yy = 26+i*46+inkBet(-3,3); pen(g, [0,yy, 160,yy+inkBet(-1,1), 480,yy+inkBet(-2,2)], 1.3, ENCRE, { a:0.55 }); for (let k=0;k<6;k++){ const x = inkR()*430, y = yy+inkBet(6,38); pen(g, [x,y, x+inkBet(20,40),y+inkBet(-2,2), x+inkBet(50,110),y], 0.6, '#3a2415', { s:true, a:0.4 }); } }
  if (o.sous) o.sous(g);
  g.save(); g.translate(238, 140); g.rotate(-0.045); ombre(g, 6, 12, 190, 116, 0.55);                                                      // le carnet ouvert
  bloc(g, inkRect(-176,-98,352,200), '#5a2f28', 1.6); for (const q of [-1,1]){ bloc(g, [0,-94, q*170,-91, q*171,93, 0,97], '#f1e7cd', 1.3, { sh:q>0? 0.18 : 0.1 }); for (let i=0;i<10;i++) pen(g, [q*12,-74+i*17, q*158,-73+i*17], 0.5, '#6f86a6', { a:0.5 }); }
  const gr = g.createLinearGradient(-22,0,22,0); gr.addColorStop(0,'rgba(40,24,14,0)'); gr.addColorStop(0.5,'rgba(40,24,14,0.4)'); gr.addColorStop(1,'rgba(40,24,14,0)'); g.fillStyle = gr; g.fillRect(-22,-93,44,188); pen(g, [0,-94, 0,97], 1.4);
  for (let i=0;i<(o.lignes==null? 8 : o.lignes);i++){ let x = -156; const yy = -78+i*17, end = -20-inkR()*(i%3===2? 70 : 12); while (x<end){ const w = inkBet(7,22), p = []; for (let k=0;k<=w/2;k++) p.push(x+k*2, yy+Math.sin(k*2.1+i)*1.7*inkBet(0.5,1.2)); pen(g, p, 0.8, '#2a2a44', { s:true, a:0.85 }); x += w+5; } }   // l'écriture de Sol
  g.restore();
  if (o.extra) o.extra(g);
  g.save(); g.translate(BIP.x, BIP.y); g.rotate(BIP.r); ombre(g, 7, 10, BIP.w*0.6, BIP.h*0.62, 0.65); const w = BIP.w, h = BIP.h;           // le bipeur
  bloc(g, [-w/2+8,-h/2, w/2-8,-h/2, w/2,-h/2+8, w/2,h/2-10, w/2-10,h/2, -w/2+10,h/2, -w/2,h/2-10, -w/2,-h/2+8], '#2d3437', 2, { sh:0.7 }); bloc(g, inkRect(-w/2+13,-h/2+12,w-26,h*0.5), '#141a1a', 1.2, { sh:0 });
  for (const [u,c] of [[-0.3,'#5a6568'],[-0.08,'#5a6568'],[0.14,'#7a3a32']]) bloc(g, [u*w-13,h*0.27, u*w+13,h*0.27, u*w+13,h*0.38, u*w-13,h*0.38], c, 1); g.restore(); }
// ce que l'animation pose sur le bipeur : l'écran (allumé ou non), le texte, le voyant ; o : { on, led, blink }
function bipeur(g, t, txt, o){ o = o||{}; const on = o.on!==false, w = BIP.w, h = BIP.h, vib = o.vib? Math.sin(t*70)*0.7*Math.max(0, Math.sin(t*2.4)) : 0; g.save(); g.translate(BIP.x+vib, BIP.y); g.rotate(BIP.r);
  g.fillStyle = on? '#a9c9a0' : '#2c3a30'; g.fillRect(-w/2+16,-h/2+15,w-32,h*0.5-6); if (on){ g.fillStyle = 'rgba(20,40,24,0.08)'; for (let y=-h/2+16;y<-h/2+h*0.5+8;y+=2.4) g.fillRect(-w/2+16,y,w-32,0.9); if (txt){ const L = String(txt).split('|'); L.forEach((l,i) => plateText(g, l, 0, -h/2+15+(h*0.5-6)*(i+0.5)/L.length+0.5, L.length>1? 16 : 27, '#17261a', w-42)); } }
  const lx = w*0.38, ly = h*0.325; g.fillStyle = o.led? '#4fb0e6' : '#1b3a4c'; g.beginPath(); g.arc(lx, ly, 3.4, 0, 6.283); g.fill(); g.strokeStyle = ENCRE; g.lineWidth = 1; g.stroke(); if (o.led) halo(g, lx, ly, 18, '#4fb0e6', 0.6);
  g.restore(); if (on) halo(g, BIP.x, BIP.y-24, 120, '#b8dca8', 0.16);
  if (o.vib) for (const q of [-1,1]) for (let i=0;i<3;i++){ const a = Math.max(0, Math.sin(t*2.4))*(0.8-i*0.22); if (a<=0) continue; g.strokeStyle = 'rgba(11,111,168,'+a.toFixed(2)+')'; g.lineWidth = 2; g.beginPath(); g.arc(BIP.x+q*(w*0.36+i*7), BIP.y+q*4, h*0.42, q>0? -0.5 : Math.PI-0.5, q>0? 0.6 : Math.PI+0.6); g.stroke(); } }
// crayon rouge de Sol, posé en (x,y), angle a
function crayon(g, x, y, l, a){ g.save(); g.translate(x,y); g.rotate(a); ombre(g, l/2+2, 4, l*0.55, 5, 0.4); bloc(g, inkRect(0,-3,l*0.84,6), '#c42a1c', 1, { sh:0.3 }); bloc(g, [l*0.84,-3, l,0, l*0.84,3], '#ecd9b0', 1); g.fillStyle = '#c42a1c'; g.beginPath(); g.moveTo(l*0.95,-1); g.lineTo(l,0); g.lineTo(l*0.95,1); g.fill(); bloc(g, inkRect(-5,-3,5,6), '#c9b48a', 0.8); g.restore(); }
function tasse(g, x, y, r, col){ ombre(g, x+4, y+5, r*1.3, r*1.2, 0.5); g.strokeStyle = ENCRE; g.lineWidth = r*0.34; g.beginPath(); g.arc(x+r*1.05, y, r*0.42, 0, 6.283); g.stroke(); g.strokeStyle = '#d9d2c0'; g.lineWidth = r*0.2; g.stroke(); bloc(g, inkOval(x,y,r,r), '#d9d2c0', 1.4, { s:true }); bloc(g, inkOval(x,y,r*0.78,r*0.78), col||'#4a2f1e', 1, { s:true, sh:0.3 }); }

/* ---------- LA CUISINE DES TANNEURS : le même robinet avant (M1, ouverture) et après (M1, victoire) ---------- */
function cuisine(g, apres){
  aqua(g, inkRect(0,0,480,270), apres? '#e2cf9e' : '#a9aca4', { sh:0.3 });
  for (let y=96;y<196;y+=20) for (let x=20+((y/20|0)%2)*0;x<300;x+=26) bloc(g, inkRect(x,y,26,20), apres? '#efe3c2' : '#c6c9c0', 0.6, { sh:0.12, ia:0.5 });                                     // carrelage
  g.save(); bloc(g, inkRect(322,26,112,92), apres? '#f6dd9a' : '#4d5a70', 2); for (let i=0;i<5;i++){ inkSeed(40+i); const bh = 24+inkR()*34; aqua(g, inkRect(324+i*22,116-bh,22,bh), apres? '#b99a6a' : '#2c3344', { sh:0.2 }); } if (apres) halo(g, 398, 52, 46, '#fff2b8', 0.9); pen(g, [378,26, 378,118], 2); pen(g, [322,72, 434,72], 1.4); bloc(g, inkRect(316,118,124,7), '#8a6a4a', 1.4); g.restore();   // la fenêtre : la rue
  bloc(g, inkRect(-6,196,320,12), '#c9c2ae', 1.6); bloc(g, inkRect(-6,208,320,64), '#7d6a52', 1.4); for (const x of [96,206]) { pen(g, [x,210, x,270], 1.2); g.fillStyle = ENCRE; g.beginPath(); g.arc(x-9,232,2.2,0,6.283); g.fill(); }     // l'évier et son meuble
  bloc(g, [138,196, 284,196, 272,214, 150,214], '#e6e0cf', 1.6); hach(g, [138,196, 284,196, 272,214, 150,214], 4, 0.35);
  const tuyau = '#8b8f94', T = (p,w) => { pen(g, p, w+2.4, ENCRE, { s:false }); pen(g, p, w, tuyau); pen(g, p.map((v,i) => i%2? v-w*0.2 : v), w*0.2, '#dfe3e2', { a:0.8 }); };
  if (!apres) T([344,176, 312,176, 312,124, 262,124], 6);                                                                     // le tuyau passe PAR le compteur
  else T([300,206, 300,124, 262,124], 6);                                                                                      // … ou plus : on l'a raccordé au mur
  { const c = inkSpline([252,110, 252,92, 246,80, 231,74, 216,80, 210,92, 210,110], true).flat(); pen(g, c, 12.4, ENCRE); pen(g, c, 9.4, tuyau); pen(g, c.map((v,i) => i%2? v-1.6 : v-1.2), 2.2, '#e9ecea', { a:0.85 }); }   // le col de cygne
  bloc(g, inkRect(240,106,24,30), '#7b8086', 1.5); bloc(g, inkRect(203,107,14,10), '#b3b7b8', 1.3); bloc(g, inkOval(252,121,9,9), '#b8402e', 1.3, { s:true }); for (let k=0;k<4;k++) pen(g, [252,121, 252+Math.cos(k*1.57+0.6)*8,121+Math.sin(k*1.57+0.6)*8], 1); // la manette
  // la vaisselle : sèche avant, mouillée après
  bloc(g, [30,196, 26,166, 74,166, 70,196], '#7c8a86', 1.3); pen(g, [74,172, 92,168], 3); bloc(g, inkOval(50,166,24,5), '#4f5a58', 1, { s:true }); bloc(g, inkRect(104,150,18,46), '#cfd8cf', 1.2); bloc(g, inkRect(109,141,8,9), '#cfd8cf', 1); if (apres) aqua(g, inkRect(106,160,14,35), '#7fa6b6', { a:0.8, op:false }); }
// le compteur « intelligent » : (x,y) = coin haut gauche ; a = rotation ; mort : écran noir fêlé
function compteur(g, x, y, a, score, regie, mort){ g.save(); g.translate(x, y); g.rotate(a||0); ombre(g, 58, 62, 66, 62, 0.35); bloc(g, inkRect(0,0,108,108), '#8d9aa4', 2); for (const [u,v] of [[7,7],[101,7],[7,101],[101,101]]) { g.fillStyle = ENCRE; g.beginPath(); g.arc(u,v,1.8,0,6.283); g.fill(); } bloc(g, inkRect(13,15,82,38), mort? '#14181a' : '#a9c9a0', 1.5, { sh:mort? 0 : 0.2 });
  if (mort){ pen(g, [30,16, 44,34, 38,40, 58,52], 1, '#e9dfc6'); pen(g, [44,34, 62,28, 80,38], 0.8, '#e9dfc6'); } else plateText(g, score, 54, 35, 17, '#17261a', 76); plateText(g, regie, 54, 68, 9.5, ENCRE, 98); for (let i=0;i<4;i++) bloc(g, inkRect(16+i*13,82,9,12), '#5d6870', 0.8); g.restore(); }

/* ---------- décors et accessoires partagés entre carnets ---------- */
// foule de dos ou de face, posée sur une couche fixe : la planche la fait avancer en déplaçant la couche
function foule(g, x0, x1, y, n, s, sd, o){ for (let i=0;i<n;i++){ const x = lerp(x0, x1, n>1? i/(n-1) : 0)+((i*37+sd*11)%9)-4, k = ((i*53+sd*17)%10)/10; passant(g, x, y+k*5, s*(0.92+k*0.16), sd+i, Object.assign({ pose:['walk','stand','walk','fist','stand'][(i*3+sd)%5] }, o)); } }
function banderole(g, x0, y, x1, h, t, txt, col, enc){ const n = 14, top = [], bot = [], wv = i => Math.sin(i*0.8-t*1.8)*h*0.05 + Math.sin(i/n*Math.PI)*h*0.12; for (let i=0;i<=n;i++){ const x = lerp(x0,x1,i/n); top.push(x, y+wv(i)); bot.unshift(x, y+h+wv(i)); }
  const b = []; for (let i=0;i<bot.length;i+=2) b.push(bot[i], bot[i+1]); g.fillStyle = col||'#efe6cf'; inkTrace(g, top.concat(b)); g.fill(); g.save(); g.clip(); for (let i=0;i<4;i++){ const fx = lerp(x0,x1,(i+0.6)/4.2)+Math.sin(t*1.2+i)*5, q = g.createLinearGradient(fx-12,0,fx+12,0); q.addColorStop(0,'rgba(40,26,20,0)'); q.addColorStop(0.5,'rgba(40,26,20,0.16)'); q.addColorStop(1,'rgba(40,26,20,0)'); g.fillStyle = q; g.fillRect(fx-12,y-8,24,h+24); } g.restore();
  g.strokeStyle = ENCRE; g.lineWidth = 1.5; inkTrace(g, top.concat(b)); g.stroke(); if (txt) plateText(g, txt, (x0+x1)/2, y+h*0.5+wv(n/2)*0.9, h*0.5, enc||ENCRE, (x1-x0)*0.92); }
function grue(g, x, y, h, d, col){ col = col||'#5c5a66'; for (const q of [-1,1]) pen(g, [x+q*h*0.1,y, x+q*h*0.05,y-h*0.62], h*0.022, col); pen(g, [x-h*0.08,y-h*0.2, x+h*0.07,y-h*0.42], h*0.012, col); pen(g, [x+h*0.08,y-h*0.2, x-h*0.07,y-h*0.42], h*0.012, col); bloc(g, inkRect(x-h*0.08,y-h*0.72,h*0.16,h*0.12), col, 1); pen(g, [x,y-h*0.7, x+d*h*0.62,y-h*1.02], h*0.024, col); pen(g, [x-d*h*0.16,y-h*0.76, x,y-h*0.95, x+d*h*0.62,y-h*1.02], h*0.009, col); pen(g, [x+d*h*0.55,y-h*0.98, x+d*h*0.55,y-h*0.6], h*0.007, col); }
function mouette(g, x, y, s, t){ const f = Math.sin(t*5+x*0.01)*0.4; g.strokeStyle = ENCRE; g.lineWidth = Math.max(1, s*0.13); g.lineCap = 'round'; g.beginPath(); g.moveTo(x-s, y-s*(0.35+f)); g.quadraticCurveTo(x-s*0.4, y-s*0.5, x, y); g.quadraticCurveTo(x+s*0.4, y-s*0.5, x+s, y-s*(0.35+f)); g.stroke(); }
function arbreSec(g, x, y, h, d){ d = d||1; pen(g, [x,y, x+d*h*0.02,y-h*0.4, x-d*h*0.02,y-h*0.72], h*0.07, '#4a3a2c', { s:true }); for (const [a,bx,by,cx,cy] of [[.38,.14,.56,.30,.74],[.5,-.14,.66,-.26,.86],[.62,.08,.82,.2,1],[.7,-.08,.88,-.1,1.02],[.56,.3,.74,.36,.9]]) pen(g, [x,y-h*a, x+d*h*bx,y-h*by, x+d*h*cx,y-h*cy], h*0.028, '#4a3a2c', { s:true }); pen(g, [x-h*0.1,y+1, x,y-h*0.06, x+h*0.1,y+1], h*0.03, '#4a3a2c'); }
function jeuneArbre(g, x, y, s, sd){ const k = INK_SD; inkSeed(sd*331+7); ombre(g, x+s*0.12, y, s*0.4, s*0.07, 0.4); pen(g, [x+s*0.12,y, x+s*0.12,y-s*0.6], s*0.03, '#8a6a4a'); pen(g, [x,y, x+s*0.02,y-s*0.4, x-s*0.01,y-s*0.72], s*0.045, '#4a3a2c', { s:true }); for (let i=0;i<4;i++) aqua(g, inkOval(x+inkBet(-0.2,0.2)*s, y-s*inkBet(0.68,0.95), s*inkBet(0.14,0.22), s*inkBet(0.11,0.17), 9), ['#7f9a55','#93a95f','#6b8a4c'][i%3], { s:true, op:false, a:0.85 }); inkSeed(k); }
function barrage(g, x0, x1, yh, yb, vannes){ const m = (x1-x0)*0.07; bloc(g, [x0,yh, x1,yh, x1+m,yb, x0-m,yb], '#b0aca0', 2, { h:6, ha:0.12 }); bloc(g, inkRect(x0-6,yh-7,x1-x0+12,8), '#8f8b80', 1.4); for (let i=1;i<6;i++){ const v = i/6; pen(g, [x0-m*v,lerp(yh,yb,v), x1+m*v,lerp(yh,yb,v)], 0.8, ENCRE, { a:0.35 }); } for (let i=1;i<vannes;i++){ const u = i/vannes; pen(g, [lerp(x0,x1,u),yh, lerp(x0-m,x1+m,u),yb], 0.8, ENCRE, { a:0.3 }); } }
function citerne(g, x, y, s, txt){ for (const u of [.16,.34,.86]) bloc(g, inkOval(x+u*s, y-s*0.075, s*0.075, s*0.075), '#2c2a2c', 1.4, { s:true }); bloc(g, inkRect(x+s*0.02,y-s*0.16,s*0.94,s*0.05), '#4a4a4e', 1.2); bloc(g, [x+s*.02,y-s*.36, x+s*.06,y-s*.42, x+s*.64,y-s*.42, x+s*.68,y-s*.36, x+s*.68,y-s*.2, x+s*.64,y-s*.15, x+s*.06,y-s*.15, x+s*.02,y-s*.2], '#a8a79c', 1.8, { sh:0.7 }); for (const u of [.16,.54]) pen(g, [x+u*s,y-s*.42, x+u*s,y-s*.15], 1.2); bloc(g, inkRect(x+s*0.3,y-s*0.455,s*0.1,s*0.035), '#7d7c74', 1);
  bloc(g, [x+s*.71,y-s*.14, x+s*.71,y-s*.4, x+s*.84,y-s*.4, x+s*.94,y-s*.26, x+s*.96,y-s*.14], '#7f8f98', 1.8); bloc(g, [x+s*.76,y-s*.27, x+s*.76,y-s*.36, x+s*.83,y-s*.36, x+s*.89,y-s*.27], '#d9e2e0', 1.1); if (txt) plateText(g, txt, x+s*.35, y-s*.28, s*0.062, ENCRE, s*0.34); pen(g, [x+s*.02,y-s*.2, x-s*.02,y-s*.2, x-s*.02,y-s*.13], s*0.014); }
function bidon(g, x, y, s, col){ bloc(g, [x-s*.4,y, x-s*.4,y-s*.8, x+s*.16,y-s, x+s*.4,y-s*.8, x+s*.4,y], col||'#c42a1c', Math.max(0.6, s*0.06)); pen(g, [x-s*.3,y-s*.86, x-s*.28,y-s*1.12, x+s*.02,y-s*1.12, x+s*.04,y-s*.98], Math.max(0.7, s*0.08)); }
function chaise(g, x, y, s, d, col){ d = d||1; col = col||'#7a5a3e'; pen(g, [x-d*s*.2,y, x-d*s*.18,y-s*.45, x-d*s*.24,y-s], s*0.06, col); pen(g, [x+d*s*.22,y, x+d*s*.2,y-s*.45], s*0.055, col); pen(g, [x-d*s*.06,y-s*.02, x-d*s*.05,y-s*.45], s*0.04, col, { a:0.8 }); bloc(g, [x-d*s*.22,y-s*.44, x+d*s*.24,y-s*.44, x+d*s*.24,y-s*.5, x-d*s*.22,y-s*.5], col, 1); for (const v of [.66,.8,.96]) pen(g, [x-d*s*(.19+v*.05),y-s*v, x-d*s*(.05+v*.05),y-s*(v-.01)], s*0.05, col); pen(g, [x-d*s*.06,y-s*.48, x-d*s*.1,y-s], s*0.045, col); }
function particules(g, t, n, col, vy, vx, r){ g.fillStyle = col; const h = (i,m) => { const v = Math.sin(i*12.9898+m)*43758.5453; return v-Math.floor(v); }; for (let i=0;i<n;i++){ const k = 0.55+h(i,1)*0.9, x = ((h(i,2)*480 + t*vx*k + Math.sin(t*0.7+i)*8) % 480 + 480) % 480, y = (h(i,3)*270 + t*vy*k) % 270; g.beginPath(); g.arc(x, y, (r||1.5)*k, 0, 6.283); g.fill(); } }
// gros tuyau (contour + reflet)
function tuyau(g, p, w, col){ for (const [c,l,o] of [[ENCRE,w+3,0],[col||'#7f8a90',w,0],['rgba(232,238,238,0.75)',w*0.2,-w*0.24]]){ g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); p.forEach((v,i) => { if (i%2) return; i? g.lineTo(v+o, p[i+1]+o) : g.moveTo(v+o, p[i+1]+o); }); g.stroke(); } g.lineCap = 'round'; }
const drapeauFixe = (g, x, y, h, w) => drapeau(g, x, y, h, w, 1.3);                      // drapeau peint dans une couche fixe
// LA PLAINE DE VALMONT et la citadelle, au même endroit de la fin du carnet 4 à l'épilogue. heure : 'soir' | 'aube' | 'jour' | 'cendre' | 'matin'
function plaine(g, heure, cx, r, o){ o = o||{}; const P = { soir:['#5a5f86','#f0b27c','#8a7a8c','#a98a5c','#f7d9a8'], aube:['#46557c','#f6c79a','#77788e','#9c8a62','#ffe6bc'], jour:['#8aa6b8','#e9dfc4','#94988e','#b09a62','#f4ecd8'], cendre:['#5b5560','#a89a90','#6d666c','#7a7068','#8f8784'], matin:['#7fa3c0','#f8e6bc','#8fa08e','#a6a864','#fff4dc'] }[heure];
  ciel(g, P[0], P[1], { n:heure==='cendre'? 9 : 6, c:P[4], ca:0.6, y:200, ch:80 }); if (o.soleil){ halo(g, o.soleil[0], o.soleil[1], 130, '#fff0c0', 0.95); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(o.soleil[0], o.soleil[1], 18, 0, 6.283); g.fill(); }
  collines(g, 190, 46, P[2], 0.8, 21); collines(g, 204, 20, shade(P[3],0.85), 0.9, 8); sol(g, 200, P[3], 'terre');
  for (let i=0;i<7;i++) pen(g, [cx+(i-3)*30,206, cx+(i-3)*140,270], 0.8, ENCRE, { a:0.28 });                                                  // les sillons convergent
  bloc(g, [cx-10,210, cx+10,210, cx-70,274, cx-170,274], shade(P[3],1.22), 1, { sh:0.15, ia:0.5 });                                            // le chemin
  ombre(g, cx+r*0.15, 214, r*1.2, 8, 0.5); return o.ruine? citadelleRuine(g, cx, 212, r) : citadelle(g, cx, 212, r, { lit:o.lit }); }
// la rue des Tanneurs : la même rue, noire (M1, défaite) et rendue (M5, fin Cendre) ; o.ruine : toits crevés, un réverbère rallumé
function rueTanneurs(q, o){ o = o||{}; const r = o.ruine; if (r) ciel(q, '#3a4468', '#c79a84', { n:4, c:'#8f86a0', ca:0.5, st:20 }); else ciel(q, '#141a30', '#3c3f58', { st:60, n:3, c:'#2c3350', ca:0.6 }); const c = r? ['#57566a','#625e70','#6b6478','#686276','#5e5a6c','#545266'] : ['#2f3246','#363a50','#3c4058','#3a3e54','#34384e','#2d3044'];
  const B = [[-20,216,96,180,{}],[78,210,70,128,{ toit:'pente', tc:r? '#6a4642' : '#2b2434' }],[150,206,60,100,{}],[282,206,60,108,{}],[344,210,66,138,{ toit:'ant' }],[410,216,90,186,{}]], M = r? { 1:[112,72,26], 2:[172,98,22], 4:[372,66,26], 5:[432,24,34] } : {};
  B.forEach((b,i) => { const m = M[i]; if (!m) return immeuble(q, b[0], b[1], b[2], b[3], c[i], b[4]); const [x,y,k] = m, p = []; for (let j=0;j<=6;j++) p.push(x-k+j*k/3, y+(j%2? 5 : 20)+inkR()*8);                     // façade éventrée : on découpe avant de peindre, le ciel passe
    q.save(); q.beginPath(); q.moveTo(x-k,-20); for (let j=0;j<p.length;j+=2) q.lineTo(p[j], p[j+1]); q.lineTo(x+k,-20); q.closePath(); q.rect(-40,-40,560,330); q.clip('evenodd'); immeuble(q, b[0], b[1], b[2], b[3], c[i], Object.assign({}, b[4], { toit:null })); q.restore(); pen(q, p, 1.5); });
  sol(q, 206, r? '#6a6272' : '#2f3248', 'pave'); aqua(q, [206,206, 286,206, 380,270, 110,270], r? '#8d8290' : '#5d6684', { a:0.5, op:false });
  for (const [x,y,k] of [[70,238,1],[400,238,1],[216,212,0.5],[276,212,0.5]]){ pen(q, [x,y, x,y-116*k], 3*k+0.6); const d = x<240? 1 : -1; pen(q, [x,y-116*k, x+d*8*k,y-124*k, x+d*22*k,y-124*k], 2.4*k+0.4); bloc(q, [x+d*14*k,y-126*k, x+d*32*k,y-126*k, x+d*28*k,y-118*k, x+d*18*k,y-118*k], r? '#3c3844' : '#15172a', 1); } }
// LA SALLE DU COMITÉ (rue des Tanneurs) : le même local pour le vote d'octobre 2028 (M1) et celui de la fin (M5) ; texte = ce qui est écrit au tableau
function salleComite(q, texte, large){ const tw = large? 176 : 102;
  aqua(q, inkRect(0,0,480,214), '#8a7458', { sh:0.35 }); for (let x=6;x<480;x+=34) pen(q, [x,120, x,212], 0.8, ENCRE, { a:0.35 }); pen(q, [0,120, 480,120], 1.4, ENCRE, { a:0.6 });
  bloc(q, inkRect(352,34,84,72), '#2e3650', 2); pen(q, [394,34, 394,106], 1.8); pen(q, [352,70, 436,70], 1.4); for (let i=0;i<7;i++){ q.fillStyle = '#e8dcb0'; q.beginPath(); q.arc(358+inkR()*72, 40+inkR()*60, 0.8, 0, 6.283); q.fill(); }   // la nuit
  bloc(q, inkRect(34,42,tw+10,68), '#6b4a30', 1.6); bloc(q, inkRect(39,47,tw,58), '#2f3a34', 1.2, { sh:0.2 }); plateText(q, texte, 39+tw/2, 75, large? 15 : 17, '#efe6cf', tw-12); bloc(q, inkRect(34,110,tw+10,5), '#7a5638', 1); pen(q, [39+tw*0.2,92, 39+tw*0.8,92], 1, '#efe6cf', { a:0.6 });
  for (const [x,c] of large? [[268,'#c42a1c'],[304,'#d9c79a']] : [[180,'#c42a1c'],[214,'#d9c79a'],[300,'#7f94a6']]) { bloc(q, [x,56, x+26,55, x+27,92, x+1,93], c, 1, { sh:0.2 }); for (let k=0;k<4;k++) pen(q, [x+5,66+k*6, x+21,66+k*6], 0.8, ENCRE, { a:0.5 }); }
  sol(q, 212, '#6b5440', 'planche'); const a = ampoule(q, 240, 30, 7); halo(q, a.x, a.y, 210, '#ffd98a', 0.55); cone(q, a.x, a.y, 70, 410, 214, '#ffe2a0', 0.34); }
// la citadelle abattue (fin « Cendre ») : la coque ouverte en deux, la tour couchée dans la brèche, l'anneau tombé
function citadelleRuine(g, x, y, r){ const H = r*0.52, c = '#5d585e';
  bloc(g, [x-r,y, x-r*.94,y-H*.38, x-r*.76,y-H*.72, x-r*.5,y-H*.9, x-r*.34,y-H*.66, x-r*.38,y-H*.42, x-r*.2,y-H*.3, x-r*.24,y], c, Math.max(1.2,r*.016), { sh:0.8, h:Math.max(3.4,r*.05), ha:0.18 }); bloc(g, [x+r,y, x+r*.95,y-H*.36, x+r*.8,y-H*.62, x+r*.62,y-H*.6, x+r*.5,y-H*.36, x+r*.36,y-H*.42, x+r*.3,y-H*.16, x+r*.2,y], c, Math.max(1.2,r*.016), { sh:0.8, h:Math.max(3.4,r*.05), ha:0.18 });
  bloc(g, [x-r*.14,y, x-r*.04,y-H*.44, x+r*1.14,y-H*.1, x+r*1.2,y+r*.03, x+r*1.12,y+r*.1], '#4a464e', Math.max(1.2,r*.014), { sh:0.7 }); for (let i=1;i<9;i++){ const u = i/9.5; pen(g, [x+r*(.0+u*1.14),y-H*(.40-u*.32), x+r*(-.03+u*1.14),y-H*(.12-u*.2)], Math.max(0.8,r*.012), '#8a888e', { a:0.8 }); }
  g.strokeStyle = ENCRE; g.lineWidth = Math.max(1.6, r*.035); g.beginPath(); g.ellipse(x+r*1.36, y+r*.06, r*.1, r*.05, -.2, 0, 6.283); g.stroke();
  for (let i=0;i<14;i++){ const q = x-r*.3+inkR()*r*.9, s = r*inkBet(.03,.08); bloc(g, [q-s,y+r*.03, q-s*.5,y-s*.6, q+s*.5,y-s*.7, q+s,y+r*.03], '#7a757a', 0.8); } }

/* ---------- portraits des dialogues (vignette 64×64) : mêmes couleurs et mêmes accessoires que les personnages des planches ---------- */
// buste de face, trois quarts. o : { skin, hair, coat, scarf, hat, hatc, lun, mous, radio, age, jeune, fond, sd, back:peintre derrière la tête, top:peintre par-dessus }
function buste(g, o){
  inkSeed(o.sd||9); const sk = o.skin, dk = shade(sk, 0.62);
  aqua(g, inkOval(31,31,31,30,14), o.fond||'#a9b3a6', { a:0.5, s:true, op:false, sh:0.2 });
  if (o.back) o.back(g);
  bloc(g, [3,67, 6,55, 15,49, 26,45.5, 38,45.5, 49,49, 58,55, 61,67], o.coat, 1.2, { sh:0.6 }); pen(g, [25,47, 31,58, 32,66], 0.9); pen(g, [39,47, 34,57], 0.9); hach(g, [44,50, 58,55, 61,67, 46,67], 3, 0.28);
  bloc(g, [27,37, 38,37, 39,47, 32.5,51, 26,47], shade(sk,0.8), 0.8, { sh:0.5 });
  for (const q of [-1,1]) bloc(g, inkOval(32.4+q*11.2, 30.5, 2, 3.2, 8), shade(sk, q>0? 0.78 : 0.95), 0.8, { s:true, sh:0 });
  const F = [32.5,14, 40,16.5, 43.4,24, 42.8,33, 39,40, 33,43.6, 27,40.6, 22.6,33.5, 21.6,24, 25,16.5];
  bloc(g, F, sk, 1.2, { s:true, sh:0.55 });
  g.save(); inkTrace(g, F, true); g.clip(); aqua(g, [38,14, 45,14, 45,44, 34,44, 38.5,37, 40,29], dk, { a:0.34, op:false, sh:0 }); hach(g, [39,20, 45,20, 45,44, 35,44], 2.4, 0.3); g.fillStyle = 'rgba(196,84,60,0.20)'; for (const x of [25.8,38.6]){ g.beginPath(); g.ellipse(x, 34.4, 2.8, 1.9, 0, 0, 6.283); g.fill(); } g.restore();
  for (const [x,q] of [[27.6,-1],[37.2,1]]){ g.fillStyle = '#f6efdc'; g.beginPath(); g.ellipse(x, 29.4, 2.5, 1.5, 0, 0, 6.283); g.fill(); g.fillStyle = ENCRE; g.beginPath(); g.arc(x+0.5, 29.4, 1.25, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.fillRect(x+0.1, 28.6, 0.6, 0.6);
    pen(g, [x-2.8,29, x-0.2,27.6, x+2.8,28.9], 0.9, ENCRE, { s:true }); pen(g, [x-3,25.4+(q<0? -(o.brow||0) : (o.brow||0)*0.2), x+3,25.2+(q<0? (o.brow||0)*0.2 : -(o.brow||0))], o.jeune? 1.1 : 1.5, o.brc||ENCRE); }
  pen(g, [33.2,28, 34.8,34.2, 31.6,35], 0.9, ENCRE, { s:true, a:0.85 }); pen(g, [29,38.4, 32.4,o.sour? 39.6 : 38.7, 36.4,38], 1.1, '#5a2a20', { s:true });
  if (o.age){ for (const p of [[25.4,33.6, 27,37],[39.8,33.4, 38.6,37],[24.2,31.8, 26.4,32.8],[40.6,31.6, 38.6,32.8],[28,21.6, 32,21, 36.6,21.6]]) pen(g, p, 0.55, ENCRE, { a:0.6 }); }
  if (o.mous) bloc(g, [23.6,38.4, 27.4,35.8, 32.6,36.6, 37.8,35.6, 41.6,38, 37.6,40.2, 32.6,38.8, 27.6,40.4], o.mous, 0.9, { sh:0.3 });
  const hc = o.hatc||'#2c3440', K = [20.4,24, 20.2,15, 25,8.4, 32.6,6.4, 40,8.2, 45,15, 45,24];
  if (o.hat==='bun') { bloc(g, [21,27, 20.2,19, 24,11.6, 32,9.4, 40.6,11.8, 44.8,19, 44,27, 42,20.4, 36,16.4, 31,15.6, 25,18.6, 22.6,23], o.hair, 1.1, { s:true, sh:0.4 }); for (const p of [[25,14, 30,11.4],[24,17.4, 29,13.8],[36,12.4, 41,16]]) pen(g, p, 0.6, ENCRE, { a:0.6 }); }
  else if (o.hat==='court') { bloc(g, [21,26, 20.6,17, 25,9.8, 33,7.8, 41,10, 45,17, 44,26, 42.4,19.4, 37,16, 30,17.4, 24,18.6], o.hair, 1.1, { s:true, sh:0.4 }); }
  else if (o.hat==='bonnet') { bloc(g, K, hc, 1.2, { s:true, sh:0.6 }); bloc(g, [19.4,18.4, 32.6,15.8, 45.8,18.4, 45.8,24, 32.6,21.4, 19.4,24], shade(hc,1.3), 1.1); for (let i=0;i<8;i++) pen(g, [21.6+i*3.2,17.8-Math.sin(i/7*3.14)*1.8, 21.6+i*3.2,22.8-Math.sin(i/7*3.14)*1.8], 0.6, ENCRE, { a:0.6 }); }
  else if (o.hat==='cap') { bloc(g, [19.6,20.6, 19.4,14, 25,8, 33,6.4, 41,8, 46,14, 45.4,20.6], hc, 1.2, { s:true, sh:0.6 }); bloc(g, [19.4,19.4, 32.5,17.2, 45.6,19.4, 48.4,23.4, 32.6,21.4, 17.4,23.6], shade(hc,0.7), 1.1); pen(g, [32.8,6.8, 32.8,16.6], 0.6, ENCRE, { a:0.6 }); }
  else if (o.hat==='casque') { bloc(g, [18,20.6, 18.4,13, 24,6.8, 32.6,4.8, 41,6.8, 46.8,13, 47.2,20.6], hc, 1.3, { s:true, sh:0.45 }); bloc(g, [15.6,19.6, 32.6,17.6, 49.6,19.6, 49.6,22.8, 32.6,20.8, 15.6,22.8], hc, 1.1, { sh:0.3 }); pen(g, [29.4,5.6, 29.4,17.4], 0.8); pen(g, [35.8,5.6, 35.8,17.4], 0.8); }
  if (o.lun){ g.strokeStyle = ENCRE; g.lineWidth = 1.1; for (const x of [27.4,37.4]){ g.fillStyle = 'rgba(214,232,236,0.28)'; g.beginPath(); g.arc(x, 29.6, 4.3, 0, 6.283); g.fill(); g.stroke(); } pen(g, [31.6,29.2, 33.2,29.2], 1); pen(g, [23,29, 21.4,28.4], 0.9); pen(g, [41.8,29, 43.6,28.4], 0.9); }
  if (o.scarf) { bloc(g, [21.4,43.6, 32.6,49.4, 43.6,43.4, 46.6,49.6, 33.6,56.6, 18.4,50], o.scarf, 1.1, { sh:0.5 }); bloc(g, [29.4,54.4, 36.8,54, 39.6,66, 30,66], o.scarf, 1, { sh:0.6 }); pen(g, [24,47.4, 32,52], 0.6, ENCRE, { a:0.6 }); pen(g, [41,47, 35,51.4], 0.6, ENCRE, { a:0.6 }); }
  if (o.top) o.top(g); }
CINE_PORTRAITS.sol = g => buste(g, { sd:11, skin:'#e2c4a2', hair:'#b9b4ac', hat:'bun', coat:'#5c6a52', scarf:'#c42a1c', lun:true, age:true, sour:true, brc:'#6d6862', fond:'#8f9a86',
  back:g => { bloc(g, inkOval(36,8,6.4,5.6,12), '#b9b4ac', 1.1, { s:true }); pen(g, [32,9, 36,5.4, 40,8.6], 0.6, ENCRE, { s:true, a:0.6 }); },
  top:g => { g.strokeStyle = ENCRE; g.lineWidth = 2; g.beginPath(); g.arc(32.5, 24, 14.6, 3.5, 5.92); g.stroke(); bloc(g, inkRect(16.4,24,5,10.4), '#2a2a2e', 1); bloc(g, inkRect(43.6,24,5,10.4), '#2a2a2e', 1); pen(g, [18.4,34, 20.4,41, 27,42.6], 1.1, ENCRE, { s:true }); g.fillStyle = ENCRE; g.beginPath(); g.arc(28, 42.4, 1.7, 0, 6.283); g.fill(); } });   // SOL au poste : le casque radio
CINE_PORTRAITS.mado = g => buste(g, { sd:12, skin:'#c99a70', hat:'bonnet', hatc:'#2c3440', coat:'#46607e', scarf:'#c42a1c', brow:-0.9, fond:'#8d9aa8',
  back:g => { for (const [x,y,r] of [[20,26,4.6],[45,26,4.6],[18.6,33,4.8],[46.4,33,4.8],[20.4,39.6,4.2],[44.8,39.6,4.2]]) bloc(g, inkOval(x,y,r,r,9), '#2a1e18', 0.8, { s:true, sh:0.2 }); } });                 // MADO : boucles brunes sous le bonnet de docker
CINE_PORTRAITS.ines = g => buste(g, { sd:13, skin:'#e2c4a2', hat:'casque', hatc:'#f1ede2', coat:'#cf9a3e', lun:true, sour:true, brc:'#5a3a24', fond:'#b7a783',
  back:g => { bloc(g, [21,22, 19,34, 21,44, 27,42, 38,42, 44,44, 46,34, 44,22], '#5a3a24', 1, { s:true }); }, top:g => { for (const q of [15.4,45]) bloc(g, [q,49.4, q+4.6,48.2, q+5.4,66, q-1,66], '#efe6c4', 0.8, { sh:0.2 }); } });   // INÈS : casque de chantier blanc, gilet à bandes claires
CINE_PORTRAITS.anselme = g => buste(g, { sd:14, skin:'#d9b393', hat:'cap', hatc:'#2c3440', coat:'#5d6068', scarf:'#8a7c5e', mous:'#f1eee6', age:true, brc:'#cfc9bd', fond:'#a2a8b4',
  back:g => { for (const x of [20.4,44.8]) bloc(g, inkOval(x,25,2.6,4.4,9), '#d6d1c6', 0.7, { s:true }); } });
CINE_PORTRAITS.malik = g => buste(g, { sd:15, skin:'#8a5c40', hat:'court', hair:'#1f1a18', coat:'#6b5a44', scarf:'#c42a1c', jeune:true, sour:true, brow:0.6, fond:'#b99a7c',
  top:g => { bloc(g, [8,52, 13,50, 26,66, 19,66], '#3d342a', 1, { sh:0.3 }); } });                                                                                                          // MALIK : vingt ans, la bretelle de la sacoche
CINE_PORTRAITS.cell = g => { inkSeed(16); aqua(g, inkOval(32,32,31,30,14), '#8f9a86', { a:0.5, s:true, op:false }); drapeau(g, 32, 44, 40, 24, 1.3); [[12,96,1],[52,97,4],[32,104,6]].forEach(([x,y,sd]) => passant(g, x, y, 80, sd, { nolegs:true, face:true })); };   // une cellule : trois personnes et le fanion
CINE_PORTRAITS.k55 = g => { inkSeed(17); aqua(g, inkOval(32,33,31,29,14), '#a99a7a', { a:0.5, s:true, op:false }); ombre(g, 34, 52, 28, 5, 0.5); bloc(g, inkRect(35,8.6,11,6), '#8f949a', 1);              // 55 : le bipeur, et rien d'autre
  bloc(g, [8,16, 12,12.6, 52,12.6, 56,16, 56,49, 52,52, 12,52, 8,49], '#2f373b', 1.5, { sh:0.6 }); bloc(g, inkRect(13,18,38,19), '#9db79a', 1.2, { sh:0.2 }); for (let y=19.4;y<37;y+=1.8){ g.fillStyle = 'rgba(20,40,24,0.10)'; g.fillRect(13,y,38,0.8); }
  g.fillStyle = '#1b2a1c'; g.font = '700 17px "Courier New",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('55', 32, 28.2); for (const x of [14,26]) bloc(g, inkRect(x,42,9,4.4), '#59656a', 0.8); halo(g, 48, 44.2, 7, '#4aa8e8', 0.7); g.fillStyle = '#4aa8e8'; g.beginPath(); g.arc(48, 44.2, 1.9, 0, 6.283); g.fill(); };
CINE_PORTRAITS.voix = g => { inkSeed(18); aqua(g, inkOval(32,32,31,30,14), '#9fb4bc', { a:0.6, s:true, op:false }); pen(g, [12,66, 12,8], 2.6, '#4a4a50'); bloc(g, inkRect(10,27,9,9), '#5a5f66', 1); bloc(g, [19,28, 24,27, 44,14, 44,50, 24,37, 19,36], '#8fa0a6', 1.4, { h:4, ha:0.16 }); bloc(g, inkOval(44,32,4.6,18,16), '#5d7178', 1.3, { s:true });   // la voix : le haut-parleur de la fontaine
  g.strokeStyle = '#0b6fa8'; g.lineCap = 'round'; for (let k=0;k<3;k++){ g.lineWidth = 1.7-k*0.3; g.beginPath(); g.arc(44, 32, 9+k*4.4, -0.72, 0.72); g.stroke(); } };
CINE_PORTRAITS.nous = g => { g.fillStyle = '#d3dee4'; g.fillRect(0,0,64,64); inkSeed(19); aqua(g, inkRect(-2,-2,68,68), '#b9ccd6', { a:0.6, op:false, sh:0.4 }); halo(g, 32, 32, 30, '#ffffff', 0.7);                          // « NOUS » : le même anneau vide que sur l'écran du conseil
  g.strokeStyle = '#1d3f56'; g.lineWidth = 4; g.beginPath(); g.arc(32,32,17,0,6.283); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.arc(32,32,23,0,6.283); g.stroke(); };
