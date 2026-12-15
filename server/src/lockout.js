// Wrong admin keys: 5 from one address in 15 minutes lock that address out for an hour; 100 in an hour from anywhere
// lock the admin API for an hour. `g` is the stored state; addresses are one-way codes. Pure: no storage, no clock.
export const WIN = 15 * 60e3, LOCK = 60 * 60e3, PER = 5, ALL = 100;
export function lockout(g, op, ip, now) {
  g = g || { ips: {}, all: [], until: 0 };
  for (const k of Object.keys(g.ips)) { g.ips[k].fails = g.ips[k].fails.filter(t => now - t < WIN); if (!g.ips[k].fails.length && (g.ips[k].until || 0) < now) delete g.ips[k]; }
  g.all = g.all.filter(t => now - t < LOCK);
  const me = g.ips[ip] || (g.ips[ip] = { fails: [], until: 0 });
  if (op === 'ok') { me.fails = []; me.until = 0; }
  if (op === 'fail') {
    me.fails.push(now); g.all.push(now);
    if (me.fails.length >= PER) me.until = now + LOCK;
    if (g.all.length >= ALL) g.until = now + LOCK;
  }
  const locked = Math.max(me.until || 0, g.until || 0) - now;
  return { g, locked: locked > 0 ? locked : 0, left: Math.max(0, PER - me.fails.length) };
}
