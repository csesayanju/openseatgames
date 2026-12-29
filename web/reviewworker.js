// Runs the game review's analysis (analyse.js) off the page, so the page stays smooth. Each worker takes a share of the work.
import { analyse } from './analyse.js?v=my8tntzh';
let job = null;
self.onmessage = async ({ data: d }) => {
  try {
    if (d.more) { if (job) await go(d.more); return; }
    const g = await import(`./games/${d.id}/engine.js?v=my8tntzh`);
    job = analyse(g, d.rec, d.seat, { budget: d.budget, part: d.part, parts: d.parts });
    await go();
  } catch (e) { self.postMessage({ err: String((e && e.message) || e), part: d.part }); }
};
async function go(more) {
  for (let x = await job.next(more); !x.done; x = await job.next()) { self.postMessage(x.value); if (x.value.done) return; }
}
