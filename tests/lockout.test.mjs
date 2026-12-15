// Admin key lockout (server/src/lockout.js).
import { lockout, WIN, LOCK, PER, ALL } from '../server/src/lockout.js';
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', what); };
let g, r, t = 1e12;
for (let k = 1; k < PER; k++) ({ g, ...r } = lockout(g, 'fail', 'a', t += 1000));
check(!r.locked && r.left === 1, `${PER - 1} wrong keys leave one try`);
({ g, ...r } = lockout(g, 'fail', 'a', t += 1000));
check(r.locked > 0 && lockout(g, 'check', 'b', t).locked === 0, `the ${PER}th wrong key locks that address only`);
check(lockout(g, 'check', 'a', t + LOCK - 1000).locked > 0 && lockout(g, 'check', 'a', t + LOCK + 1000).locked === 0, 'the lock lasts an hour');
let h; for (let k = 1; k < PER; k++) ({ g: h } = lockout(h, 'fail', 'c', t + k));
({ g: h, ...r } = lockout(h, 'check', 'c', t + WIN + 10));
check(!r.locked && r.left === PER, 'wrong keys are forgotten after 15 minutes');
let q; for (let k = 1; k < PER; k++) ({ g: q } = lockout(q, 'fail', 'd', t + k)); ({ g: q, ...r } = lockout(q, 'ok', 'd', t + 10));
check(r.left === PER, 'the right key clears the count');
let w; for (let k = 0; k < ALL; k++) ({ g: w, ...r } = lockout(w, 'fail', 'ip' + k, t + k));
check(lockout(w, 'check', 'someone-new', t + 200).locked > 0, `${ALL} wrong keys from many addresses lock the admin API for everyone`);
process.exit(bad ? 1 : 0);
