(() => {
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
const img = n => { const i = new Image(); i.src = `img/${n}.webp`; return i; }, COIN = img('coin');
const seenBy = (el, fn, o) => new IntersectionObserver(e => fn(e[e.length - 1].isIntersecting), o).observe(el);
const fit = (cv, cap = 1.75) => { const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, cap), w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return [r.width, r.height, k]; };

/* ---------- surface: real springy water. Touch it and it splashes, the laptop raft rides whatever you make ---------- */
{
  const cv = $('#sea'), c = cv.getContext('2d'), B = img('make'), N = 150, h = new Float32Array(N), v = new Float32Array(N); let W, H, k, on = true, t = 0, drops = [], by = 0, bv = 0, br = 0, jump = 0, last = 0, lx = null;
  const size = () => { [W, H, k] = fit(cv); }; size(); new ResizeObserver(size).observe(cv);
  const tall = () => W < 760 || W < H, lv = () => H * (tall() ? .9 : .87), amb = (x, z) => Math.sin(x * .0062 + t * 1.15 + z) * 9 + Math.sin(x * .0135 - t * 1.6 + z * 2) * 5;
  const at = x => { const f = clamp(x / W) * (N - 1), i = Math.min(N - 2, f | 0); return h[i] + (h[i + 1] - h[i]) * (f - i); };
  const poke = (x, f) => { if (W < 760) f *= .6; const i = clamp(x / W) * (N - 1); for (let j = 0; j < N; j++) { const d = (j - i) * W / N / 46; v[j] += f * Math.exp(-d * d); } };
  const splash = (x, y, n, p) => { for (let i = 0; i < n; i++) drops.push({ x, y, vx: rnd(-p, p) * .7, vy: rnd(-p * 1.5, -p * .3), r: rnd(3, 10) }); };
  const bw = () => tall() ? Math.min(W * .98, H * .455) : Math.min(W * .49, H * .95);
  const bx = () => tall() ? W * .5 : W - Math.max(W * .015, 24) - bw() / 2;
  const step = d => {
    t += d; for (let s = 0; s < 2; s++) { for (let i = 0; i < N; i++) { const l = h[Math.max(0, i - 1)], r = h[Math.min(N - 1, i + 1)]; v[i] += ((l + r - 2 * h[i]) * 210 - h[i] * 7) * d * .5; v[i] *= .994; } for (let i = 0; i < N; i++) h[i] += v[i] * d * .5; }
    const x = bx(), ty = at(x) + amb(x, 0), sl = (at(x + 60) + amb(x + 60, 0) - at(x - 60) - amb(x - 60, 0)) / 120; bv += ((ty - by) * 70 - bv * 7) * d; if (jump) { bv = -jump; jump = 0; } by += bv * d; br += (clamp(sl, -.4, .4) - br) * Math.min(1, d * 6);
    drops = drops.filter(p => { p.vy += 1100 * d; p.x += p.vx * d; p.y += p.vy * d; return p.y < H + 20; });
  };
  const wave = (z, dy, top, bot, m) => { const g = c.createLinearGradient(0, lv() - 20, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, lv() + dy + amb(x, z) * m + at(x) * m); c.lineTo(W, H); c.fill(); };
  const draw = () => {
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); const s = W < 760 ? .8 : 1;
    wave(2.4, -24, '#8BE6F7', '#2EC4E8', .6); wave(1.1, -10, '#4FD5F0', '#17B2DF', .8);
    if (B.naturalWidth) { const w = bw(), hh = w * B.naturalHeight / B.naturalWidth; c.save(); c.translate(bx(), lv() + by + hh * .1); c.rotate(br * .45); c.drawImage(B, -w / 2, -hh, w, hh); c.restore(); cv._b = [bx() - w * .46, lv() + by - hh * .8, w * .92, hh]; }
    wave(0, 0, '#28C3E9', '#0E9FD8', 1);
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let x = -6; x <= W + 12; x += 12) c.lineTo(x, lv() + amb(x, 0) + at(x)); c.stroke();
    c.fillStyle = '#ffffff55'; for (let i = 0; i < 9; i++) { const x = (i * 197 + t * 14 * (1 + i % 3)) % (W + 160) - 80, y = lv() + 34 + (i * 37 % 100) / 100 * (H - lv() - 50); c.beginPath(); c.roundRect(x, y, 34 + i % 4 * 18, 5, 3); c.fill(); }
    c.fillStyle = '#E9FBFF'; for (const p of drops) { c.beginPath(); c.arc(p.x, p.y, p.r * s, 0, 7); c.fill(); }
  };
  const loop = n => { if (!on) return; requestAnimationFrame(loop); if (document.hidden) return; const d = last ? Math.min(.033, (n - last) / 1000) : .016; last = n; step(d); draw(); };
  const P = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointermove', e => { const [x, y] = P(e); if (lx !== null && Math.abs(y - lv()) < 70) poke(x, clamp((x - lx) * 3.2, -120, 120) * -.8); lx = x; });
  cv.addEventListener('pointerleave', () => lx = null);
  cv.addEventListener('click', e => { const [x, y] = P(e), b = cv._b; if (b && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) { jump = 340; const q = cv.getBoundingClientRect(); toys(q.left + b[0] + b[2] * .76, q.top + b[1] + b[3] * .1, ['coin'], 14, 62); poke(x, 330); splash(x - b[2] * .3, lv(), 12, 300); splash(x + b[2] * .3, lv(), 12, 300); setTimeout(() => poke(bx(), 420), 620); } else { poke(x, 430); splash(x, lv() + at(x), 18, 330); } });
  if (RM) { const f = () => { step(.016); draw(); }; B.onload = f; f(); addEventListener('resize', f); } else { seenBy(cv, s => { if (s && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!s) on = false; }); requestAnimationFrame(loop); setTimeout(() => poke(W * .2, 300), 500); }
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
      const calm = i === 0; const tx = calm ? W * 1.15 : small ? W * (i % 2 ? .14 : .86) : W * SIDE[i], ty = Math.max(top + 90, H * (small ? .9 : i === 5 ? .56 : .8)) + Math.sin(t * 1.4) * 14; vx += ((tx - x) * 7 - vx * 3.6) * d; vy += ((ty - y) * 9 - vy * 4.4) * d; vy -= clamp(ds, -60, 60) * 1.5; x += vx * d; y += vy * d;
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

/* ---------- get: the ticket is the star ---------- */
$('#gm').addEventListener('click', e => { const b = e.currentTarget; b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); setTimeout(() => b.classList.remove('tap'), 560); toys(...mid($('img', b)), ['tick', 'coin'], innerWidth < 760 ? 10 : 16, 92); });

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
  const arm = () => { clearTimeout(tm); if (seen && !RM && !touched) tm = setTimeout(() => { go((cur + 1) % 6); arm(); }, 2800); };
  const nxt = () => { touched = true; go((cur + 1) % 6); toys(...mid($('#ic')), [['rocket', 'coin'], ['island', 'coin'], ['pencil', 'pad'], ['coin'], ['gift', 'phones', 'coin'], ['coin']][cur], 8, 64); }; $('#ic').addEventListener('click', nxt); $('#ct').addEventListener('click', nxt);
  bs.forEach((b, i) => { b.setAttribute('aria-label', b.dataset.h + ' ' + b.dataset.t); b.addEventListener('click', () => { touched = true; go(i); arm(); }); });
  const X = e => clamp(e.clientX - tk.getBoundingClientRect().left, cx(0), cx(5)), near = x => bs.reduce((m, _, i) => Math.abs(cx(i) - x) < Math.abs(cx(m) - x) ? i : m, 0);
  kn.addEventListener('pointerdown', e => { drag = touched = true; tk.classList.add('drag'); kn.setPointerCapture(e.pointerId); clearTimeout(tm); e.preventDefault(); }); kn.style.touchAction = 'none';
  kn.addEventListener('pointermove', e => { if (!drag) return; const x = X(e); place(x); go(near(x)); }); const up = () => { if (!drag) return; drag = false; tk.classList.remove('drag'); go(cur); }; kn.addEventListener('pointerup', up); kn.addEventListener('pointercancel', up);
  go(0); addEventListener('resize', () => place(cx(cur))); if (document.fonts) document.fonts.ready.then(() => place(cx(cur))); seenBy($('#ck'), s => { seen = s; arm(); }, { threshold: .4 });
}

/* ---------- golden ticket: tilts with you, flick to spin ---------- */
{
  const w = $('#tw'), S = $('#tkt').style; let on = false, rx = 8, ry = -16, vy = 0, tx = 8, ty = -16, drag = null, last = 0, t = 0, free = 0;
  addEventListener('pointermove', e => { if (!on) return; if (drag !== null) { const d = e.clientX - drag; drag = e.clientX; ry += d * .5; vy = d * 26; return; } if (e.pointerType !== 'mouse') return; free = 0; const r = w.getBoundingClientRect(); ty = clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1) * 34; tx = clamp((r.top + r.height / 2 - e.clientY) / r.height, -1, 1) * 18; });
  w.addEventListener('pointerdown', e => { drag = e.clientX; }); const up = () => { drag = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const loop = n => { if (!on) return; requestAnimationFrame(loop); const d = last ? Math.min(.05, (n - last) / 1000) : .016; last = n; t += d; free += d; if (free > 1.5) { ty = Math.sin(t * .9) * 24; tx = 7 + Math.cos(t * .7) * 6; }
    if (drag === null) { if (Math.abs(vy) > 90) { ry += vy * d; vy *= Math.pow(.25, d); } else { vy = 0; const base = Math.round(ry / 360) * 360; ry += (base + ty - ry) * Math.min(1, d * 4); } } rx += (tx - rx) * Math.min(1, d * 5); S.setProperty('--rx', rx.toFixed(2) + 'deg'); S.setProperty('--ry', ry.toFixed(2) + 'deg'); S.setProperty('--g', (Math.sin(ry * Math.PI / 90) * 50).toFixed(2)); };
  if (!RM) seenBy(w, s => { if (s && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!s) { on = false; drag = null; } });
}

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
