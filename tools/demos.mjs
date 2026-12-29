// Plays "Watch a round" (web/demo.js) in a real browser and says what went wrong: node tools/demos.mjs [--game a,b] [--look classic,desi,bangla] [--size 375x760] [--theme dark] [--jobs 4]
// Fine means: the button is on the game's page, every step runs to the closing card, nothing is wider than the screen and nothing throws. About 25 seconds a demo.
import { serveWeb, browser } from './browser.mjs';
import { DEMOS } from '../web/games/demos.js';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }, nap = ms => new Promise(r => setTimeout(r, ms));
const games = arg('game', Object.keys(DEMOS).join()).split(','), looks = arg('look', 'classic,desi,bangla').split(','), [w, h] = arg('size', '375x760').split('x').map(Number), theme = arg('theme', 'light');
const web = await serveWeb(), site = `http://localhost:${web.address().port}/`, jobs = games.flatMap(g => looks.map(l => [g, l])), bad = [];

async function play([game, look]) {
  const b = await browser(), wrong = new Set(), t0 = Date.now();
  try {
    // the demo's own clock runs faster, so its pauses are shorter; the moves and the drawing are the real ones
    await b.init(`{const o=performance.now.bind(performance),z=o();performance.now=()=>z+(o()-z)*2.5}try{localStorage.setItem('osg-tour-howto-pics','1');localStorage.setItem('osg-tour-done','1');localStorage.setItem('osg.lookHint','1');localStorage.setItem('osg.look','${look === 'classic' ? '' : look}')}catch{}window.fetch=()=>Promise.resolve(new Response('{}'))`);
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
    await b.send('Page.navigate', { url: `${site}${game}/` }); let on = false;
    for (let i = 0; i < 20 && !on; i++) { await nap(500); on = await b.evaluate(`(()=>{const x=document.getElementById('pf-watchdemo');if(x&&document.readyState==='complete')x.click();return !!document.querySelector('.pf-demo')})()`); }
    if (!on) wrong.add('no button');
    for (let done = false; !done && !wrong.has('no button');) {
      await nap(500);
      const o = await b.evaluate(`(()=>{const e=document.querySelector('.pf-demo-end');return{end:e?!e.hidden:null,over:document.documentElement.scrollWidth>innerWidth+1,step:(document.querySelector('.pf-demo-say p')||{}).textContent}})()`);
      if (o.over) wrong.add(`too wide at: ${o.step}`);
      if (o.end) done = true; else if (o.end === null && Date.now() - t0 > 7000) { wrong.add('closed early'); done = true; } else if (Date.now() - t0 > 80000) { wrong.add(`stuck at: ${o.step}`); done = true; }
    }
    b.pageErrors().forEach(e => wrong.add(e));
  } catch (e) { wrong.add(e.message); } finally { await b.close(); }
  console.log(`${wrong.size ? 'BAD ' : 'ok  '} ${game} ${look} ${Math.round((Date.now() - t0) / 1000)} s ${[...wrong].slice(0, 3).join(' / ')}`);
  if (wrong.size) bad.push(`${game} ${look}`);
}
await Promise.all(Array.from({ length: +arg('jobs', 4) }, async () => { while (jobs.length) await play(jobs.shift()); }));
web.close(); console.log(bad.length ? `${bad.length} demos went wrong: ${bad.join(', ')}` : 'every demo plays to the end'); process.exit(bad.length ? 1 : 0);
