// Consuming: the boat cabin as an ink sketch on paper. Same layout as the coded cabin (1600 x 1000),
// so the click spots line up. Color only where there's light: the candle flame and the lighthouse beam
// in the porthole, as yellow watercolor.
(function () {
    const L = { w: 1600, h: 1000 };
    const scene = document.getElementById('cabin');
    const cv = document.getElementById('cabinCanvas');
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = Sketch;
    const posters = [
        'https://image.tmdb.org/t/p/w185/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
        'https://image.tmdb.org/t/p/w185/f4oZTcfGrVTXKTWg157AwikXqmP.jpg',
        'https://image.tmdb.org/t/p/w185/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg',
    ].map((src) => { const i = new Image(); i.src = src; i.onload = () => { built = false; }; return i; });

    let k = 1, ox = 0, oy = 0, X0 = 0, X1 = 1600, Y1 = 1000, W = 0, H = 0, paperCv, inkCv, built = false, colorCv = null;
    const PORT = { x: 800, y: 250, r: 135 };
    const CANDLE = { x: 520, base: 698 };

    function size() {
        const r = scene.getBoundingClientRect();
        W = r.width; H = r.height;
        // fit the whole wall between the nav and the footer, then let the wall and desk run to every edge
        const top = W < 760 ? 70 : 64, bottom = W < 760 ? 40 : 30;
        k = Math.min(W / L.w, (H - top - bottom) / L.h);
        ox = (W - L.w * k) / 2; oy = top + (H - top - bottom - L.h * k) / 2 - 40 * k;
        X0 = -ox / k - 20; X1 = (W - ox) / k + 20; Y1 = (H - oy) / k + 20;
        const HOT = { shelf: [110, 120, 380, 420], deck: [150, 610, 250, 90], posters: [1080, 95, 360, 485], computer: [680, 470, 260, 246], book: [1080, 630, 220, 80] };
        for (const [n, [x, y, w, h]] of Object.entries(HOT)) { const el = scene.querySelector('.hot-' + n); if (el) Object.assign(el.style, { left: ox + x * k + 'px', top: oy + y * k + 'px', width: w * k + 'px', height: h * k + 'px' }); }
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        paperCv = S.paper(W * dpr, H * dpr);
        built = false; colorCv = null;
    }
    addEventListener('resize', size);
    size();

    const accents = [];
    function buildInk() {
        accents.length = 0;
        inkCv = document.createElement('canvas'); inkCv.width = W * dpr; inkCv.height = H * dpr;
        const c = inkCv.getContext('2d');
        c.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
        S.seed(7);
        const o = (w = 1.4) => ({ w: w / Math.max(0.6, k), jit: 1.4 });
        // ceiling beam and planks
        S.line(c, X0, 58, X1, 58, o(1.6));
        S.line(c, X0, 50, X1, 50, o(1));
        for (let y = 130; y < 700; y += 70) S.line(c, X0, y + S.j(2), X1, y + S.j(2), { ...o(0.9), alpha: 0.35, passes: 1 });
        for (let y = 60, n = 0; y < 700; y += 70, n++) for (let x = (n % 2) * 260 + 120 - 1040; x < X1; x += 520) if (x > X0) S.line(c, x, y, x + S.j(2), y + 70, { ...o(0.9), alpha: 0.3, passes: 1 });

        // porthole ring and bolts
        // a wooden cottage window with four panes and a sill
        const wr = PORT.r, wx0 = PORT.x - wr, wy0 = PORT.y - wr, ww = wr * 2, wh = wr * 1.9;
        S.rect(c, wx0, wy0, ww, wh, o(1.6));
        S.rect(c, wx0 - 18, wy0 - 18, ww + 36, wh + 36, o(1.6));
        S.line(c, PORT.x, wy0, PORT.x, wy0 + wh, o(1.4));
        S.line(c, wx0, wy0 + wh * 0.45, wx0 + ww, wy0 + wh * 0.45, o(1.4));
        S.rect(c, wx0 - 34, wy0 + wh + 18, ww + 68, 14, o(1.4));
        S.hatch(c, () => { c.beginPath(); c.rect(wx0 - 18, wy0 - 18, ww + 36, wh + 36); c.rect(wx0, wy0, ww, wh); }, 0.8, 7, { bounds: [wx0 - 40, wy0 - 40, ww + 80, wh + 80], alpha: 0.3, w: 0.8 });
        // little curtains tied at the sides
        S.path(c, [[wx0 - 14, wy0 - 14], [wx0 + 22, wy0 + 40], [wx0 + 8, wy0 + wh * 0.6], [wx0 - 10, wy0 + wh + 12]], o(1.1));
        S.path(c, [[wx0 + ww + 14, wy0 - 14], [wx0 + ww - 22, wy0 + 40], [wx0 + ww - 8, wy0 + wh * 0.6], [wx0 + ww + 10, wy0 + wh + 12]], o(1.1));

        // shelf with cassettes lying flat
        const sx = 110, sy = 120, sw = 380, sh = 420;
        S.rect(c, sx, sy, sw, sh, o(1.6));
        for (let row = 0; row < 3; row++) {
            const y0 = sy + 24 + row * 132, hh = 104;
            S.line(c, sx + 6, y0 + hh + 2, sx + sw - 6, y0 + hh + 2, o(1.4));
            S.line(c, sx + 6, y0 + hh + 8, sx + sw - 6, y0 + hh + 8, { ...o(1), passes: 1 });
            for (let col = 0; col < 3; col++) {
                const n = [6, 4, 5, 3, 6, 5, 5, 6, 2][row * 3 + col];
                const x0 = sx + 30 + col * 112;
                for (let i = 0; i < n; i++) {
                    const cy = y0 + hh - (i + 1) * 15, cw = 96 - (i % 2) * 4, cx = x0 + (i % 2) * 2 + S.j(2);
                    S.rect(c, cx, cy, cw, 13, { ...o(1), passes: 1 });
                    S.line(c, cx + 10, cy + 6.5, cx + 10 + cw * 0.5, cy + 6.5, { ...o(0.7), passes: 1, alpha: 0.55 });
                    if ((i + col + row) % 3 === 0) S.hatch(c, () => { c.beginPath(); c.rect(cx, cy, cw, 13); }, -0.9, 4, { bounds: [cx, cy, cw, 13], alpha: 0.4, w: 0.6 });
                }
            }
        }

        // posters: grey prints taped up
        const P = [[1090, 130, 150, 220, -0.05], [1280, 105, 150, 220, 0.03], [1200, 380, 130, 190, 0.06]];
        P.forEach(([x, y, w, h, rot], i) => {
            c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot);
            // each poster is its own little ink drawing, with one watercolor accent
            const lw = (v) => ({ w: v / Math.max(0.6, k), jit: 1, passes: 1 });
            S.rect(c, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, lw(0.8));
            if (i === 0) { // a rose on a dark field: the godfather
                S.hatch(c, () => { c.beginPath(); c.rect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16); }, 0.8, 4, { bounds: [-w / 2, -h / 2, w, h], alpha: 0.55, w: 0.7 });
                c.fillStyle = '#F2EBDD'; c.beginPath(); c.arc(0, -10, 30, 0, 7); c.fill();
                for (let q = 0; q < 4; q++) S.circle(c, 0, -10, 8 + q * 6, { ...lw(1.1), ry: 7 + q * 5.5 });
                S.line(c, 0, 20, -6, 80, lw(1.3)); S.poly(c, [[-4, 50], [-22, 40], [-6, 46]], lw(1));
                accents.push(['circle', x + w / 2, y + h / 2 - 10, 30, [200, 70, 70]]);
            } else if (i === 1) { // a heron standing in reeds
                S.poly(c, [[-10, 70], [-6, 20], [-14, -10], [-4, -40], [10, -46], [30, -40], [12, -36], [2, -30], [6, 0], [16, 20], [0, 30], [-6, 20]], lw(1.2));
                S.line(c, -6, 30, -12, 85, lw(1)); S.line(c, 0, 30, 4, 85, lw(1));
                for (let r = -50; r <= 55; r += 12) S.line(c, r, 85, r + 6, 50 + Math.abs(r) % 20, lw(0.8));
                S.circle(c, 30, -70, 14, lw(1));
                accents.push(['circle', x + w / 2 + 30, y + h / 2 - 70, 14, [242, 196, 70]]);
            } else { // two figures under city lights: oldboy
                for (let b = 0; b < 5; b++) { const bx = -50 + b * 22, bh = 50 + (b * 37) % 60; S.rect(c, bx, -80 + (110 - bh), 18, bh, lw(0.9)); }
                S.circle(c, -10, 20, 6, lw(1)); S.line(c, -10, 26, -10, 60, lw(1.2)); S.line(c, -10, 60, -16, 82, lw(1)); S.line(c, -10, 60, -4, 82, lw(1));
                S.circle(c, 12, 22, 6, lw(1)); S.line(c, 12, 28, 12, 60, lw(1.2)); S.line(c, 12, 60, 6, 82, lw(1)); S.line(c, 12, 60, 18, 82, lw(1));
                accents.push(['rect', x + 14, y + 24, w - 28, 70, [200, 90, 140]]);
            }
            S.rect(c, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, o(1.3));
            // tape
            c.fillStyle = 'rgba(230, 210, 160, 0.55)'; c.save(); c.rotate(-rot * 2); c.fillRect(-26, -h / 2 - 16, 52, 18); c.restore();
            c.restore();
        });

        // desk, drawers
        const top = 700;
        S.line(c, X0, top, X1, top, o(1.8));
        S.line(c, X0, top + 18, X1, top + 18, o(1.2));
        for (const dx of [260, 1340]) { S.rect(c, dx - 150, top + 70, 300, 120, o(1.2)); S.circle(c, dx, top + 130, 6, { ...o(1), passes: 1 }); }
        S.hatch(c, () => { c.beginPath(); c.rect(X0, top + 18, X1 - X0, Y1 - top - 18); }, -0.7, 10, { bounds: [X0, top, X1 - X0, Y1 - top], alpha: 0.18, w: 0.8 });

        // tape deck
        S.rect(c, 150, 610, 250, 90, o(1.4));
        S.rect(c, 172, 628, 140, 52, o(1.1));
        S.circle(c, 360, 640, 5, { ...o(1), passes: 1 });
        for (const bx of [330, 350, 370]) S.rect(c, bx - 6, 668, 12, 14, { ...o(0.9), passes: 1 });

        // candle and holder
        const { x: cx, base } = CANDLE;
        S.circle(c, cx, base, 46, { ...o(1.3), ry: 9 });
        S.circle(c, cx + 54, base - 8, 10, { ...o(1.1), passes: 1 });
        S.poly(c, [[cx - 16, base - 4], [cx - 16, base - 120], [cx + 16, base - 120], [cx + 16, base - 4]], o(1.4));
        S.circle(c, cx, base - 120, 16, { ...o(1), ry: 4, passes: 1 });
        S.poly(c, [[cx + 8, base - 120], [cx + 12, base - 100], [cx + 9, base - 88]], { ...o(1), passes: 1 });
        S.line(c, cx, base - 121, cx + 1, base - 131, o(1.4));

        // computer
        const X = 715, Y = 505, w = 190, h = 140;
        S.rect(c, X - 34, Y - 32, w + 68, h + 82, o(1.6));
        S.rect(c, X, Y, w, h, o(1.3));
        S.hatch(c, () => { c.beginPath(); c.rect(X, Y, w, h); }, 0, 5, { bounds: [X, Y, w, h], alpha: 0.25, w: 0.7 });
        S.rect(c, X + w / 2 - 30, Y + h + 50, 60, 18, o(1.1));
        S.rect(c, X - 40, 690, w + 80, 26, o(1.2));
        for (let kx = X - 30; kx < X + w + 30; kx += 14) S.line(c, kx, 694, kx, 712, { ...o(0.6), passes: 1, alpha: 0.5 });

        // book
        S.rect(c, 1080, 668, 220, 32, o(1.4));
        for (let ly = 684; ly < 698; ly += 3) S.line(c, 1088, ly, 1292, ly, { ...o(0.6), passes: 1, alpha: 0.45 });
        S.hatch(c, () => { c.beginPath(); c.rect(1080, 668, 220, 14); }, -0.8, 4, { bounds: [1080, 668, 220, 14], alpha: 0.6, w: 0.7 });

        // mug
        S.poly(c, [[1400, 630], [1404, 698], [1450, 698], [1454, 630]], o(1.4));
        S.circle(c, 1427, 630, 27, { ...o(1.1), ry: 6, passes: 1 });
        S.circle(c, 1462, 662, 14, { ...o(1.2), passes: 1 });
        built = true;
    }

    const mouse = { x: -999, y: -999 };
    addEventListener('pointermove', (e) => { const r = scene.getBoundingClientRect(); mouse.x = (e.clientX - r.left - ox) / k; mouse.y = (e.clientY - r.top - oy) / k; });

    let boil = 0, last = 0;
    function frame(now) {
        const t = now / 1000;
        if (!built) buildInk();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(paperCv, 0, 0);
        if (!colorCv) {
            colorCv = document.createElement('canvas'); colorCv.width = W * dpr; colorCv.height = H * dpr;
            const p = colorCv.getContext('2d'); p.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); p.filter = 'blur(4px)';
            const wash = (x, y, w, h, rgb, a) => { p.fillStyle = `rgba(${rgb},${a})`; p.beginPath(); p.roundRect(x, y, w, h, 8); p.fill(); };
            wash(X0, -200, X1 - X0, 900, '215, 180, 135', 0.5);        // warm wood wall
            wash(X0, 700, X1 - X0, Y1 - 700, '175, 125, 80', 0.55);        // desk
            wash(110, 120, 380, 420, '200, 160, 120', 0.35);      // shelf
            p.fillStyle = 'rgba(80, 125, 195, 0.6)'; p.fillRect(665, 115, 270, 257); // window sky and sea
            p.beginPath(); p.rect(647, 97, 306, 293); p.rect(665, 115, 270, 257); p.fillStyle = 'rgba(205, 165, 110, 0.5)'; p.fill('evenodd'); wash(631, 390, 338, 14, '195, 155, 105', 0.55); // window frame and sill
            wash(1080, 668, 220, 32, '190, 55, 50', 0.8);         // red book
            wash(150, 610, 250, 90, '150, 160, 175', 0.4);        // tape deck
            wash(715, 505, 190, 140, '120, 190, 160', 0.35);      // screen
            wash(681, 473, 258, 222, '225, 215, 190', 0.35);      // monitor
            for (const [x, y, rgb] of [[130, 140, '200,120,110'], [242, 270, '120,160,190'], [354, 404, '150,180,120'], [130, 404, '220,180,110'], [242, 140, '180,140,190']]) wash(x, y, 100, 90, rgb, 0.3); // cassette stacks
            p.filter = 'none';
        }
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(colorCv, 0, 0); ctx.restore();
        ctx.drawImage(inkCv, 0, 0);
        ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
        if (!reduce && now - last > 170) { boil++; last = now; }
        const ow = (w) => ({ w: w / Math.max(0.6, k), passes: 1 });

        // inside the porthole: stars, the island, the lighthouse, drifting sea strokes
        const { x: px, y: py, r } = PORT;
        ctx.save(); ctx.beginPath(); ctx.rect(px - r + 2, py - r + 2, r * 2 - 4, r * 1.9 - 4); ctx.clip();
        const hz = py + 40 + (reduce ? 0 : Math.sin(t * 0.45) * 4);
        S.seed(80 + boil % 3);
        for (const [sx, sy, sr] of [[720, 160, 4], [770, 140, 3], [840, 170, 5], [890, 200, 3], [700, 220, 3], [860, 130, 3]]) S.star(ctx, sx, sy, sr, { ...ow(1), rot: sx });
        S.line(ctx, px - r, hz, px + r, hz, ow(1.2));
        const ix = px - 60;
        S.poly(ctx, [[ix - 70, hz], [ix - 30, hz - 14], [ix + 20, hz - 12], [ix + 70, hz]], ow(1.2));
        // two little trees: a trunk and a bumpy canopy
        for (const [tx, s] of [[-44, 1], [-26, 0.8]]) {
            S.line(ctx, ix + tx, hz - 11, ix + tx, hz - 22 * s, ow(1));
            const cy = hz - 28 * s, pts = [];
            for (let a = 0; a <= 6.4; a += 0.5) { const rr = 8 * s * (1 + 0.18 * Math.sin(a * 5)); pts.push([ix + tx + Math.cos(a) * rr * 0.9, cy + Math.sin(a) * rr]); }
            S.path(ctx, pts, ow(0.9));
        }
        const lx = ix + 30, ltop = hz - 70;
        S.poly(ctx, [[lx - 7, hz - 12], [lx - 4, ltop], [lx + 4, ltop], [lx + 7, hz - 12]], ow(1.2));
        S.rect(ctx, lx - 5, ltop - 9, 10, 9, ow(1));
        S.poly(ctx, [[lx - 7, ltop - 9], [lx, ltop - 16], [lx + 7, ltop - 9]], ow(1));
        for (let row = 0; row < 5; row++) {
            const y = hz + 12 + row * 18, gap = 46, drift = reduce ? 0 : (t * (5 + row * 3)) % gap;
            for (let x = px - r - gap + drift + (row % 2) * 20; x < px + r; x += gap) S.line(ctx, x, y, x + 14 + row * 3, y, { ...ow(0.9), alpha: 0.5 });
        }
        ctx.restore();
        // the beam sweeping across the water, in watercolor
        const ang = reduce ? -0.2 : Math.sin(t * 0.35) * 1.4 - 0.1, bx = lx, by = ltop - 5;
        S.wash(ctx, (w, kk) => {
            w.moveTo(bx, by); w.arc(bx, by, r * 2.2, ang - 0.17 - kk * 0.008, ang + 0.17 + kk * 0.008); w.closePath();
        }, { alpha: 0.55, clip: (w) => { w.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); w.rect(px - r + 2, py - r + 2, r * 2 - 4, r * 1.9 - 4); } });
        // the porthole beam has to be clipped, so draw it as its own shape
        S.wash(ctx, (w, kk) => { w.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); w.arc(bx, by, 8 + kk, 0, 7); }, { alpha: 0.7 });

        for (const a of accents) {
            if (a[0] === 'circle') S.wash(ctx, (w, kk) => { w.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); w.arc(a[1], a[2], a[3] + kk, 0, 7); }, { alpha: 0.45, color: a[4] });
            else S.wash(ctx, (w, kk) => { w.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); w.rect(a[1] + kk, a[2] + kk, a[3], a[4]); }, { alpha: 0.3, color: a[5] });
        }
        // tape deck reels turning
        for (const rx of [205, 278]) {
            ctx.save(); ctx.translate(rx, 654); ctx.rotate(reduce ? 0 : t * 1.2);
            S.seed(90); S.circle(ctx, 0, 0, 13, ow(1));
            for (let s = 0; s < 3; s++) { const a = s * 2.09; S.line(ctx, Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 11, Math.sin(a) * 11, ow(0.9)); }
            ctx.restore();
        }
        // mug steam
        if (!reduce) {
            ctx.strokeStyle = S.INK; ctx.lineWidth = 1 / Math.max(0.6, k);
            for (let s = 0; s < 2; s++) {
                const ph = (t * 0.35 + s * 0.5) % 1; ctx.globalAlpha = 0.7 * Math.sin(ph * Math.PI);
                ctx.beginPath();
                for (let q = 0; q <= 1; q += 0.08) { const sx = 1418 + s * 18 + Math.sin(q * 6 + t * 2 + s) * 5, sy = 620 - q * 60 - ph * 20; q ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }
        // candle flame: ink outline, watercolor glow and color
        const { x: cx, base } = CANDLE, fy = base - 132;
        const sway = reduce ? 0 : Math.sin(t * 3.1) * 2.2 + Math.sin(t * 7.7) * 1.1;
        const fl = 1 + (reduce ? 0 : Math.sin(t * 7.3) * 0.04 + Math.sin(t * 13.1) * 0.03);
        S.wash(ctx, (w, kk) => { w.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); w.arc(cx, fy - 14, (260 + kk * 14) * fl, 0, 7); }, { alpha: 0.4, radial: [cx, fy - 14, 260 * fl] });
        S.wash(ctx, (w, kk) => { w.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy); w.arc(cx, fy - 12, (60 + kk * 4) * fl, 0, 7); }, { alpha: 0.5, radial: [cx, fy - 12, 60 * fl] });
        S.wash(ctx, (w) => {
            w.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
            w.moveTo(cx - 7, fy); w.quadraticCurveTo(cx - 9, fy - 14, cx + sway, fy - 30); w.quadraticCurveTo(cx + 9, fy - 14, cx + 7, fy); w.quadraticCurveTo(cx, fy + 6, cx - 7, fy);
        }, { alpha: 0.9, color: [240, 170, 50] });
        ctx.strokeStyle = S.INK; ctx.lineWidth = 1.2 / Math.max(0.6, k);
        ctx.beginPath(); ctx.moveTo(cx - 7, fy); ctx.quadraticCurveTo(cx - 9, fy - 14, cx + sway, fy - 30); ctx.quadraticCurveTo(cx + 9, fy - 14, cx + 7, fy); ctx.quadraticCurveTo(cx, fy + 6, cx - 7, fy); ctx.stroke();

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
