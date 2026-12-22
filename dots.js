(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const N = 7489, FIVE = 5, calm = matchMedia('(prefers-reduced-motion: reduce)'), TAU = Math.PI * 2;
  const cv = $('#dots'), g = cv.getContext('2d'), bubble = $('#bubble'), secs = $$('main section');
  const INK = '#17301f', PURPLE = '#6a1fe0', REEL = ['#17301f', '#2c6e8f', '#d9562b', '#f3f1e4', '#8a2f4d', '#e39a2d', '#3f8f6b'];
  let W, H, D, R, phone, scene = '', shape = null, T = 0, progress = 0;

  /* state: position, velocity, target, radius, personal stiffness */
  const f = () => new Float32Array(N), x = f(), y = f(), vx = f(), vy = f(), tx = f(), ty = f(), r = f(), tr = f(), k = f(), col = new Uint8Array(N), dead = new Uint8Array(N);
  const guys = Array.from({ length: FIVE }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, r: 20, tr: 20, blink: i * 1.3, hop: 0, sleepy: false }));
  const order = new Uint16Array(N); for (let i = 0; i < N; i++) { order[i] = i; k[i] = .010 + Math.random() * .03; }
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }

  /* Fill any drawn shape with exactly n evenly spaced dots. */
  function fill(draw, n = N) {
    const c = document.createElement('canvas'), w = c.width = Math.max(1, Math.round(R.w)), h = c.height = Math.max(1, Math.round(R.h)), q = c.getContext('2d', { willReadFrequently: true });
    q.fillStyle = q.strokeStyle = '#000'; draw(q, w, h);
    const px = q.getImageData(0, 0, w, h).data; let area = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] > 127) area++;
    let s = Math.sqrt(area / n) * 1.09, pts = [];
    for (let tries = 0; tries < 120; tries++) { pts = [];
      for (let yy = s / 2, row = 0; yy < h; yy += s, row++) for (let xx = s / 2 + (row % 2) * s / 2; xx < w; xx += s) if (px[((yy | 0) * w + (xx | 0)) * 4 + 3] > 127) pts.push([xx + R.x, yy + R.y]);
      if (pts.length >= n) break; s *= .998; }
    /* the grid is tuned to within a row of n; trim the end of the last one */
    const out = []; for (let i = 0; i < n; i++) out.push(pts[Math.min(pts.length - 1, i)]);
    out.s = s; return out;
  }
  const put = (pts, rad = pts.s * .4) => { for (let i = 0; i < pts.length; i++) { const d = order[i]; tx[d] = pts[i][0]; ty[d] = pts[i][1]; tr[d] = rad; col[d] = 0; } };
  const seat = (list, size = 1) => list.forEach(([a, b], i) => { guys[i].tx = R.x + a * R.w; guys[i].ty = R.y + b * R.h; guys[i].tr = (phone ? 13 : 21) * size; });
  const word = (t) => (q, w, h) => { q.textAlign = 'center'; q.textBaseline = 'middle'; let s = h; q.font = `700 ${s}px Familjen, sans-serif`; s = Math.min(h * .8, s * w * .96 / q.measureText(t).width); q.font = `700 ${s}px Familjen, sans-serif`; q.fillText(t, w / 2, h * .5); };
  const heapTop = (u) => .95 - .68 * Math.exp(-Math.pow((u - .52) / .23, 2)) - .035 * Math.sin(u * 19);
  const lift = () => (phone ? 13 : 21) / R.h;

  const scenes = {
    hi() { for (let i = 0; i < N; i++) { tx[i] = R.x + Math.random() * R.w; ty[i] = H + 60 + Math.random() * H * .5; tr[i] = 3; col[i] = 0; }
      const y0 = phone ? .8 : .82; seat([[.1, y0], [.27, y0], [.47, y0], [.68, y0], [.88, y0]], phone ? 1.8 : 2.9); },
    rest() { put(fill((q, w, h) => { q.beginPath(); q.moveTo(0, h); for (let u = 0; u <= 1.001; u += .01) q.lineTo(u * w, heapTop(u) * h); q.lineTo(w, h); q.fill(); }));
      seat([.3, .41, .52, .63, .75].map((u) => [u, heapTop(u) - lift()])); },
    job() { put(fill((q, w, h) => { const m = Math.min(w, h) * .47; q.translate(w / 2, h / 2); q.lineWidth = m * .2; q.beginPath(); q.arc(0, 0, m * .88, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, 0, m * .2, 0, TAU); q.fill(); q.lineWidth = m * .085; for (let i = 0; i < 12; i++) { q.rotate(TAU / 12); q.beginPath(); q.moveTo(m * .1, 0); q.lineTo(m * .85, 0); q.stroke(); } }));
      seat([[.5, .5], [.5, .5], [.5, .5], [.5, .5], [.5, .5]]); },
    climb() { const tops = [.9, .85, .79, .72, .2]; put(fill((q, w, h) => tops.forEach((t, i) => q.fillRect(i * w / 5, t * h, w / 5 - w * .012, h)))); seat(tops.map((t, i) => [(i + .47) / 5, t - lift()])); },
    delete() { put(fill((q, w, h) => { const s = Math.min(w, h) * .86; q.fillRect((w - s) / 2, h - s, s, s); })); const s = Math.min(R.w, R.h) * .86, top = 1 - s / R.h - lift(), half = s / R.w / 2; seat([-.8, -.4, 0, .4, .8].map((a) => [.5 + a * half, top])); },
    krew() { const c = [[.23, .5], [.77, .5], [.23, .86], [.77, .86]], m = Math.min(R.w * .2, R.h * .135); put(fill((q, w, h) => c.forEach(([a, b]) => { q.beginPath(); q.ellipse(a * w, b * h, m * 1.35, m, 0, 0, TAU); q.fill(); })));
      seat([[.5, .16], ...c.map(([a, b]) => [a, b - (m + R.h * lift()) / R.h])]); guys[0].tr *= 1.7; },
    filmdna() { const p = fill((q, w, h) => { const hh = Math.min(h * .8, w * .62); q.fillRect(0, (h - hh) / 2, w, hh); }); put(p);
      let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, bands = []; for (let u = 0; u < 1;) { bands.push([u += .012 + rnd() * .05, Math.floor(rnd() * 7)]); }
      for (let i = 0; i < N; i++) { const u = (p[i][0] - R.x) / R.w; col[order[i]] = (bands.find((b) => b[0] >= u) || [0, 0])[1]; }
      const hh = Math.min(R.h * .8, R.w * .62) / R.h, t = .5 - hh / 2 - lift(); seat([[.12, t], [.3, t], [.5, t], [.72, t], [.9, t]]); },
    reelytics() { const p = fill((q, w, h) => { const m = Math.min(w, h) * .3; q.beginPath(); q.arc(w * .33, h * .64, m, 0, TAU); q.fill(); }); put(p); seat([[.2, .56], [.44, .52], [.27, .8], [.46, .74], [.86, .2]]); guys[4].tr *= 1.5; },
    kolimi() { shape = 'cube'; const n = Math.floor(N / 3), m = Math.ceil(Math.sqrt(n)); let i = 0; const P = []; for (let face = 0; face < 3; face++) for (let j = 0; j < (face < 2 ? n : N - 2 * n); j++) P[i++] = [face, (j % m + .5) / m, (Math.floor(j / m) + .5) / m]; scenes.cube = P;
      const s = Math.min(R.w, R.h) * .33; for (let j = 0; j < N; j++) { tr[j] = s / m * .4; col[j] = 0; } seat([[.08, .95], [.2, .95], [.5, .95], [.8, .95], [.92, .95]]); },
    small() { put(fill((q, w, h) => { const pw = Math.min(w * .7, h * .66), ph = Math.min(h * .84, pw * 1.3), a = (w - pw) / 2, b = (h - ph) * .7, z = 11; q.beginPath(); q.moveTo(a, b); for (let i = 0; i < z; i++) { q.lineTo(a + pw * (i + .5) / z, b - ph * .035); q.lineTo(a + pw * (i + 1) / z, b); } q.bezierCurveTo(a + pw * .95, b + ph * .3, a + pw * .95, b + ph * .7, a + pw, b + ph); for (let i = z; i > 0; i--) { q.lineTo(a + pw * (i - .5) / z, b + ph * 1.035); q.lineTo(a + pw * (i - 1) / z, b + ph); } q.bezierCurveTo(a + pw * .05, b + ph * .7, a + pw * .05, b + ph * .3, a, b); q.fill(); q.globalCompositeOperation = 'destination-out'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `700 ${ph * .6}px Familjen, sans-serif`; q.fillText('?', w / 2, b + ph * .53); })); seat([[.07, .93], [.93, .93], [.06, .74], [.94, .74], [.07, .55]]); },
    crowd() { const p = [], rows = 10; let n = 0; const m = Math.min(R.w, R.h * 1.5); for (let a = 0; a < rows; a++) { const c = 16 + a * 2, rad = m * (.2 + a * .034); for (let j = 0; j < c && n < 250; j++, n++) { const t = Math.PI * (.06 + .88 * (j + .5) / c); p.push([R.x + R.w / 2 - Math.cos(t) * rad, R.y + R.h * .2 + Math.sin(t) * rad * .98]); } }
      const rest = fill((q, w, h) => q.fillRect(0, h * .955, w, h * .045), N - 250); for (let i = 0; i < N; i++) { const d = order[i], s = i < 250 ? p[i] : rest[i - 250]; tx[d] = s[0]; ty[d] = s[1]; tr[d] = i < 250 ? m * .0135 : rest.s * .42; col[d] = 0; }
      seat([[.36, .1], [.43, .1], [.5, .1], [.57, .1], [.64, .1]], .85); },
    not() { put(fill(word('not'))); seat([[.1, .95], [.3, .95], [.5, .95], [.7, .95], [.9, .95]]); },
    contact() { put(fill(word('bye'))); seat([[.1, .95], [.3, .95], [.5, .95], [.7, .95], [.9, .95]]); },
  };

  /* scenes whose targets move: the wheel turns, the drawing folds into a cube */
  function animateTargets() {
    if (scene === 'job') { const cx = R.x + R.w / 2, cy = R.y + R.h / 2, a = calm.matches ? 0 : .0045, c = Math.cos(a), s = Math.sin(a), m = Math.min(R.w, R.h) * .47;
      for (let i = 0; i < N; i++) { const dx = tx[i] - cx, dy = ty[i] - cy; tx[i] = cx + dx * c - dy * s; ty[i] = cy + dx * s + dy * c; }
      guys.forEach((b, i) => { const t = (i - 2) * .27 - Math.PI / 2; b.tx = cx + Math.cos(t) * (m * .66); b.ty = cy + Math.sin(t) * (m * .66); if (i === 0) { b.tx = cx; b.ty = cy; } }); }
    if (scene === 'kolimi') { const e = Math.min(1, Math.max(0, (progress - .2) / .27)), q = e * e * (3 - 2 * e), s = Math.min(R.w, R.h) * .33, cx = R.x + R.w / 2, cy = R.y + R.h * .47, C = .866 * s * 1.1, S = .5 * s * 1.1;
      for (let i = 0; i < N; i++) { const [face, u, v] = scenes.cube[i], fx = cx + (face === 0 ? u - 1 : u) * s, fy = cy + (face === 2 ? v - 1.5 : v - .5) * s;
        let ax, ay; if (face === 0) { ax = (u - 1) * C; ay = u * S - S * .0 + v * s * 1.1 - S; } else if (face === 1) { ax = u * C; ay = S - u * S + v * s * 1.1 - S; } else { ax = (u + v - 1) * C; ay = (v - u) * S - S; }
        tx[i] = fx + (cx + ax - fx) * q; ty[i] = fy + (cy + ay - fy) * q; tr[i] = s / 50 * (face === 0 ? .4 : face === 1 ? .4 - .12 * q : .4 - .22 * q); } }
  }

  function resize() {
    phone = innerWidth <= 800; W = cv.clientWidth; H = cv.clientHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D;
    R = phone ? { x: 22, y: 84, w: W - 44, h: H - 94 } : { x: W * .49, y: H * .13, w: W * .455, h: H * .8 }; sprites();
  }
  let sprite = [];
  function sprites() { sprite = REEL.map((c) => { const s = document.createElement('canvas'); s.width = s.height = 32; const q = s.getContext('2d'); q.fillStyle = c; q.beginPath(); q.arc(16, 16, 15, 0, TAU); q.fill(); return s; }); }

  let sayTimer; const said = { who: 0 };
  function say(who, text) { said.who = who; bubble.textContent = text; bubble.classList.add('on'); guys[who].hop = 1; clearTimeout(sayTimer); sayTimer = setTimeout(() => bubble.classList.remove('on'), 6500); }
  function enter(id) {
    scene = id; shape = null; dead.fill(0); guys.forEach((b) => { b.sleepy = false; }); if ($('#gone')) $('#gone').textContent = '';
    if (phone || id !== 'hi') scenes[id](); else { const keep = R; R = { x: W * .06, y: H * .1, w: W * .88, h: H * .88 }; scenes.hi(); R = keep; }
    if (id === 'krew') guys[3].sleepy = true;
    animateTargets(); bubble.classList.remove('on'); clearTimeout(sayTimer);
    const [who, line] = $('#' + id).dataset.say.split(/:(.*)/s); sayTimer = setTimeout(() => say(+who, line), calm.matches ? 0 : 900);
    const at = { hi: '#hi', krew: '#krew', filmdna: '#krew', reelytics: '#krew', kolimi: '#krew', small: '#krew', contact: '#contact', crowd: '-', not: '-' }[id] || '#job';
    $$('header a').forEach((a) => a.hash === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (calm.matches) still();
  }
  function onScroll() {
    const line = innerHeight * (phone ? .72 : .5); let now = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top + (phone ? innerHeight * .51 : 0) <= line) now = s;
    const b = now.getBoundingClientRect(); progress = (line - b.top - (phone ? innerHeight * .51 : 0)) / (b.height - (phone ? innerHeight * .6 : 0));
    if (now.id !== scene) enter(now.id); else if (calm.matches && scene === 'kolimi') { animateTargets(); still(); }
  }

  /* pointer: dots shy away from it, and in the delete scene it rubs them out */
  const m = { x: -999, y: -999 };
  const erase = (px, py, rad) => { let n = 0; for (let i = 0; i < N; i++) if (!dead[i]) { const dx = x[i] - px, dy = y[i] - py; if (dx * dx + dy * dy < rad * rad) { dead[i] = 1; vx[i] = dx * .12 + (Math.random() - .5) * 4; vy[i] = -Math.random() * 7; n++; } } if (n) count(); };
  function count() { let n = 0; for (let i = 0; i < N; i++) n += dead[i]; $('#gone').textContent = n === N ? 'Everything. Bold.' : `${n.toLocaleString('en')} gone.${n > 3500 ? ' Feels good, right?' : ''}`; if (calm.matches) still(); }
  addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); m.x = e.clientX - b.left; m.y = e.clientY - b.top; if (scene === 'delete' && !e.target.closest('main p, main h2, a, button')) erase(m.x, m.y, phone ? 20 : 34); }, { passive: true });
  document.addEventListener('pointerleave', () => { m.x = m.y = -999; });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') m.x = m.y = -999; });
  const pokes = ['Hey.', 'I was working.', 'I am one of only five, you know.', 'Do that to the others.', 'Rude.', 'Boop yourself.']; let poke = 0;
  addEventListener('click', (e) => { if (e.target.closest('a, button')) return; const b = cv.getBoundingClientRect(), i = guys.findIndex((q) => Math.hypot(q.x - e.clientX + b.left, q.y - e.clientY + b.top) < q.r + 10); if (i > -1) { guys[i].vy -= 15; say(i, pokes[poke++ % pokes.length]); } });
  $('#chunk').onclick = () => { const alive = []; for (let i = 0; i < N; i++) if (!dead[i]) alive.push(i); if (!alive.length) return; const i = alive[Math.floor(Math.random() * alive.length)]; erase(x[i], y[i], phone ? 48 : 105); };

  function step() {
    animateTargets();
    const shy = phone ? 34 : 62;
    for (let i = 0; i < N; i++) {
      if (dead[i]) { if (y[i] < H + 40) { vy[i] += .75; x[i] += vx[i]; y[i] += vy[i]; } continue; }
      let ax = (tx[i] - x[i]) * k[i], ay = (ty[i] - y[i]) * k[i];
      const dx = x[i] - m.x, dy = y[i] - m.y, d2 = dx * dx + dy * dy;
      if (d2 < shy * shy && scene !== 'delete') { const d = Math.sqrt(d2) || 1, p = (1 - d / shy) * 2.4; ax += dx / d * p; ay += dy / d * p; }
      vx[i] = (vx[i] + ax) * .84; vy[i] = (vy[i] + ay) * .84; x[i] += vx[i]; y[i] += vy[i]; r[i] += (tr[i] - r[i]) * .08;
    }
    guys.forEach((b, i) => { const bob = b.sleepy ? 0 : Math.sin(T * 2 + i * 1.7) * 1.6; if (b.hop) { b.vy -= 7; b.hop = 0; }
      b.vx = (b.vx + (b.tx - b.x) * .03) * .82; b.vy = (b.vy + (b.ty + bob - b.y) * .03) * .82; b.x += b.vx; b.y += b.vy; b.r += (b.tr - b.r) * .1; });
  }
  function still() { animateTargets(); for (let i = 0; i < N; i++) { x[i] = tx[i]; y[i] = dead[i] ? H + 99 : ty[i]; r[i] = tr[i]; } guys.forEach((b) => { b.x = b.tx; b.y = b.ty; b.r = b.tr; }); draw(); }
  function draw() {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) { if (y[i] > H + 9) continue; const q = r[i]; g.drawImage(sprite[col[i]], x[i] - q, y[i] - q, q * 2, q * 2); }
    guys.forEach((b, i) => {
      const sp = calm.matches ? 0 : Math.min(.25, Math.abs(b.vy) * .02), a = b.r; g.save(); g.translate(b.x, b.y); g.scale(1 - sp, 1 + sp);
      g.fillStyle = PURPLE; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill();
      const shut = b.sleepy || (!calm.matches && (T + b.blink) % 4.1 < .13), lx = m.x > -900 ? m.x - b.x : (said.who - i) * 40, ly = m.x > -900 ? m.y - b.y : -6, l = Math.hypot(lx, ly) || 1;
      for (const e of [-1, 1]) { const ex = e * a * .37, ey = -a * .14; if (shut) { g.strokeStyle = '#fff'; g.lineWidth = a * .11; g.beginPath(); g.moveTo(ex - a * .22, ey); g.lineTo(ex + a * .22, ey); g.stroke(); } else { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, a * .29, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(ex + lx / l * a * .13, ey + ly / l * a * .13, a * .14, 0, TAU); g.fill(); } }
      g.restore();
      if (i === said.who) { const bw = bubble.offsetWidth, flip = b.x + a * .5 + bw > W - 10; bubble.classList.toggle('flip', flip); bubble.style.transform = `translate(${Math.max(8, flip ? b.x - a * .5 - bw : b.x + a * .5)}px,${Math.max(phone ? 48 : 60, b.y - a * 1.25 - bubble.offsetHeight)}px)`; }
    });
  }
  let prev = 0, acc = 0;
  function loop(t) { if (calm.matches) { still(); return; } acc = Math.min(50, acc + t - (prev || t)); prev = t; T = t / 1000; while (acc >= 16) { step(); acc -= 16.6; } draw(); requestAnimationFrame(loop); }

  function boot() { resize(); for (let i = 0; i < N; i++) { x[i] = R.x + Math.random() * R.w; y[i] = H + 60 + Math.random() * 400; r[i] = 3; } guys.forEach((b, i) => { b.x = W * (i + .5) / 5; b.y = -60 - i * 70; }); scene = ''; onScroll(); if (calm.matches) still(); requestAnimationFrame(loop); }
  addEventListener('scroll', onScroll, { passive: true });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (phone && innerWidth === W && Math.abs(cv.clientHeight - H) < 2) return; resize(); scene = ''; onScroll(); }, 150); });
  calm.addEventListener('change', () => { prev = 0; requestAnimationFrame(loop); });
  document.fonts.load('700 40px Familjen').finally(boot);
})();
