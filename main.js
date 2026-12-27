(() => {
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
const img = n => { const i = new Image(); i.src = `img/${n}.webp`; return i; }, COIN = img('coin');
const seenBy = (el, fn, o) => new IntersectionObserver(e => fn(e[e.length - 1].isIntersecting), o).observe(el);
const fit = (cv, cap = 1.75) => { const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, cap), w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return [r.width, r.height, k]; };

/* ---------- surface: real springy water. Touch it and it splashes, the boat rides whatever you make ---------- */
{
  const cv = $('#sea'), c = cv.getContext('2d'), B = img('make'), VD = $('#clip'), PO = new Image(), OF = document.createElement('canvas'), o = OF.getContext('2d'), N = 150, h = new Float32Array(N), v = new Float32Array(N); let W, H, k, on = true, t = 0, drops = [], by = 0, bv = 0, br = 0, jump = 0, last = 0, lx = null;
  const size = () => { [W, H, k] = fit(cv); }; size(); new ResizeObserver(size).observe(cv);
  const tall = () => W < 760 || W < H, lv = () => H * (tall() ? .9 : .86), amb = (x, z) => Math.sin(x * .0062 + t * 1.15 + z) * 9 + Math.sin(x * .0135 - t * 1.6 + z * 2) * 5;
  const at = x => { const f = clamp(x / W) * (N - 1), i = Math.min(N - 2, f | 0); return h[i] + (h[i + 1] - h[i]) * (f - i); };
  const poke = (x, f) => { if (W < 760) f *= .6; const i = clamp(x / W) * (N - 1); for (let j = 0; j < N; j++) { const d = (j - i) * W / N / 46; v[j] += f * Math.exp(-d * d); } };
  const splash = (x, y, n, p) => { for (let i = 0; i < n; i++) drops.push({ x, y, vx: rnd(-p, p) * .7, vy: rnd(-p * 1.5, -p * .3), r: rnd(3, 10) }); };
  const bw = () => tall() ? Math.min(W * .98, H * .395) : Math.min(W * .49, H * .95);
  const bx = () => tall() ? W * .5 : W - Math.max(W * .015, 24) - bw() / 2;
  const step = d => {
    t += d; for (let s = 0; s < 2; s++) { for (let i = 0; i < N; i++) { const l = h[Math.max(0, i - 1)], r = h[Math.min(N - 1, i + 1)]; v[i] += ((l + r - 2 * h[i]) * 210 - h[i] * 7) * d * .5; v[i] *= .994; } for (let i = 0; i < N; i++) h[i] += v[i] * d * .5; }
    const x = bx(), ty = at(x) + amb(x, 0), sl = (at(x + 60) + amb(x + 60, 0) - at(x - 60) - amb(x - 60, 0)) / 120; bv += ((ty - by) * 70 - bv * 7) * d; if (jump) { bv = -jump; jump = 0; } by += bv * d; br += (clamp(sl, -.4, .4) - br) * Math.min(1, d * 6);
    drops = drops.filter(p => { p.vy += 1100 * d; p.x += p.vx * d; p.y += p.vy * d; return p.y < H + 20; });
  };
  const wave = (z, dy, top, bot, m) => { const g = c.createLinearGradient(0, lv() - 20, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, lv() + dy + amb(x, z) * m + at(x) * m); c.lineTo(W, H); c.fill(); };
  // the ship's sail is a screen: real game footage, warped strip by strip to sit behind the crew
  const Q = [[.3896, .1591], [.7906, .141], [.7486, .6667], [.3298, .6073]]; OF.width = 480; OF.height = 448; PO.src = 'v/play.webp';
  const screen = (w, hh) => {
    if (VD.readyState > 1) o.drawImage(VD, 0, 0, 480, 448); else if (PO.naturalWidth) o.drawImage(PO, 0, 0, 480, 448);
    const n = 28, q = Q.map(([x, y]) => [(x - .5) * w, (y - 1) * hh]), at2 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    for (let i = 0; i < n; i++) { const L = at2(q[0], q[3], i / n), R = at2(q[1], q[2], i / n), M = at2(q[0], q[3], (i + 1) / n), sh = 448 / n; c.save(); c.transform((R[0] - L[0]) / 480, (R[1] - L[1]) / 480, (M[0] - L[0]) / sh, (M[1] - L[1]) / sh, L[0], L[1]); c.drawImage(OF, 0, i * sh, 480, Math.min(sh + 5, 448 - i * sh), 0, 0, 480, Math.min(sh + 5, 448 - i * sh)); c.restore(); }
  };
  if (!RM) { VD.src = 'v/play.mp4'; const go = () => VD.play().catch(() => {}); seenBy(cv, s => s ? go() : VD.pause()); addEventListener('pointerdown', go, { once: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden && on) go(); }); }
  const draw = () => {
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); const s = W < 760 ? .8 : 1;
    wave(2.4, -24, '#8BE6F7', '#2EC4E8', .6); wave(1.1, -10, '#4FD5F0', '#17B2DF', .8);
    if (B.naturalWidth) { const w = bw(), hh = w * B.naturalHeight / B.naturalWidth; c.save(); c.translate(bx(), lv() + by + hh * .13); c.rotate(br * .45); screen(w, hh); c.drawImage(B, -w / 2, -hh, w, hh); c.restore(); cv._b = [bx() - w * .46, lv() + by - hh * .8, w * .92, hh]; }
    wave(0, 0, '#28C3E9', '#0E9FD8', 1);
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let x = -6; x <= W + 12; x += 12) c.lineTo(x, lv() + amb(x, 0) + at(x)); c.stroke();
    c.fillStyle = '#ffffff55'; for (let i = 0; i < 9; i++) { const x = (i * 197 + t * 14 * (1 + i % 3)) % (W + 160) - 80, y = lv() + 34 + (i * 37 % 100) / 100 * (H - lv() - 50); c.beginPath(); c.roundRect(x, y, 34 + i % 4 * 18, 5, 3); c.fill(); }
    c.fillStyle = '#E9FBFF'; for (const p of drops) { c.beginPath(); c.arc(p.x, p.y, p.r * s, 0, 7); c.fill(); }
  };
  const loop = n => { if (!on) return; requestAnimationFrame(loop); if (document.hidden) return; const d = last ? Math.min(.033, (n - last) / 1000) : .016; last = n; step(d); draw(); };
  const P = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointermove', e => { const [x, y] = P(e); if (lx !== null && Math.abs(y - lv()) < 70) poke(x, clamp((x - lx) * 3.2, -120, 120) * -.8); lx = x; });
  cv.addEventListener('pointerleave', () => lx = null);
  cv.addEventListener('click', e => { const [x, y] = P(e), b = cv._b; if (b && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) { jump = 340; const q = cv.getBoundingClientRect(); toys(q.left + b[0] + b[2] * .66, q.top + b[1] + b[3] * .12, ['coin'], 14, 62); poke(x, 330); splash(x - b[2] * .3, lv(), 12, 300); splash(x + b[2] * .3, lv(), 12, 300); setTimeout(() => poke(bx(), 420), 620); } else { poke(x, 430); splash(x, lv() + at(x), 18, 330); } });
  if (RM) { const f = () => { step(.016); draw(); }; B.onload = PO.onload = f; f(); addEventListener('resize', f); } else { seenBy(cv, s => { if (s && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!s) on = false; }); requestAnimationFrame(loop); setTimeout(() => poke(W * .2, 300), 500); }
}

/* ---------- the diver sinks with you, a spring behind, and breathes bubbles ---------- */
const bubbles = [];
{
  const cv = $('#bub'), c = cv.getContext('2d'), dv = $('#diver'), deep = $('#deep'), secs = $$('#deep section'); let W, H, k, last = 0, x = innerWidth * .8, y = -200, vx = 0, vy = 0, face = 1, t = 0, breath = 1, sy = scrollY, amb = 0;
  const size = () => { [W, H, k] = fit(cv, 1.5); }; size(); addEventListener('resize', size); const SIDE = [.955, .04, .94, .07, .92, .25];
  const loop = n => {
    requestAnimationFrame(loop); if (document.hidden) return; const d = last ? Math.min(.033, (n - last) / 1000) : .016; last = n; t += d;
    const top = deep.getBoundingClientRect().top, under = top < H * .55, w = dv.offsetWidth, small = W < 760, ds = scrollY - sy; sy = scrollY;
    if (under) {
      let i = 0; secs.forEach((s, j) => { if (s.getBoundingClientRect().top < H * .5) i = j; });
      const calm = i < 2; const tx = calm ? W * 1.15 : small ? W * (i % 2 ? .14 : .86) : W * SIDE[Math.max(0, i - 1)], ty = Math.max(top + 90, H * (small ? .9 : i === 6 ? .56 : .8)) + Math.sin(t * 1.4) * 14; vx += ((tx - x) * 7 - vx * 3.6) * d; vy += ((ty - y) * 9 - vy * 4.4) * d; vy -= clamp(ds, -60, 60) * 1.5; x += vx * d; y += vy * d;
      if (i === 5 && !small && Math.abs(vx) < 60) face = 1; else if (Math.abs(vx) > 60) face = vx < 0 ? -1 : 1; dv.style.opacity = small ? .95 : 1; dv.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - w * .6).toFixed(1)}px) scaleX(${face}) rotate(${clamp(vy * .035, -26, 26).toFixed(1)}deg)`;
      breath -= d * (1 + Math.min(4, Math.abs(ds) * .1)); if (breath < 0 && !calm) { breath = rnd(.25, .8); bubbles.push({ x: x - face * w * .1, y: y - w * .5, r: rnd(3, small ? 8 : 13), p: rnd(0, 6), v: rnd(70, 140) }); }
      amb -= d; if (amb < 0 && !calm) { amb = 1.1; bubbles.push({ x: rnd(0, W), y: H + 20, r: rnd(2, 8), p: rnd(0, 6), v: rnd(50, 120) }); }
    } else { dv.style.opacity = 0; x = W * .7; y = Math.min(H * .5, top); vx = vy = 0; }
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); const surf = Math.max(-20, top - 6);
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; if (b.pop) { b.r += 190 * d; b.a = (b.a ?? 1) - d * 4; if (b.a <= 0) { bubbles.splice(i, 1); continue; } c.globalAlpha = b.a; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y - ds, b.r, 0, 7); c.stroke(); c.globalAlpha = 1; b.y -= ds; continue; }
      b.y -= b.v * d + ds * .9; b.x += (b.vx || 0) * d + Math.sin(t * 3 + b.p) * .5; if (b.vx) b.vx *= .96; if (b.y < surf || b.y > H + 500 || bubbles.length > 90) { bubbles.splice(i, 1); continue; }
      c.fillStyle = '#ffffff26'; c.strokeStyle = '#ffffff99'; c.lineWidth = 1.6; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffffffd0'; c.beginPath(); c.arc(b.x - b.r * .35, b.y - b.r * .35, b.r * .2, 0, 7); c.fill(); }
  };
  if (!RM) requestAnimationFrame(loop);
}
const burst = (x, y, n = 14, ring = 60) => { if (RM) return; bubbles.push({ x, y, r: ring, pop: 1 }); for (let i = 0; i < n; i++) { const a = rnd(0, 6.28); bubbles.push({ x: x + Math.cos(a) * ring, y: y + Math.sin(a) * ring, vx: Math.cos(a) * 260, v: rnd(60, 220), r: rnd(3, 12), p: rnd(0, 6) }); } };

/* ---------- treasure hunt: five coins hidden on the way down ---------- */
let openChest = () => {};
{
  const pu = $('#purse'), num = $('b', pu); let n = 0;
  $$('.hc').forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('got')) return; const a = b.getBoundingClientRect(), z = $('img', pu).getBoundingClientRect(), f = document.createElement('img'); f.src = 'img/coin.webp'; f.className = 'fly'; f.alt = ''; document.body.append(f); b.classList.add('got'); burst(a.left + a.width / 2, a.top + a.height / 2, 10, 34);
    const add = () => { f.remove(); num.textContent = ++n; pu.setAttribute('aria-label', `เก็บเหรียญได้ ${n} จาก 5`); pu.classList.remove('got'); void pu.offsetWidth; pu.classList.add('got'); if (n === 5) { pu.classList.add('all'); $('#tip').textContent = 'เก็บครบ 5 เหรียญ เก่งมาก!'; window.__full = true; } };
    if (RM || !f.animate) return add(); const s = z.width / 56; f.animate([{ transform: `translate(${a.left}px,${a.top}px) scale(1)` }, { transform: `translate(${(a.left + z.left) / 2}px,${Math.min(a.top, z.top) + Math.abs(a.top - z.top) * .25 - 40}px) scale(1.7) rotate(200deg)`, offset: .45 }, { transform: `translate(${z.left - 28 + z.width / 2}px,${z.top - 28 + z.height / 2}px) scale(${s}) rotate(360deg)` }], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = add;
  }));
}


/* ---------- toys that burst out of whatever you tap ---------- */
const toys = (x, y, names, n = 10, sz = 78) => { if (RM) return; for (let i = 0; i < n; i++) { const e = new Image(); e.src = `img/${names[i % names.length]}.webp`; e.className = 'toy'; e.alt = ''; const s = rnd(sz * .6, sz * 1.15); e.style.width = s + 'px'; document.body.append(e); let px = x - s / 2, py = y - s / 2, vx = rnd(-1, 1) * Math.min(640, innerWidth * .8), vy = rnd(-1150, -520), a = rnd(-40, 40), va = rnd(-420, 420), l = 0, t = i * -.018; const f = n2 => { const d = l ? Math.min(.033, (n2 - l) / 1000) : .016; l = n2; t += d; if (t > 0) { vy += 1750 * d; px += vx * d; py += vy * d; a += va * d; } e.style.transform = `translate(${px}px,${py}px) rotate(${a}deg) scale(${clamp(t * 6, .1, 1)})`; if (t < 2.2 && py < innerHeight + 200) requestAnimationFrame(f); else e.remove(); }; requestAnimationFrame(f); } };
const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- try it: build the missing bits of a level, then the hamster plays it ---------- */
{
  const cv = $('#lab'), c = cv.getContext('2d'), tx = $('#lt'), go = $('#go'), H0 = img('h0'), H1 = img('h1'), H2 = img('h2'), H3 = img('h3'), BL = img('blk'), FL = img('flag'), C0 = img('chest0'), C1 = img('chest1');
  const MAPS = { d: { h: [1, 1, 0, 0, 1, 2, 0, 0, 1, 1, 1], g: [[2, 0], [3, 0], [6, 1], [7, 0]] }, m: { h: [1, 1, 0, 0, 2, 0, 2], g: [[2, 0], [3, 0], [5, 1]] } };
  let W, H, k, S, N, M, key, ox, base, mine = new Map(), got = new Set(), st = 'idle', px = 0, py = 1, seg = null, t = 0, on = false, last = 0, won = false, auto = 0, bump = 0, hov = null;
  const say = s => { if (tx.textContent !== s) { tx.textContent = s; tx.classList.remove('pop'); void tx.offsetWidth; tx.classList.add('pop'); } };
  const size = () => { [W, H, k] = fit(cv); const kk = W < 700 ? 'm' : 'd'; if (kk !== key) { key = kk; M = MAPS[kk]; N = M.h.length; mine.clear(); got.clear(); home(); } S = Math.min(W / N, H / 3.95); ox = (W - S * N) / 2; base = H - S * .12; };
  const home = () => { px = 0; py = M.h[0]; seg = null; st = 'idle'; won = false; got.clear(); };
  const has = (x, y) => y >= 0 && x >= 0 && x < N && (y < M.h[x] || mine.has(x + ',' + y)), open = () => M.g.filter(([x, y]) => !mine.has(x + ',' + y));
  const next = () => { const x = Math.round(px) + 1; if (x >= N) return; let y = py; if (has(x, y)) { if (has(x, y + 1)) { st = 'wall'; bump = .7; say('สูงไป ลองทำเป็นขั้นบันได'); return; } y++; } else { while (y > 0 && !has(x, y - 1)) y--; if (!y) { st = 'fall'; seg = { a: px, y: py, t: 0 }; return; } } seg = { a: px, b: x, y: py, z: y, t: 0, hop: y !== py }; };
  const run = () => { clearTimeout(auto); home(); st = 'run'; say('ลุ้น ๆ ...'); next(); };
  const put = (x, y) => { const id = x + ',' + y; if (st === 'run' || st === 'fall') return; if (won) home(); if (mine.has(id)) mine.delete(id); else if (x > 0 && x < N - 1 && y < 4 && !has(x, y)) mine.set(id, t); else return; clearTimeout(auto); const o = open().length; if (o) say(o === 1 ? 'อีกบล็อกเดียว!' : `อีก ${o} บล็อก`); else { say('ครบแล้ว ไปเลย!'); auto = setTimeout(run, 650); } };
  const cell = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left - ox) / S), Math.floor((base - (e.clientY - r.top)) / S)]; };
  cv.addEventListener('click', e => put(...cell(e))); cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hov = cell(e); }); cv.addEventListener('pointerleave', () => hov = null);
  cv.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); const o = open()[0]; if (o) put(...o); else run(); }); go.addEventListener('click', run);
  const win = () => { st = 'win'; won = true; say('สำเร็จ! นี่คือด่านแรกของน้อง'); go.textContent = 'เล่นอีกรอบ'; const r = cv.getBoundingClientRect(); toys(r.left + ox + (N - .5) * S, r.top + base - (py + .6) * S, ['coin', 'coin', 'tick'], 18, 66); };
  const step = d => {
    t += d; if (st === 'wall') { bump -= d; if (bump <= 0) home(); return; } if (!seg) return; seg.t += d;
    if (st === 'fall') { const f = seg.t; px = seg.a + Math.min(1, f / .3) * .95; py = seg.y + Math.min(f, .3) * 1.4 - Math.max(0, f - .2) ** 2 * 14; if (f > 1.15) { home(); say('ตกน้ำ! เติมบล็อกอีกนิด'); } return; }
    const f = Math.min(1, seg.t / (seg.hop ? .42 : .27)); px = seg.a + (seg.b - seg.a) * f; seg.v = seg.y + (seg.z - seg.y) * f + (seg.hop ? Math.sin(f * Math.PI) * .55 : 0); got.add(Math.round(px));
    if (f >= 1) { py = seg.z; px = seg.b; seg = null; if (px >= N - 1) win(); else next(); }
  };
  const pic = (i, x, y, w, h = w * i.naturalHeight / i.naturalWidth) => i.naturalWidth && c.drawImage(i, x - w / 2, y - h, w, h);
  const draw = () => {
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); const X = x => ox + (x + .5) * S, Y = y => base - y * S;
    for (const [x, y] of open()) { const p = .5 + .5 * Math.sin(t * 5 - x * .6), z = S * (.4 + p * .035); c.fillStyle = `rgba(255,255,255,${.16 + p * .26})`; c.strokeStyle = '#fff'; c.lineWidth = Math.max(3, S * .035); c.setLineDash([S * .13, S * .1]); c.beginPath(); c.roundRect(X(x) - z, Y(y + .5) - z, z * 2, z * 2, S * .16); c.fill(); c.stroke(); c.setLineDash([]); c.lineCap = 'round'; c.lineWidth = S * .08; c.beginPath(); c.moveTo(X(x) - S * .13, Y(y + .5)); c.lineTo(X(x) + S * .13, Y(y + .5)); c.moveTo(X(x), Y(y + .5) - S * .13); c.lineTo(X(x), Y(y + .5) + S * .13); c.stroke(); }
    if (hov && st === 'idle' && hov[0] > 0 && hov[0] < N - 1 && hov[1] >= 0 && hov[1] < 4 && !has(...hov)) { c.globalAlpha = .4; pic(BL, X(hov[0]), Y(hov[1]), S, S); c.globalAlpha = 1; }
    for (let x = 0; x < N; x++) for (let y = 0; y < M.h[x]; y++) pic(BL, X(x), Y(y) + 1, S + 1, S + 1);
    for (const [id, a] of mine) { const [x, y] = id.split(',').map(Number), f = clamp((t - a) / .35), z = f < 1 ? 1 + Math.sin(f * Math.PI) * .22 : 1; pic(BL, X(x), Y(y) + 1 + (z - 1) * S * .5, (S + 1) * z, (S + 1) * z); }
    M.g.forEach(([x, y]) => { if (!got.has(x)) { const s = S * .42; c.save(); c.translate(X(x), Y(y + 1.62) + Math.sin(t * 3 + x) * S * .05); c.scale(Math.cos(t * 2.4 + x) * .35 + .65, 1); pic(COIN, 0, s / 2, s); c.restore(); } });
    pic(FL, X(1) - S * .1, Y(M.h[1]) + 3, S * .5); pic(won ? C1 : C0, X(N - 1), Y(M.h[N - 1]) + S * .06, S * (won ? 1.02 : .92));
    const yy = seg && seg.v !== undefined ? seg.v : py, h = S * 1.08; let i = H0, dx = 0, dy = 0, a = 0; if (st === 'run') { i = seg && seg.hop ? H2 : Math.sin(t * 22) > 0 ? H1 : H0; dy = seg && !seg.hop ? -Math.abs(Math.sin(t * 22)) * S * .05 : 0; } else if (st === 'fall') { i = H3; a = Math.max(0, (seg ? seg.t : 0) - .3) * 3; } else if (st === 'wall') { i = H3; dx = Math.sin(t * 50) * S * .03; } else if (st === 'win') { i = H2; dy = -Math.abs(Math.sin(t * 6)) * S * .3; dx = -S * .62; }
    const sq = st === 'idle' ? 1 + Math.sin(t * 3.2) * .02 : 1; c.save(); c.translate(X(px) + dx, Y(yy) + dy + S * .03); if (a) { c.translate(0, -h / 2); c.rotate(a); c.translate(0, h / 2); } c.scale(2 - sq, sq); if (i.naturalWidth) pic(i, 0, 0, h * i.naturalWidth / i.naturalHeight, h); c.restore();
  };
  size(); new ResizeObserver(() => { size(); draw(); }).observe(cv);
  const loop = n => { if (!on) return; requestAnimationFrame(loop); const d = last ? Math.min(.033, (n - last) / 1000) : .016; last = n; step(d); draw(); };
  seenBy(cv, s => { if (s && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!s) on = false; });
  window.__lab = () => ({ st, won, cells: open().map(([x, y]) => { const r = cv.getBoundingClientRect(); return [r.left + ox + (x + .5) * S, r.top + base - (y + .5) * S]; }) });
}

/* ---------- logo letters ---------- */
{
  const h = $('#top'); h.classList.add('logoin'); setTimeout(() => h.classList.remove('logoin'), 1700);
  $$('#logo button').forEach((b, k) => b.addEventListener('click', () => { const g = $$('#logo .lg').map(r => r.children[k]); g.forEach(e => e.classList.remove('hit')); void b.offsetWidth; g.forEach(e => e.classList.add('hit')); setTimeout(() => g.forEach(e => e.classList.remove('hit')), 760); toys(...mid(b), ['coin'], 7, 52); }));
  addEventListener('load', () => setTimeout(() => 'tick,bulb,pencil,rocket,island,puzzle,gift,laptop,pad,phones,chat'.split(',').forEach(n => { new Image().src = `img/${n}.webp`; }), 2500));
}

/* ---------- why: character select ---------- */
{
  const st = $('#st'), hb = $('#hero1'), im = $$('img', hb), bs = $$('#pk button'), w = $('#big3'); const hint = $('#hint'); let cur = -1, seen = false, tm = 0, mine = false;
  const go = i => { if (i === cur) return; cur = i; im.forEach((e, k) => e.classList.toggle('on', k === i)); bs.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('nx', !mine && k === (i + 1) % 4); }); st.style.setProperty('--c', bs[i].dataset.c); w.textContent = bs[i].dataset.w; w.classList.remove('in'); void w.offsetWidth; w.classList.add('in'); };
  const arm = (d = 3000) => { clearTimeout(tm); if (seen && !RM && !mine) tm = setTimeout(() => { go((cur + 1) % 4); arm(); }, d); }, pop = () => { mine = true; hint.classList.add('off'); bs.forEach(b => b.classList.remove('nx')); hb.classList.remove('tap'); void hb.offsetWidth; hb.classList.add('tap'); setTimeout(() => hb.classList.remove('tap'), 560); toys(...mid(hb), bs[cur].dataset.p.split(','), innerWidth < 760 ? 9 : 14); };
  bs.forEach((b, i) => b.addEventListener('click', () => { mine = true; clearTimeout(tm); go(i); setTimeout(pop, 260); })); hb.addEventListener('click', () => { clearTimeout(tm); pop(); });
  go(0); seenBy(st, s => { seen = s; arm(); }, { threshold: .35 });
}

/* ---------- showcase: the next clip rises like a bubble ---------- */
{
  const sc = $('#scr'), vs = $$('video', sc), bt = $$('.tb button'), cr = $('#cred'); let cur = -1, seen = false, tm = 0, held = false;
  const play = v => { if (!v.src) v.src = v.dataset.src; if (seen && !RM) v.play().catch(() => {}); };
  const go = i => { if (i === cur) return; const old = vs[cur]; vs.forEach(v => v.classList.remove('was', 'on')); if (old) old.classList.add('was'); cur = i; sc.style.setProperty('--cx', (16.7 + i * 33.3) + '%'); void sc.offsetWidth; vs[i].classList.add('on'); play(vs[i]); setTimeout(() => vs.forEach((v, k) => k !== cur && v.pause()), 950); cr.textContent = bt[i].dataset.c; bt.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); arm(); };
  const arm = () => { clearTimeout(tm); if (seen && !RM && !held) tm = setTimeout(() => go((cur + 1) % 3), 6500); };
  bt.forEach((b, i) => b.addEventListener('click', () => go(i))); go(0);
  seenBy(sc, s => { seen = s; if (s) { play(vs[cur]); const b = bt[cur]; b.setAttribute('aria-pressed', false); void b.offsetWidth; b.setAttribute('aria-pressed', true); arm(); } else { vs.forEach(v => v.pause()); clearTimeout(tm); } }, { threshold: .3 });
}

/* ---------- plan: drag the coin, the clock rolls ---------- */
{
  const tk = $('#tk'), bs = $$('button', tk), kn = $('.kn', tk), tmE = $('.tm'), wt = $('.wt'), ics = $$('.ic img'); let cur = -1, seen = false, tm = 0, drag = false, touched = false;
  bs.forEach(b => { b.dataset.h = b.textContent; b.innerHTML = `<b>${b.textContent}</b>`; });
  const cols = [0, 1, 2, 3, 4].map(i => { const s = document.createElement('span'); s.innerHTML = i === 2 ? '<i>:</i>' : Array.from({ length: 10 }, (_, d) => `<i>${d}</i>`).join(''); tmE.append(s); return s; });
  const cx = i => bs[i].parentElement.offsetLeft + bs[i].offsetWidth / 2, place = x => { kn.style.left = x + 'px'; $('img', kn).style.rotate = x * 1.6 + 'deg'; };
  const go = i => { if (i !== cur) { cur = i; const T = bs[i].dataset.h; cols.forEach((s, k) => { if (k !== 2) s.style.transform = `translateY(-${T[k]}em)`; }); wt.textContent = bs[i].dataset.t; ics.forEach((m, k) => m.classList.toggle('on', k === i)); bs.forEach((b, k) => b.setAttribute('aria-current', k === i)); } if (!drag) place(cx(i)); };
  const arm = () => { clearTimeout(tm); if (seen && !RM && !touched) tm = setTimeout(() => { go((cur + 1) % bs.length); arm(); }, 2800); };
  const nxt = () => { touched = true; go((cur + 1) % bs.length); toys(...mid($('#ic')), [['island', 'coin'], ['pencil', 'pad'], ['gift', 'phones', 'coin'], ['coin']][cur], 8, 64); }; $('#ic').addEventListener('click', nxt); $('#ct').addEventListener('click', nxt);
  bs.forEach((b, i) => { b.setAttribute('aria-label', b.dataset.h + ' ' + b.dataset.t); b.addEventListener('click', () => { touched = true; go(i); arm(); }); });
  const X = e => clamp(e.clientX - tk.getBoundingClientRect().left, cx(0), cx(bs.length - 1)), near = x => bs.reduce((m, _, i) => Math.abs(cx(i) - x) < Math.abs(cx(m) - x) ? i : m, 0);
  kn.addEventListener('pointerdown', e => { drag = touched = true; tk.classList.add('drag'); kn.setPointerCapture(e.pointerId); clearTimeout(tm); e.preventDefault(); }); kn.style.touchAction = 'none';
  kn.addEventListener('pointermove', e => { if (!drag) return; const x = X(e); place(x); go(near(x)); }); const up = () => { if (!drag) return; drag = false; tk.classList.remove('drag'); go(cur); }; kn.addEventListener('pointerup', up); kn.addEventListener('pointercancel', up);
  go(0); addEventListener('resize', () => place(cx(cur))); if (document.fonts) document.fonts.ready.then(() => place(cx(cur))); seenBy($('#ck'), s => { seen = s; arm(); }, { threshold: .4 });
}

/* ---------- golden tickets: tilt with you, flick to spin ---------- */
$$('.tw').forEach((w, k) => {
  const S = $('.tkt', w).style; let on = false, rx = 8, ry = -16, vy = 0, tx = 8, ty = -16, drag = null, last = 0, t = k * 1.3, free = 0;
  addEventListener('pointermove', e => { if (!on) return; if (drag !== null) { const d = e.clientX - drag; drag = e.clientX; ry += d * .5; vy = d * 26; return; } if (e.pointerType !== 'mouse') return; free = 0; const r = w.getBoundingClientRect(); ty = clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1) * 34; tx = clamp((r.top + r.height / 2 - e.clientY) / r.height, -1, 1) * 18; });
  w.addEventListener('pointerdown', e => { drag = e.clientX; }); const up = () => { drag = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const loop = n => { if (!on) return; requestAnimationFrame(loop); const d = last ? Math.min(.05, (n - last) / 1000) : .016; last = n; t += d; free += d; if (free > 1.5) { ty = Math.sin(t * .9) * 24; tx = 7 + Math.cos(t * .7) * 6; }
    if (drag === null) { if (Math.abs(vy) > 90) { ry += vy * d; vy *= Math.pow(.25, d); } else { vy = 0; const base = Math.round(ry / 360) * 360; ry += (base + ty - ry) * Math.min(1, d * 4); } } rx += (tx - rx) * Math.min(1, d * 5); S.setProperty('--rx', rx.toFixed(2) + 'deg'); S.setProperty('--ry', ry.toFixed(2) + 'deg'); S.setProperty('--g', (Math.sin(ry * Math.PI / 90) * 50).toFixed(2)); };
  if (!RM) seenBy(w, s => { if (s && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!s) { on = false; drag = null; } });
});

/* ---------- the chest: coins with weight. They land, pile up, and you can kick them around ---------- */
{
  const cv = $('#gold'), c = cv.getContext('2d'), ch = $('#chest'), end = $('#end'); let W = 0, H = 0, k = 1, on = false, last = 0, P = [], m = { x: -999, y: -999, vx: 0, vy: 0 }, opened = false;
  const size = () => { [W, H, k] = fit(cv, 1.5); }; size(); new ResizeObserver(size).observe(cv);
  const floor = x => { const u = (x / W - .5) * 1.0; return H * .955 + u * u * H * .09; };
  const pour = n => { const e = end.getBoundingClientRect(), r = ch.getBoundingClientRect(), x = r.left - e.left + r.width / 2, y = r.top - e.top + r.height * .45, s = W < 760 ? 17 : 25; for (let i = 0; i < n; i++) setTimeout(() => { if (P.length > (W < 760 ? 60 : 110)) P.shift(); P.push({ x: x + rnd(-r.width * .25, r.width * .25), y, vx: rnd(-1, 1) * Math.min(620, W * .75), vy: rnd(-1250, -620), r: rnd(s * .75, s * 1.15), a: rnd(0, 6), w: rnd(-9, 9), s: rnd(0, 6), sv: rnd(5, 13) }); if (!on) start(); }, i * 16); };
  const step = d => {
    for (const p of P) { p.vy += 1700 * d; const dx = p.x - m.x, dy = p.y - m.y, l = Math.hypot(dx, dy); if (l < 74) { p.vx += dx / l * 900 * d * 6 + m.vx * .25; p.vy += dy / l * 900 * d * 6 - 60; p.sv = 9; } p.x += p.vx * d; p.y += p.vy * d; p.a += p.w * d; p.s += p.sv * d; const f = floor(p.x) - p.r * .8; if (p.y > f) { p.y = f; p.vy *= -.42; if (Math.abs(p.vy) < 60) p.vy = 0; p.vx *= .9; p.w = p.vx * .02; p.sv *= .8; } if (p.x < p.r) { p.x = p.r; p.vx *= -.6; } if (p.x > W - p.r) { p.x = W - p.r; p.vx *= -.6; } }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, R = (a.r + b.r) * .86; if (Math.abs(dx) > R || Math.abs(dy) > R) continue; const l = Math.hypot(dx, dy) || .1; if (l < R) { const q = (R - l) / 2, nx = dx / l, ny = dy / l; a.x -= nx * q; a.y -= ny * q; b.x += nx * q; b.y += ny * q; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { a.vx += rv * nx * .6; a.vy += rv * ny * .6; b.vx -= rv * nx * .6; b.vy -= rv * ny * .6; } } }
    m.vx *= .8; m.vy *= .8;
  };
  const draw = () => { c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); if (!COIN.naturalWidth) return; for (const p of P) { const q = Math.abs(p.sv) < 1.2 ? 1 : Math.cos(p.s), sx = Math.max(.16, Math.abs(q)); c.save(); c.translate(p.x, p.y); c.rotate(p.a * .4); if (sx < .5) { c.fillStyle = '#D88E00'; c.beginPath(); c.ellipse(3, 0, p.r * sx, p.r, 0, 0, 7); c.fill(); } c.scale(sx, 1); c.drawImage(COIN, -p.r, -p.r, p.r * 2, p.r * 2); c.restore(); } };
  const loop = n => { if (!on) return; requestAnimationFrame(loop); if (document.hidden) return; const d = last ? Math.min(.026, (n - last) / 1000) : .016; last = n; step(d); draw(); }, start = () => { on = true; last = 0; requestAnimationFrame(loop); };
  openChest = () => { const more = opened; opened = true; ch.classList.add('open'); $('#tip').classList.add('o'); $('#cheer').classList.add('on'); ch.setAttribute('aria-label', 'แตะให้เหรียญพุ่งอีก'); if (!window.__full) $('#tip').textContent = 'แตะอีกได้เลย'; if (RM) return; pour(more ? 14 : window.__full ? (W < 760 ? 58 : 105) : (W < 760 ? 34 : 62)); };
  ch.addEventListener('click', openChest);
  end.addEventListener('pointermove', e => { const r = end.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; m.vx = clamp((x - m.x) * 8, -500, 500); m.vy = clamp((y - m.y) * 8, -500, 500); m.x = x; m.y = y; }); end.addEventListener('pointerleave', () => { m.x = m.y = -999; });
  seenBy(ch, s => { if (s && window.__full && !opened) setTimeout(openChest, 500); }, { threshold: .7 }); seenBy(end, s => { if (!s) on = false; else if (P.length && !on && !RM) start(); });
  window.__gold = () => P.length;
}

/* ---------- headings rise, header button ---------- */
{
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px 60px' }); $$('.r').forEach(e => io.observe(e));
  const b = $('#bar .btn'), f = () => b.classList.toggle('off', scrollY < innerHeight * .6 || $('#end').getBoundingClientRect().top < innerHeight * .5); f(); addEventListener('scroll', f, { passive: true });
}
})();
