// Consuming: the boat cabin, drawn in characters like the homepage. Candlelight, your cursor and the porthole light the room.
// The porthole shows the same Austin-time sea, with the lighthouse turning. Logical space is 1600 x 1000.
// Needs sky-extras.js, then code-kit.js.
(function () {
    const L = { w: 1600, h: 1000 }, scene = document.getElementById('cabin'), cv = document.getElementById('cabinCanvas'), ctx = cv.getContext('2d');
    const { clamp, mix, hash, noise, glyph, rgb, reduce } = CodeKit;
    const layer = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') }; };
    const room = layer(), lit = layer(), dark = layer(), glowCv = document.createElement('canvas');
    let P = CodeKit.pen(ctx), W = 0, H = 0, k = 1;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const PORT = { x: 800, y: 250, r: 135 }, FLAME = { x: 520, y: 555 }, SCREEN = { x: 715, y: 505, w: 190, h: 140 }, DESK = 700;
    const COOL = [150, 172, 215];

    function size() {
        const r = scene.getBoundingClientRect(); W = scene.offsetWidth; H = scene.offsetHeight; k = W / L.w; if (!r.width) return;
        for (const c of [cv, room.c, lit.c, dark.c]) { c.width = W * dpr; c.height = H * dpr; }
        cv.style.width = W + 'px'; cv.style.height = H + 'px'; roomAt = -9;
    }
    const mouse = { x: -999, y: -999, sx: -999, sy: -999 };
    addEventListener('pointermove', (e) => { const r = scene.getBoundingClientRect(), q = r.width / L.w; mouse.x = (e.clientX - r.left) / q; mouse.y = (e.clientY - r.top) / q; if (mouse.sx < -900) { mouse.sx = mouse.x; mouse.sy = mouse.y; } });
    let hover = null, lastHover = null, hot = 0;
    document.querySelectorAll('.hot').forEach((b) => { const key = b.dataset.obj; for (const on of ['mouseenter', 'focus']) b.addEventListener(on, () => { hover = key; }); for (const off of ['mouseleave', 'blur']) b.addEventListener(off, () => { if (hover === key) hover = null; }); });

    // the posters on the wall, sampled down to one color per character
    const GRID = [26, 32];
    const posters = [['3bhkrj58Vtu7enYsRolD1fZdja1', 1090, 130, 150, 220, -0.05], ['f4oZTcfGrVTXKTWg157AwikXqmP', 1280, 105, 150, 220, 0.03], ['pWDtjs568ZfOTMbURQBYuT4Qxka', 1200, 380, 130, 190, 0.06]].map(([id, x, y, w, h, rot]) => {
        const p = { x, y, w, h, rot, px: null }, im = new Image(); im.crossOrigin = 'anonymous';
        im.onload = () => { const s = layer(); s.c.width = GRID[0]; s.c.height = GRID[1]; s.x.imageSmoothingQuality = 'high'; s.x.drawImage(im, 0, 0, ...GRID); try { p.px = s.x.getImageData(0, 0, ...GRID).data; roomAt = -9; } catch { /* stays a blank sheet */ } };
        im.src = `https://image.tmdb.org/t/p/w185/${id}.jpg?code`; // its own cache entry, so an older copy saved without pixel access isn't reused
        return p;
    });

    // ---------- the still things (redrawn a few times a second so characters flicker) ----------
    function drawWall(t) {
        const g = P.ctx.createLinearGradient(0, 0, 0, L.h);
        g.addColorStop(0, '#0B1122'); g.addColorStop(0.68, '#141E3C'); g.addColorStop(0.7, '#0B1020'); g.addColorStop(1, '#080C18');
        P.ctx.fillStyle = g; P.ctx.fillRect(0, 0, L.w, L.h);
        // planks: seams in dashes, grain in dots
        P.font(9);
        for (let y = 90, n = 0; y < DESK; y += 68, n++) {
            for (let x = 4; x < L.w; x += 8) if (hash(x, y) > 0.12) P.put('-', x, y, ...COOL, 0.3);
            for (let x = (n % 2) * 260 + 120; x < L.w; x += 520) for (let yy = y + 10; yy < y + 64; yy += 10) P.put('|', x, yy, ...COOL, 0.26);
        }
        P.font(8);
        for (let y = 72; y < DESK - 6; y += 11) for (let x = 5; x < L.w; x += 10) {
            const n = noise(x * 0.012, y * 0.16);
            if (n > 0.6) P.put(n > 0.8 ? '~' : n > 0.7 ? '-' : '.', x, y, ...COOL, (n - 0.52) * 0.95);
        }
        // ceiling beam
        P.font(10);
        for (let y = 6, j = 0; y < 60; y += 10, j++) for (let x = 4; x < L.w; x += 7.5) P.put(j === 5 ? '=' : glyph(0.28 + noise(x * 0.02, y * 0.2) * 0.3, x, y, t), x, y, ...COOL, j === 5 ? 0.5 : 0.2);
        // desk: an edge, then boards running away into the dark
        P.font(11);
        for (let x = 4; x < L.w; x += 7.5) { P.put('=', x, DESK + 2, 175, 192, 230, 0.75); P.put(glyph(0.6, x, 1, t), x, DESK + 13, 155, 172, 212, 0.55); P.put('-', x, DESK + 24, ...COOL, 0.45); }
        P.font(9);
        for (let y = DESK + 38; y < L.h; y += 12) for (let x = 5; x < L.w; x += 9) { const n = noise(x * 0.01 + 40, y * 0.14); if (n > 0.52) P.put(n > 0.75 ? '=' : n > 0.64 ? '-' : '.', x, y, ...COOL, (n - 0.44) * 0.7); }
        for (const dx of [260, 1340]) { P.font(10); P.box(dx - 150, DESK + 70, 300, 130, 8, COOL, 0.5); P.font(15); P.put('(o)', dx, DESK + 132, 236, 200, 130, 0.75); }
    }

    const HUES = [[205, 130, 120], [220, 185, 120], [130, 165, 215], [140, 185, 150], [205, 140, 170], [225, 205, 150], [165, 145, 210], [215, 155, 110], [130, 185, 195]];
    const SPINES = ['[=:------:==]', '[==o----o===]', '[:==//======]', '[=-=-=-=-==:]', '[===::::====]', '[=..======..]'];
    const STACKS = [6, 4, 5, 3, 6, 5, 5, 6, 2];
    function drawShelf(t) {
        const x = 110, y = 120, w = 380, h = 420;
        P.ctx.fillStyle = 'rgba(6, 9, 20, 0.75)'; P.ctx.fillRect(x, y, w, h);
        P.font(10);
        for (const ex of [x, x + 8, x + w - 8, x + w]) for (let yy = y; yy <= y + h; yy += 10) P.put(glyph(0.5, ex, yy, t), ex, yy, 160, 180, 222, 0.6);
        for (let r = 0; r < 4; r++) { const sy = [y, y + 130, y + 262, y + h - 22][r]; for (let xx = x; xx <= x + w; xx += 7) { P.put('=', xx, sy, 180, 198, 236, 0.75); if (r === 0 || r === 3) P.put('-', xx, sy + 8, 160, 180, 222, 0.5); } }
        for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) for (let i = 0; i < STACKS[row * 3 + col]; i++) {
            const n = row * 9 + col * 3 + i, c = HUES[(n * 5 + col) % HUES.length], yy = y + 130 * (row + 1) - 10 + (row === 1 ? 2 : row === 2 ? -2 : 0) - i * 16;
            P.font(13); P.put(SPINES[(n * 7) % SPINES.length], x + 76 + col * 113 + (i % 2) * 4, yy, ...c, 0.92);
        }
    }

    function drawPosters(t) {
        for (const p of posters) {
            const c = P.ctx; c.save(); c.translate(p.x + p.w / 2, p.y + p.h / 2); c.rotate(p.rot);
            c.fillStyle = 'rgba(6, 9, 20, 0.8)'; c.fillRect(-p.w / 2 - 5, -p.h / 2 - 5, p.w + 10, p.h + 10);
            if (p.px) { P.font(8.6); P.cells(-p.w / 2, -p.h / 2, p.w, p.h, p.w / GRID[0], p.h / GRID[1], (x, y, i, j) => {
                const q = (j * GRID[0] + i) * 4, r = p.px[q], g = p.px[q + 1], b = p.px[q + 2], l = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
                P.put(glyph(0.14 + l * 0.86, i + p.x, j, t), x, y, Math.min(255, r * 1.35 + 26), Math.min(255, g * 1.35 + 28), Math.min(255, b * 1.35 + 36), 0.55 + l * 0.45);
            }); }
            P.font(9); P.box(-p.w / 2 - 6, -p.h / 2 - 6, p.w + 12, p.h + 12, 6.4, [180, 198, 236], 0.65);
            P.font(14); P.put('●', 0, -p.h / 2 - 5, 241, 201, 122, 0.95);
            c.restore();
        }
    }

    function drawDeck(t) {
        const x = 150, y = 608, w = 250, h = 90;
        P.ctx.fillStyle = 'rgba(8, 12, 25, 0.9)'; P.ctx.fillRect(x, y, w, h);
        P.font(8.5); P.cells(x, y, w, h, 6.2, 8, (cx, cy, i, j, nx, ny) => {
            if (cx > 168 && cx < 316 && cy > 622 && cy < 686) return;
            P.put(glyph(clamp(0.62 - (j / ny) * 0.3, 0.2, 1), i, j, t), cx, cy, 160, 180, 222, 0.62);
        });
        P.font(9); P.box(168, 622, 148, 64, 6.4, [185, 203, 240], 0.8);
        P.font(13); for (let i = 0; i < 3; i++) P.put('[_]', 336 + i * 24 - 3, 680, 200, 215, 245, 0.85);
    }
    function drawReels(t) {
        for (const rx of [206, 278]) for (let i = 0; i < 12; i++) {
            const a = i / 12 * Math.PI * 2 + (reduce ? 0 : t * 1.2); P.font(9); P.put(i % 4 === 0 ? '#' : '·', rx + Math.cos(a) * 17, 654 + Math.sin(a) * 17, 220, 228, 250, 0.85);
            if (i % 4 === 0) P.put('+', rx + Math.cos(a) * 8, 654 + Math.sin(a) * 8, 220, 228, 250, 0.85);
        }
        P.font(8); for (let x = 226; x < 262; x += 6) P.put('=', x, 666, 205, 160, 120, 0.7);
        P.font(13); P.put('●', 360, 642, 255, 206, 110, 0.6 + 0.35 * Math.sin(t * 2.5));
    }

    function drawComputer(t) {
        const { x, y, w, h } = SCREEN, X = x - 36, Y = y - 32, BW = w + 72, BH = h + 78;
        P.ctx.fillStyle = 'rgba(10, 15, 30, 0.95)'; P.ctx.beginPath(); P.ctx.roundRect(X, Y, BW, BH, 12); P.ctx.fill();
        P.font(8.5); P.cells(X, Y, BW, BH, 6.2, 8, (cx, cy, i, j, nx, ny) => {
            if (cx > x - 5 && cx < x + w + 5 && cy > y - 5 && cy < y + h + 5) return;
            if ((i < 1 || i >= nx - 1) && (j < 1 || j >= ny - 1)) return;
            P.put(glyph(clamp(0.78 - (i / nx) * 0.34 - (j / ny) * 0.18, 0.2, 1), i, j, t), cx, cy, 178, 192, 226, 0.68);
        });
        P.font(9); P.box(x - 5, y - 5, w + 10, h + 10, 6.4, [190, 206, 240], 0.75);
        // foot and keyboard
        P.font(9); for (let r = 0; r < 2; r++) for (let xx = x + 50; xx < x + w - 46; xx += 6.4) P.put('#', xx, Y + BH + 5 + r * 8, 140, 156, 196, 0.6);
        P.font(11); for (let r = 0; r < 2; r++) for (let xx = x - 24 + r * 4; xx < x + w + 26; xx += 11) P.put('▪', xx, 706 + r * 10, 205, 216, 244, 0.8);
    }
    // the screen: lines of code typing themselves, too small to read on purpose
    function drawScreen(t) {
        const { x, y, w, h } = SCREEN, row = reduce ? 0 : t * 1.1, lh = 11, n = Math.floor(h / lh);
        P.glowAt(x + w / 2, y + h / 2, 150, '90,220,170', 0.13);
        P.font(9.5);
        for (let r = 0; r < n; r++) {
            const id = Math.floor(row) + r, len = 6 + Math.floor(hash(id, 7) * 19), ind = Math.floor(hash(id, 3) * 4) * 2, typed = r === n - 1 ? Math.floor((row % 1) * (len + 4)) : len;
            for (let i = 0; i < Math.min(typed, len); i++) { const q = hash(id * 3 + i, 11); if (q > 0.84) continue; const gold = hash(id, Math.floor(i / 5)) > 0.8; P.put(':;=-+*/<>{}()[].'[Math.floor(q * 17) % 16], x + 9 + (i + ind) * 6.2, y + 8 + r * lh, gold ? 241 : 140, gold ? 214 : 240, gold ? 140 : 195, 0.85); }
            if (r === n - 1) P.put('█', x + 9 + (Math.min(typed, len) + ind) * 6.2, y + 8 + r * lh, 170, 255, 215, 0.9);
        }
    }

    function drawBook(t) {
        const x = 1080, y = 664, w = 224; P.font(10.5);
        P.ctx.fillStyle = 'rgba(20, 9, 14, 0.9)'; P.ctx.fillRect(x, y, w, 36);
        for (let xx = x + 3; xx < x + w; xx += 6.8) {
            P.put(glyph(0.78, xx, 1, t), xx, y + 3, 226, 110, 104, 0.95);
            P.put('=', xx, y + 12, 236, 226, 200, xx < x + 8 ? 0 : 0.8); P.put('-', xx, y + 20, 236, 226, 200, xx < x + 8 ? 0 : 0.65);
            P.put(glyph(0.7, xx, 2, t), xx, y + 29, 205, 92, 88, 0.95);
        }
        for (const dy of [3, 12, 20, 29]) P.put('(', x - 3, y + dy, 226, 110, 104, 0.95);
    }

    function drawCandle(t) {
        const { x } = FLAME, base = 696;
        P.font(9); P.cells(x - 16, base - 116, 32, 112, 6, 7.5, (cx, cy, i, j, nx, ny) => { const top = 1 - j / ny, lv = clamp(0.5 + top * 0.5 - Math.abs(i - 1.8) * 0.1, 0.2, 1); P.put(glyph(lv, i, j, t), cx, cy, 255, mix(214, 240, top), mix(165, 205, top), 0.6 + top * 0.4); });
        P.font(10); for (let a = -46; a <= 46; a += 6.5) { P.put('=', x + a, base + 1, 215, 180, 120, 0.9); if (Math.abs(a) < 40) P.put('-', x + a, base + 8, 190, 155, 105, 0.7); } P.font(20); P.put(')', x + 53, base - 5, 215, 180, 120, 0.85);
        // the flame: characters that lean and lick upward
        const sway = reduce ? 0 : Math.sin(t * 3.1) * 3 + Math.sin(t * 7.7) * 1.5;
        for (let j = 0; j < 8; j++) {
            const u = j / 7, half = Math.sin(Math.min(1, u * 1.5 + 0.28) * Math.PI * 0.86) * 9 * (1 - u * 0.65), cy = base - 124 - j * 5.2;
            P.font(9 - u * 1.5);
            for (let a = -half; a <= half; a += 4) { const core = 1 - Math.abs(a) / (half + 2); P.put(u > 0.85 ? "'" : core > 0.6 ? '@' : core > 0.3 ? '*' : a < 0 ? '(' : ')', x + a + sway * u * u, cy, 255, mix(170, 246, core * (1 - u * 0.5)), mix(70, 200, core * (1 - u * 0.6)), 0.95); }
        }
    }

    // ---------- the porthole ----------
    function drawPorthole(t) {
        const { x, y, r } = PORT, c = P.ctx, pal = getSkyPalette(), hz = y + r * 0.3 + (reduce ? 0 : Math.sin(t * 0.45) * 4);
        c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
        const g = c.createLinearGradient(0, y - r, 0, hz); pal.sky.forEach((s, i) => g.addColorStop([0, 0.5, 1][i], s)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, hz - y + r + 1);
        c.fillStyle = `rgb(${rgb(pal.ocean).map((v) => v + 4)})`; c.fillRect(x - r, hz, r * 2, r);
        for (let i = 0; i < 46; i++) { const s = hash(i, 21); P.font(6 + s * 6); P.put(s > 0.75 ? '+' : s > 0.4 ? '·' : '.', x - r + hash(i, 22) * r * 2, y - r + hash(i, 23) * (hz - y + r - 12), 225, 232, 255, (0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + i))) * pal.stars); }
        const lx = x - 40, baseY = hz - 12, s = 0.27, ly = baseY - CodeKit.LAMP_UP(s, 260), ang = reduce ? 0.4 : Math.sin(t * 0.35) * 1.3 + 0.25;
        const on = (px, py) => CodeKit.inBeam(lx, ly, px, py, ang, 0.17);
        CodeKit.sea(P, { x0: x - r, W: r * 2, HZ: hz, H: y + r + 6, t, rows: 11, beam: on, size: 0.78 });
        P.font(6.4);
        for (let xx = lx - 80; xx < lx + 52; xx += 4.4) { const top = Math.sin(clamp((xx - lx + 80) / 132, 0, 1) * Math.PI) * 15; for (let yy = hz - top; yy < hz + 1; yy += 5) P.put(glyph(yy < hz - top + 5 ? 0.8 : 0.45, xx, yy | 0, t), xx, yy, 150, 175, 220, 0.8); }
        for (const [dx, tr] of [[-52, 8], [-34, 9], [-20, 6]]) for (let yy = -tr; yy <= tr; yy += 4.6) for (let xx = -tr; xx <= tr; xx += 4) if (Math.hypot(xx, yy) <= tr) P.put(glyph(0.5 + xx / tr * 0.3, dx + xx, yy, t), lx + dx + xx, hz - 19 + yy, 150, 190, 175, 0.8);
        CodeKit.lighthouse(P, { lx, baseY, s, tall: 260, t, ang, yaw: 0.3, small: 0.62 });
        CodeKit.beam(P, { lx, ly, ang, len: r * 2, strength: 0.9, half: 0.17 });
        c.restore();
        // brass ring, lit from the candle's side, with bolts
        for (let ring = 0; ring < 3; ring++) {
            const rr = r + 5 + ring * 8, n = Math.round(rr * 2 * Math.PI / 6.6); P.font(10);
            for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, lv = clamp(0.5 + Math.cos(a - 2.3) * 0.32 + (ring === 1 ? 0.12 : 0), 0.15, 1); P.put(glyph(lv, i, ring, t), x + Math.cos(a) * rr, y + Math.sin(a) * rr, mix(150, 244, lv), mix(150, 208, lv), mix(165, 140, lv), 0.4 + lv * 0.5); }
        }
        P.font(15); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; P.put('●', x + Math.cos(a) * (r + 13), y + Math.sin(a) * (r + 13), 255, 222, 150, 0.9); }
    }

    // ---------- light ----------
    function drawLight(t) {
        const d = dark.x, fl = reduce ? 1 : 1 + Math.sin(t * 7.3) * 0.03 + Math.sin(t * 13.7) * 0.02;
        d.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, L.w, L.h);
        d.fillStyle = 'rgba(6, 9, 20, 0.62)'; d.fillRect(0, 0, L.w, L.h); d.globalCompositeOperation = 'destination-out';
        const hole = (x, y, r, a) => { const g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill(); };
        hole(FLAME.x, FLAME.y + 30, 560 * fl, 0.95); hole(PORT.x, PORT.y, 250, 1); hole(SCREEN.x + SCREEN.w / 2, SCREEN.y + SCREEN.h / 2, 210, 0.85); hole(1230, 330, 330, 0.5);
        if (mouse.sx > -500) hole(mouse.sx, mouse.sy, 300, 0.95);
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark.c, 0, 0); ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
        ctx.globalCompositeOperation = 'screen';
        P.glowAt(FLAME.x, FLAME.y + 20, 520 * fl, '255,186,100', 0.2); P.glowAt(FLAME.x, FLAME.y, 90 * fl, '255,210,130', 0.4);
        if (mouse.sx > -500) P.glowAt(mouse.sx, mouse.sy, 260, '241,201,122', 0.1);
        ctx.globalCompositeOperation = 'source-over';
    }

    const OBJ = { shelf: (t) => drawShelf(t), posters: (t) => drawPosters(t), deck: (t) => { drawDeck(t); drawReels(t); }, computer: (t) => { drawComputer(t); drawScreen(t); }, book: (t) => drawBook(t) };
    const on = (target, fn) => { const keep = P; P = CodeKit.pen(target); target.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); P.reset(); fn(); P = keep; };
    let roomAt = -9;
    size(); new ResizeObserver(size).observe(scene);

    CodeKit.loop((t, now) => {
        if (!W || document.body.classList.contains('viewing')) return; // the close-up covers the room
        mouse.sx += (mouse.x - mouse.sx) * 0.3; mouse.sy += (mouse.y - mouse.sy) * 0.3;
        if (now - roomAt > 420) { roomAt = now; on(room.x, () => { drawWall(t); drawShelf(t); drawPosters(t); drawDeck(t); drawComputer(t); drawBook(t); }); }
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(room.c, 0, 0);
        ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); P.reset();
        drawPorthole(t); drawReels(t); drawScreen(t);
        drawLight(t); P.reset(); drawCandle(t);
        // whatever you point at lights up by itself, as if the candle caught it
        hot += ((hover ? 1 : 0) - hot) * 0.25; if (hover) lastHover = hover;
        if (hot > 0.02 && lastHover) {
            lit.x.setTransform(1, 0, 0, 1, 0, 0); lit.x.clearRect(0, 0, lit.c.width, lit.c.height);
            on(lit.x, () => OBJ[lastHover](t));
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = hot; ctx.drawImage(lit.c, 0, 0);
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = hot * 0.55; ctx.filter = 'sepia(0.55) saturate(1.5)'; ctx.drawImage(lit.c, 0, 0); ctx.restore();
        }
        CodeKit.bloom(cv, ctx, glowCv, 0.26);
    });
})();
