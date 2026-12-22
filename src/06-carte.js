/* État de l'intro et habillage fixe de la carte (arbres, rochers, zones dégagées). */
let intro = -1, introT = 0, pendingStart = null;   // cinématique d'ouverture
const INTRO_SKIP = ()=>({x:W-116, y:10, w:104, h:28});   // fonction : W est adaptatif (ratio écran)
const TREES=[], ROCKS=[];
// ZONES À GARDER DÉGAGÉES par l'habillage (arbres, rochers, épaves…) : bases et leurs abords,
// socles de construction, socles neutres, lacs, zones ◈ et socles de défense du tutoriel.
// Toutes ces positions sont STATIQUES → la liste est constante (lisibilité de la carte).
function mapClear(x, pad=0){
  const POI = [
    [150,195],[WORLD-150,195],                                                       // bases + abords
    [150+95,48],[150+159,48],[150+223,48],                                           // socles éco joueur
    [WORLD-150-95,48],[WORLD-150-159,48],[WORLD-150-223,48],                         // socles éco ennemi
    [WORLD*0.33,60],[WORLD*0.42,60],[WORLD*0.58,60],[WORLD*0.67,60],                 // socles neutres
    [WORLD*0.25,100],[WORLD*0.50,100],[WORLD*0.75,100],                              // lacs
    [WORLD*0.30,60],[WORLD*0.70,60],                                                 // zones ◈
    [150+1005,55],[150+1065,55],                                                     // socles défense (tuto)
  ];
  for (const [px,pp] of POI) if (Math.abs(x-px) < pp+pad) return false;
  return true;
}
(function(){
  let seed = 7;
  const rnd = ()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  // placement PROPRE : jamais sur un point d'intérêt, et espacement minimal entre éléments
  const place = (arr, n, minGap, pad, mk)=>{
    let guard=0;
    while (arr.length<n && guard++<n*40){
      const x = 120+rnd()*(WORLD-240);
      if (!mapClear(x, pad)) continue;
      if (arr.some(o=>Math.abs(o.x-x)<minGap)) continue;
      arr.push(mk(x));
    }
  };
  place(TREES, 30, 36, 14, x=>({x, s:0.7+rnd()*0.8, ph:rnd()*6.28}));
  place(ROCKS, 16, 44, 8,  x=>({x, s:0.5+rnd()*1}));
})();