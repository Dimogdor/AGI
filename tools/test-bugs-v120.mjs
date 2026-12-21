/* tools/test-bugs-v120.mjs — correctifs de l'audit v1.19.1 : jeu sans audio (#1), tutoriel en chinois (#2), étape GARNISON sans bâtiment (#3),
   départ du pair en ligne = victoire par abandon (#4), « +10 » acquis chez l'invité (#7), pouvoirs utilisés / siège transmis (#8, #9),
   recharge de réparation annoncée (#10), Entrée sans effet réglages ouverts (#12), tutoriel quitté = « vu » (#13).
   Prérequis : npm run dev.   Lancer : node tools/test-bugs-v120.mjs (code 1 au moindre échec). */
import { chromium } from 'playwright-core';
const GAME = new URL('../la-derniere-bataille.html', import.meta.url).href;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let fails = 0;
const check = (c, m) => { console.log((c? '  ✓ ' : '  ✗ ')+m); if (!c) fails++; };
const page = await browser.newPage({ viewport:{ width:1280, height:720 } });
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.addInitScript(() => { window.requestAnimationFrame = () => 0;
  const boom = function(){ throw new Error('audio indisponible'); }; window.AudioContext = boom; window.webkitAudioContext = boom;   // navigateur sans audio
  localStorage.setItem('agi_langChosen','1'); localStorage.setItem('agi_introSeen','1'); localStorage.removeItem('agi_tutoSeen');
  localStorage.setItem('agi_settings', JSON.stringify({ quality:'low', lang:'fr', music:true, sfx:true })); localStorage.removeItem('agi_camp'); });
await page.goto(GAME); await page.waitForTimeout(300);

console.log('\nSANS AUDIO');
const a = await page.evaluate(() => { try { audioInit(); musicStart(); sfx('build'); return { ok:true, ac:AC===null }; } catch(e){ return { ok:false, m:e.message }; } });
check(a.ok && a.ac, 'audioInit / musicStart / sfx tolèrent un AudioContext impossible à créer'+(a.m? ' : '+a.m : ''));

console.log('\nTUTORIEL');
const t = await page.evaluate(() => {
  document.getElementById('menu').style.display = 'none'; startTutorial();
  const o = {};
  SETTINGS.lang = 'zh';
  const zh = '这是一段很长的中文教程文字，没有任何空格，必须能够在卡片的宽度处自动换行显示。'.repeat(2);
  o.zhLines = tutWrap(zh, 220, '14px sans-serif').length;
  SETTINGS.lang = 'fr';
  // GARNISON : le joueur a démoli muraille et tourelle
  const gi = TUT.steps.findIndex(s => s.obj && s.obj.fr && /Garnissez/.test(s.obj.fr));
  TUT.i = gi; o.gi = gi;
  for (const s of sideBuildSlots(game.p)) if (s.b && ['wall','turret','site'].includes(s.b.type)) s.b = null;
  o.garDone = !!TUT.steps[gi].done();
  // RÉPARER : enter remet la recharge à zéro
  const ri = TUT.steps.findIndex(s => s.obj && s.obj.fr === 'Réparez tout');
  game.p.repBaseT = game.t + 99; TUT.steps[ri].enter(); o.rep0 = game.p.repBaseT;
  // Entrée / Espace avec les réglages ouverts : l'étape n'avance pas
  const ti = TUT.steps.findIndex(s => s.tap); TUT.i = ti; settingsOpen = true;
  window.dispatchEvent(new KeyboardEvent('keydown', { code:'Enter' })); o.afterEnter = TUT.i === ti;
  settingsOpen = false; window.dispatchEvent(new KeyboardEvent('keydown', { code:'Enter' })); o.advanced = TUT.i === ti + 1;
  // quitter par les réglages : « tutoriel vu »
  localStorage.removeItem('agi_tutoSeen');
  paused = true; settingsOpen = true; pauseRects = [{ x:0, y:0, w:10, h:10, key:'quit' }]; handleTap(5, 5, false);
  o.seen = localStorage.getItem('agi_tutoSeen');
  return o; });
check(t.zhLines > 1, 'tutWrap coupe un texte chinois sans espaces ('+t.zhLines+' lignes)');
check(t.gi > 0 && t.garDone, 'étape GARNISON : validée si muraille et tourelle ont disparu');
check(t.rep0 === 0, 'étape RÉPARER : la recharge de réparation est remise à zéro');
check(t.afterEnter, 'Entrée avec les réglages ouverts ne fait pas avancer le tutoriel');
check(t.advanced, 'Entrée avec les réglages fermés le fait toujours avancer');
check(t.seen === '1', 'tutoriel quitté par les réglages : agi_tutoSeen posé');

console.log('\nENLIGNE');
const n = await page.evaluate(() => {
  const o = {}; paused = false; settingsOpen = false; netPause = null; game = null;
  newGame('HUM', 1, false); game.aiThink = 1e9;
  // réparation en recharge : message à l'écran
  game.p.hp = game.p.maxhp - 300; game.p.repBaseT = game.t + 12; game.p.f = game.p.m = 999;
  let msg = null; const an = window.announceLocal; window.announceLocal = (m) => { msg = m; };
  const r = tryRepairBase(game.p); window.announceLocal = an; o.repRet = r; o.repMsg = msg;
  // sérialisation → instantané invité : cap 40 (+10), pouvoirs utilisés, mode siège
  game.e.cap = 40; game.specialsUsed = 7; game.e.siegeT = 10; const snap = JSON.parse(JSON.stringify(serialize()));
  game.net = 'guest'; applySnapshot(snap);
  o.capUp = game.p.capUp; o.used = game.specialsUsed; o.siege = game.p.siegeT;
  game.e.cap = 30; const s2 = JSON.parse(JSON.stringify(serialize())); applySnapshot(s2); o.capDown = game.p.capUp;
  // héros adverse annoncé : nom traduit dans la langue de l'invité
  SETTINGS.lang = 'ru'; o.hero = netTxtOut({ q:'a_hero_ia', pr:'◆ nom de l\'hôte — ', he:1 }) === '◆ '+heroNameOf('IA',1)+' — '+tr('a_hero_ia'); SETTINGS.lang = 'fr';
  // départ de l'hôte : l'invité qui reste gagne
  game.over = false; game.net = 'guest'; net = net || {}; onPeerLeft(); o.guestWin = game.win === true; o.over = game.over;
  game.over = false; game.win = false; game.net = 'host'; paused = false; onPeerLeft(); o.hostWin = game.win === true;
  game = null; net = null; return o; });
check(n.repRet === false && /^🔧 1[0-2] s$/.test(n.repMsg||''), 'réparation de base en recharge : le temps restant est annoncé ('+n.repMsg+')');
check(n.capUp === true && n.capDown === false, 'invité : « +10 » passe à acquis (cap 40) puis reste libre à 30');
check(n.used === 7, 'invité : pouvoirs utilisés transmis ('+n.used+')');
check(n.siege > 8, 'invité : minuterie du Mode Siège transmise ('+n.siege+')');
check(n.hero, 'invité : le nom du héros adverse est traduit dans sa langue');
check(n.guestWin && n.over && n.hostWin, 'le pair parti, celui qui reste gagne (invité et hôte)');

console.log('\nVIEUX NAVIGATEUR (sans roundRect)');
const v = await page.evaluate(() => { const o = {}; delete CanvasRenderingContext2D.prototype.roundRect; paused = false; settingsOpen = false; ctx.setTransform(SCALE,0,0,SCALE,0,0);
  try { intro = 0; introT = 0.4; drawIntro(0); o.plate = true; } catch(e){ o.plate = e.message; } intro = -1;
  // une exception sous un clip ne rogne pas les images suivantes : une image de la vraie boucle, avec un rendu qui échoue
  newGame('HUM', 1, false); const r0 = window.render, ce = console.error; console.error = () => {}; window.render = () => { ctx.save(); ctx.beginPath(); ctx.rect(0,0,10,10); ctx.clip(); throw new Error('essai'); };
  loop(performance.now()+16); window.render = r0; console.error = ce; ctx.fillStyle = '#ff0000'; ctx.fillRect(0,0,W,H); const d = ctx.getImageData(cv.width>>1, cv.height>>1, 1, 1).data; o.clip = d[0]>200 && d[1]<60;
  game = null; return o; });
check(v.plate === true, 'planche d\'intro dessinée sans roundRect'+(v.plate===true? '' : ' : '+v.plate));
check(v.clip, 'une erreur de rendu ne laisse pas l\'écran rogné');
check(errs.length === 0, 'aucune erreur de page'+(errs.length? ' : '+errs[0] : ''));
await browser.close();
if (fails){ console.log('\n✗ '+fails+' échec(s)'); process.exit(1); }
console.log('\n✓ correctifs v1.20 : tout passe');
