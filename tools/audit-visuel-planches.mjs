/* Audit visuel : TOUTES les planches à l'encre (v1.20) — intro d'escarmouche, ouvertures, scènes en cours de mission,
   cartons d'acte, victoires, défaites, choix et les deux fins. Une planche-contact par scène, la réplique dessous.
   usage : npm run dev && node tools/audit-visuel-planches.mjs <dossier> [filtre=M1|M5.outro|intro…] [langue=fr] [seule]
   « seule » : en plus, chaque planche en 1280×720 (<dossier>/un-<scène>-<n>.png). Sort en 1 si une planche lève une erreur. */
import { ouvrir } from './_audit-visuel-lib.mjs';
import { writeFile } from 'node:fs/promises';
const [out, filtre = '', lang = 'fr', seule] = process.argv.slice(2);
const { browser, page, errs } = await ouvrir({ dsf:1, lang });
const png = (nom, data) => writeFile(`${out}/${nom}.png`, Buffer.from(data.split(',')[1], 'base64'));
const scenes = await page.evaluate(() => {
  goFullscreen = () => {}; const S = window.__S = [], vus = new Set(), notes = [];
  const add = (tag, sc, depth=0) => { if (!Array.isArray(sc) || depth>4) return; const l = [];
    for (const s of sc){ if (!s) continue; if (s.plate) l.push(s);
      if (Array.isArray(s.choice)) s.choice.forEach((o,j) => { if (o && typeof o.then==='function') try { add(tag+'-choix'+j, o.then(game, game.camp), depth+1); } catch(e){ notes.push(tag+': '+e.message); } }); }
    const sig = l.map(s => String(s.plate)+JSON.stringify(s.txt||s.title||'')).join('|'); if (!l.length || vus.has(sig)) return; vus.add(sig); S.push({ tag, l }); };
  add('intro-escarmouche', INTRO_PLATES.map((plate,i) => ({ plate, dur:11, txt:_t(INTRO_LORE[i]) })));
  const real = cinePlay; cinePlay = (sc) => add(window.__tag, sc);
  for (let i=0;i<CAMPAIGN.length;i++){ const M = 'M'+(i+1)+'.';
    const run = (tag, f) => { window.__tag = M+tag; try { CAMP_SAVE.done = 5; CAMP_SAVE.lvl = 1; startMission(i); f(game, game.camp, game.camp.m); } catch(e){ notes.push(M+tag+': '+e.message); } };
    run('intro', (g,c,m) => m.intro && add(M+'intro', m.intro(g,c)));
    run('victoire', (g,c,m) => { g.over = g.win = true; m.outro && add(M+'victoire', m.outro(g,c,true)); });
    run('défaite', (g,c,m) => { g.over = true; g.win = false; m.outro && add(M+'defaite', m.outro(g,c,false)); });
    run('radio', (g,c,m) => (m.radio||[]).forEach((r,j) => typeof r.cine==='function' && add(M+'radio'+j, r.cine(g,c))));
    run('action', (g,c,m) => { if (m.action && m.action.use) for (let n=0;n<3;n++) try { m.action.use(g,c); } catch(e){} });
    const noms = new Set(); for (let o = CAMPAIGN[i]; o && o!==Object.prototype; o = Object.getPrototypeOf(o)) Object.getOwnPropertyNames(o).forEach(n => noms.add(n));
    for (const n of noms) if (!/^(setup|tick|hud|draw|drawZone|intro|outro|light|say|bot|constructor)$/.test(n))
      run(n, (g,c,m) => { if (typeof m[n]==='function'){ const r = m[n](g,c); if (Array.isArray(r)) add(M+n, r); } });
    for (const n of Object.keys(window).filter(n => /Cine$/.test(n) && typeof window[n]==='function' && !/^cine/.test(n)))
      if (n.startsWith('m'+(i+1))) for (const a of [1,2,3]) run(n+a, (g,c) => { c.act = a; const r = window[n](g,c); add(M+n+a, Array.isArray(r)? r : r && r.card? [r.card] : null); }); }
  run5: { startMission(4); const c = game.camp; c.bilan = { n:12, f:240, m:180, w:90 }; window.__tag = 'M5.actes'; add('M5.actes', [2,3].flatMap(a => [...m5CineBefore(game, c, a), { ...m5ActSpec(game, c, a).card, title:a===2? M5_L.t3t : M5_L.t9t }])); }
  cinePlay = real; return { noms:S.map(s => [s.tag, s.l.length]), notes };
});
console.log(scenes.notes.length? 'notes : '+[...new Set(scenes.notes)].slice(0,12).join(' | ') : 'aucune note');
let rate = 0;
for (let i=0;i<scenes.noms.length;i++){ const [tag, n] = scenes.noms[i]; if (filtre && !tag.includes(filtre)) continue;
  const r = await page.evaluate(([i, seule]) => { const { l } = __S[i], pw = 640, ph = 360, leg = 74, cols = Math.min(3, l.length), rows = Math.ceil(l.length/cols), un = [], er = [];
    const cv = document.createElement('canvas'); cv.width = cols*(pw+12)+12; cv.height = rows*(ph+leg+12)+12; const g = cv.getContext('2d'); g.fillStyle = '#15120f'; g.fillRect(0,0,cv.width,cv.height);
    const paint = (g, s, w, h) => { const d = cineDur({ dur:8, ...s, choice:null }) || 8; g.save(); g.beginPath(); g.rect(0,0,w,h); g.clip(); try { s.plate(g, w, h, d*0.7, 0.7); } catch(e){ er.push(e.message); } g.restore(); };
    l.forEach((s,k) => { const x = 12+(k%cols)*(pw+12), y = 12+((k/cols)|0)*(ph+leg+12); g.save(); g.translate(x,y); paint(g, s, pw, ph); g.restore();
      const tx = (k+1)+' · '+(s.who||'')+' · '+[].concat(s.txt? (typeof s.txt==='object' && !Array.isArray(s.txt)? cT(s.txt) : s.txt) : s.title? cT(s.title) : '').join(' '); g.font = '15px Georgia'; g.fillStyle = '#e8dcc0'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      let ln = '', yy = y+ph+18; for (const m of tx.split(' ')){ if (g.measureText(ln+m).width > pw-8 && ln){ g.fillText(ln, x+4, yy); yy += 17; ln = ''; } ln += m+' '; if (yy > y+ph+leg-4) break; } g.fillText(ln, x+4, yy);
      if (seule){ const c = document.createElement('canvas'); c.width = 1280; c.height = 720; paint(c.getContext('2d'), s, 1280, 720); un.push(c.toDataURL('image/png')); } });
    return { url:cv.toDataURL('image/png'), un, er }; }, [i, !!seule]);
  await png(tag, r.url); for (let k=0;k<r.un.length;k++) await png(`un-${tag}-${k+1}`, r.un[k]);
  if (r.er.length) rate++; console.log(tag, n, r.er.length? '✗ '+r.er.join(', ') : '✓'); }
if (errs.length) console.log('erreurs :', errs.slice(0,5)); await browser.close(); process.exit(rate || errs.length? 1 : 0);
