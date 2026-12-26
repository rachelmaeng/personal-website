// Consuming: the boat cabin drawn in code, in the homepage's own style:
// deep navy, simple dark silhouettes with faint cool edges, and only gold light.
// The porthole shows the homepage's sky and sea at Austin time with the lighthouse turning.
// Your cursor is a lantern that brings out the details. Logical space is 1600 x 1000.
(function () {
    const L = { w: 1600, h: 1000 };
    const scene = document.getElementById('cabin');
    const cv = document.getElementById('cabinCanvas');
    const mainCtx = cv.getContext('2d');
    let ctx = mainCtx;
    const off = document.createElement('canvas'), offCtx = off.getContext('2d');
    let hover = null;
    const HOVER = { shelf: [100, 110, 400, 440], deck: [145, 605, 260, 96], posters: [1075, 90, 370, 495], computer: [675, 465, 270, 237], book: [1075, 660, 230, 41] };
    document.querySelectorAll('.hot').forEach((b) => { const key = [...b.classList].find((x) => x.startsWith('hot-'))?.slice(4); b.addEventListener('mouseenter', () => { hover = key; }); b.addEventListener('mouseleave', () => { if (hover === key) hover = null; }); b.addEventListener('focus', () => { hover = key; }); b.addEventListener('blur', () => { hover = null; }); });
    let glow = 0, lastHover = null;
    const dark = document.createElement('canvas');
    const dctx = dark.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const posters = [
        'https://image.tmdb.org/t/p/w185/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
        'https://image.tmdb.org/t/p/w185/f4oZTcfGrVTXKTWg157AwikXqmP.jpg',
        'https://image.tmdb.org/t/p/w185/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg',
    ].map((src) => { const i = new Image(); i.src = src; return i; });

    let k = 1, W = 0, H = 0;
    function size() {
        const r = scene.getBoundingClientRect();
        W = r.width; H = r.height; k = W / L.w;
        for (const c of [cv, dark]) { c.width = W * dpr; c.height = H * dpr; }
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    addEventListener('resize', size);
    size();

    const mouse = { x: -999, y: -999 };
    addEventListener('pointermove', (e) => {
        const r = scene.getBoundingClientRect();
        mouse.x = (e.clientX - r.left) / k; mouse.y = (e.clientY - r.top) / k;
    });

    const EDGE = 'rgba(70, 88, 108, 0.45)';
    const SIL = '#0A0F17', SIL2 = '#0D131D';
    const GOLD = (a) => `rgba(232, 200, 112, ${a})`;
    const PORT = { x: 800, y: 250, r: 135 };
    const LAMP = { x: 520, y: 548 };
    const SCREEN = { x: 715, y: 505, w: 190, h: 140 };
    const stars = Array.from({ length: 40 }, () => ({ a: Math.random() * 6.3, d: Math.random(), tw: Math.random() * 6, s: 0.5 + Math.random() }));
    const cassettes = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) cassettes.push({ row, i, hue: [8, 40, 210, 120, 340, 45, 270, 30, 200][(i + row * 4) % 9], w: 26 + ((i * 7 + row) % 3) * 3 });

    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function edge(path) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1 / k; path(); ctx.stroke(); }

    function drawRoom(t) {
        // wall
        const g = ctx.createLinearGradient(0, 0, 0, L.h);
        g.addColorStop(0, '#121B2C'); g.addColorStop(0.7, '#182337'); g.addColorStop(1, '#111827');
        ctx.fillStyle = g; ctx.fillRect(0, 0, L.w, L.h);
        // planks
        ctx.strokeStyle = 'rgba(40, 56, 78, 0.35)'; ctx.lineWidth = 1 / k;
        for (let y = 90; y < 700; y += 68) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L.w, y); ctx.stroke(); }
        for (let y = 90, n = 0; y < 700; y += 68, n++) for (let x = (n % 2) * 260 + 120; x < L.w; x += 520) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 68); ctx.stroke(); }
        // ceiling beam
        ctx.fillStyle = SIL; ctx.fillRect(0, 0, L.w, 58);
        edge(() => { ctx.beginPath(); ctx.moveTo(0, 58); ctx.lineTo(L.w, 58); });
    }

    function drawPorthole(t) {
        const { x, y, r } = PORT;
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
        const pal = typeof getSkyPalette === 'function' ? getSkyPalette() : { sky: ['#0C1320', '#101828', '#141E30'], ocean: '#121A24', stars: 1 };
        const hz = y + r * 0.28 + (reduce ? 0 : Math.sin(t * 0.45) * 4);
        const sg = ctx.createLinearGradient(0, y - r, 0, hz);
        sg.addColorStop(0, pal.sky[0]); sg.addColorStop(0.6, pal.sky[1]); sg.addColorStop(1, pal.sky[2]);
        ctx.fillStyle = sg; ctx.fillRect(x - r, y - r, r * 2, hz - (y - r));
        for (const s of stars) {
            const sx = x + Math.cos(s.a) * r * s.d, sy = y - r + (hz - (y - r)) * (0.1 + 0.8 * ((s.a * 7) % 1));
            const a = (0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s.tw))) * pal.stars;
            ctx.fillStyle = `rgba(230, 235, 250, ${a})`; ctx.beginPath(); ctx.arc(sx, sy, s.s, 0, 7); ctx.fill();
        }
        ctx.fillStyle = pal.ocean; ctx.fillRect(x - r, hz, r * 2, r * 2);
        ctx.strokeStyle = 'rgba(40, 60, 80, 0.5)'; ctx.lineWidth = 1;
        for (let row = 0; row < 4; row++) {
            const wy = hz + 10 + row * 22; ctx.beginPath();
            for (let wx = x - r; wx <= x + r; wx += 4) { const v = Math.sin(wx * 0.04 + t * 0.9 + row * 2) * (1.5 + row * 0.5); wx === x - r ? ctx.moveTo(wx, wy + v) : ctx.lineTo(wx, wy + v); }
            ctx.stroke();
        }
        // the island and lighthouse, far off, same silhouette as the homepage
        const ix = x - 70;
        ctx.fillStyle = '#0A0E14';
        ctx.beginPath(); ctx.moveTo(ix - 70, hz + 1); ctx.quadraticCurveTo(ix - 30, hz - 16, ix + 10, hz - 12); ctx.quadraticCurveTo(ix + 50, hz - 14, ix + 80, hz + 1); ctx.fill();
        for (const [tx, tr] of [[-52, 6], [-40, 7], [-28, 5]]) { ctx.beginPath(); ctx.arc(ix + tx, hz - 15, tr, 0, 7); ctx.fill(); }
        const lx = ix + 34, top = hz - 62;
        ctx.beginPath(); ctx.moveTo(lx - 5, hz - 12); ctx.lineTo(lx - 3, top); ctx.lineTo(lx + 3, top); ctx.lineTo(lx + 5, hz - 12); ctx.fill();
        ctx.fillRect(lx - 5, top - 6, 10, 6);
        // its beam sweeping slowly
        const ang = reduce ? -0.2 : Math.sin(t * 0.35) * 1.4 - 0.1;
        const bg = ctx.createRadialGradient(lx, top - 3, 0, lx, top - 3, r * 2.2);
        bg.addColorStop(0, GOLD(0.5)); bg.addColorStop(0.4, GOLD(0.12)); bg.addColorStop(1, GOLD(0));
        ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(lx, top - 3); ctx.arc(lx, top - 3, r * 2.2, ang - 0.16, ang + 0.16); ctx.closePath(); ctx.fill();
        const lg = ctx.createRadialGradient(lx, top - 3, 0, lx, top - 3, 14);
        lg.addColorStop(0, GOLD(0.9)); lg.addColorStop(1, GOLD(0)); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, top - 3, 14, 0, 7); ctx.fill();
        // glass sheen
        const gl = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
        gl.addColorStop(0, 'rgba(255,255,255,0.07)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)');
        ctx.fillStyle = gl; ctx.fillRect(x - r, y - r, r * 2, r * 2);
        ctx.restore();
        // the ring and its bolts
        ctx.lineWidth = 22; ctx.strokeStyle = SIL2; ctx.beginPath(); ctx.arc(x, y, r + 11, 0, 7); ctx.stroke();
        ctx.lineWidth = 1 / k; ctx.strokeStyle = GOLD(0.28); ctx.beginPath(); ctx.arc(x, y, r + 22, 0, 7); ctx.stroke();
        ctx.strokeStyle = EDGE; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.fillStyle = GOLD(0.35); ctx.beginPath(); ctx.arc(x + Math.cos(a) * (r + 11), y + Math.sin(a) * (r + 11), 2.6, 0, 7); ctx.fill(); }
    }

    function drawShelf() {
        const x = 110, y = 120, w = 380, h = 420;
        ctx.fillStyle = SIL; rr(x, y, w, h, 4); ctx.fill(); edge(() => rr(x, y, w, h, 4));
        for (let row = 0; row < 3; row++) {
            const sy = y + 24 + row * 132, sh = 104;
            ctx.fillStyle = '#070B12'; ctx.fillRect(x + 18, sy, w - 36, sh);
            edge(() => { ctx.beginPath(); ctx.moveTo(x + 14, sy + sh + 1); ctx.lineTo(x + w - 14, sy + sh + 1); });
            // cassettes lying flat in stacks, spines out
            for (let col = 0; col < 3; col++) {
                const n = [6, 4, 5, 3, 6, 5, 5, 6, 2][row * 3 + col];
                const colX = x + 30 + col * 112;
                for (let i = 0; i < n; i++) {
                    const c = cassettes[(row * 9 + col * 3 + i) % cassettes.length];
                    const cy = sy + sh - (i + 1) * 15;
                    const cw = 96 - (i % 2) * 4;
                    ctx.fillStyle = `hsla(${c.hue}, 22%, 34%, 0.9)`;
                    ctx.fillRect(colX + (i % 2) * 2, cy, cw, 13);
                    ctx.fillStyle = 'rgba(230, 222, 200, 0.45)';
                    ctx.fillRect(colX + 10 + (i % 2) * 2, cy + 4, cw * 0.55, 5);
                }
            }
        }
    }

    function drawPosters() {
        const P = [[1090, 130, 150, 220, -0.05], [1280, 105, 150, 220, 0.03], [1200, 380, 130, 190, 0.06]];
        P.forEach(([x, y, w, h, rot], i) => {
            ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot);
            ctx.fillStyle = '#1A2130'; ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
            const im = posters[i];
            if (im.complete && im.naturalWidth) { ctx.globalAlpha = 0.85; ctx.filter = 'saturate(0.45) brightness(0.75)'; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.globalAlpha = 1; ctx.filter = 'none'; }
            ctx.strokeStyle = EDGE; ctx.lineWidth = 1 / k; ctx.strokeRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
            ctx.fillStyle = GOLD(0.6); ctx.beginPath(); ctx.arc(0, -h / 2 - 1, 3.2, 0, 7); ctx.fill();
            ctx.restore();
        });
    }

    function drawDesk(t) {
        const top = 700;
        ctx.fillStyle = SIL; ctx.fillRect(0, top, L.w, L.h - top);
        ctx.fillStyle = SIL2; ctx.fillRect(0, top, L.w, 18);
        edge(() => { ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(L.w, top); });
        edge(() => { ctx.beginPath(); ctx.moveTo(0, top + 18); ctx.lineTo(L.w, top + 18); });
        for (const dx of [260, 1340]) { edge(() => rr(dx - 150, top + 70, 300, 120, 6)); ctx.fillStyle = GOLD(0.25); ctx.beginPath(); ctx.arc(dx, top + 130, 4, 0, 7); ctx.fill(); }

        // tape deck
        ctx.fillStyle = SIL2; rr(150, 610, 250, 90, 8); ctx.fill(); edge(() => rr(150, 610, 250, 90, 8));
        ctx.fillStyle = '#05080D'; rr(172, 628, 140, 52, 4); ctx.fill();
        for (const rx of [205, 278]) { ctx.save(); ctx.translate(rx, 654); ctx.rotate(reduce ? 0 : t * 1.2); ctx.strokeStyle = 'rgba(200,205,215,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.stroke(); for (let s = 0; s < 3; s++) { ctx.rotate(2.09); ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, 12); ctx.stroke(); } ctx.restore(); }
        ctx.fillStyle = GOLD(0.6 + 0.3 * Math.sin(t * 2.5)); ctx.beginPath(); ctx.arc(360, 640, 4, 0, 7); ctx.fill();

        // candle in a little brass holder
        const cx = 520, base = 698;
        ctx.fillStyle = '#1C2433'; ctx.beginPath(); ctx.ellipse(cx, base, 46, 9, 0, 0, 7); ctx.fill();
        edge(() => { ctx.beginPath(); ctx.ellipse(cx, base, 46, 9, 0, 0, 7); });
        ctx.strokeStyle = '#1C2433'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + 50, base - 8, 10, -1.6, 1.6); ctx.stroke();
        const wax = ctx.createLinearGradient(cx - 16, 0, cx + 16, 0);
        wax.addColorStop(0, '#CFC3A6'); wax.addColorStop(0.5, '#EFE6CF'); wax.addColorStop(1, '#BBAE90');
        ctx.fillStyle = wax; rr(cx - 16, base - 120, 32, 116, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,210,0.6)'; ctx.beginPath(); ctx.ellipse(cx, base - 120, 16, 4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#EFE6CF'; ctx.beginPath(); ctx.moveTo(cx + 8, base - 120); ctx.quadraticCurveTo(cx + 13, base - 100, cx + 10, base - 88); ctx.quadraticCurveTo(cx + 6, base - 100, cx + 8, base - 120); ctx.fill();
        ctx.strokeStyle = '#2A2420'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, base - 121); ctx.lineTo(cx + 1, base - 130); ctx.stroke();
        // the flame, swaying
        const sway = reduce ? 0 : Math.sin(t * 3.1) * 2.2 + Math.sin(t * 7.7) * 1.1;
        const fy = base - 132;
        const fg = ctx.createRadialGradient(cx, fy - 8, 1, cx, fy - 6, 16);
        fg.addColorStop(0, 'rgba(255, 250, 225, 1)'); fg.addColorStop(0.45, 'rgba(255, 205, 110, 0.95)'); fg.addColorStop(1, 'rgba(240, 140, 50, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.moveTo(cx - 7, fy); ctx.quadraticCurveTo(cx - 8, fy - 14, cx + sway, fy - 30); ctx.quadraticCurveTo(cx + 8, fy - 14, cx + 7, fy); ctx.quadraticCurveTo(cx, fy + 6, cx - 7, fy); ctx.fill();
        ctx.fillStyle = 'rgba(120, 160, 255, 0.5)'; ctx.beginPath(); ctx.ellipse(cx, fy - 1, 3, 4, 0, 0, 7); ctx.fill();

        // computer
        const { x, y, w, h } = SCREEN;
        ctx.fillStyle = '#151C29'; rr(x - 34, y - 32, w + 68, h + 82, 14); ctx.fill(); edge(() => rr(x - 34, y - 32, w + 68, h + 82, 14));
        const sg = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 0.7);
        sg.addColorStop(0, 'rgba(70, 140, 120, 0.55)'); sg.addColorStop(1, 'rgba(15, 40, 35, 0.9)');
        ctx.fillStyle = sg; rr(x, y, w, h, 12); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let sy = y; sy < y + h; sy += 3) ctx.fillRect(x, sy, w, 1);
        ctx.fillStyle = '#151C29'; ctx.fillRect(x + w / 2 - 30, y + h + 50, 60, 18);
        ctx.fillStyle = SIL2; rr(x - 40, 690, w + 80, 26, 4); ctx.fill(); edge(() => rr(x - 40, 690, w + 80, 26, 4));
        ctx.fillStyle = 'rgba(120, 220, 160, 0.8)'; ctx.fillRect(x + w + 14, y + h + 32, 8, 4);

        // book
        ctx.fillStyle = '#2A1517'; rr(1080, 668, 220, 32, 3); ctx.fill();
        ctx.fillStyle = 'rgba(225, 215, 190, 0.35)'; ctx.fillRect(1086, 688, 208, 8);
        edge(() => rr(1080, 668, 220, 32, 3));

    }

    function drawDarkness(t) {
        // everything sits in the dark; the lamp, the porthole, the screen and your lantern lift it
        dctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
        dctx.globalCompositeOperation = 'source-over';
        dctx.clearRect(0, 0, L.w, L.h);
        dctx.fillStyle = 'rgba(4, 7, 12, 0.5)'; dctx.fillRect(0, 0, L.w, L.h);
        dctx.globalCompositeOperation = 'destination-out';
        const hole = (x, y, r, a) => { const g = dctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = g; dctx.beginPath(); dctx.arc(x, y, r, 0, 7); dctx.fill(); };
        const fl = 1 + Math.sin(t * 7.3) * 0.03 + Math.sin(t * 13.7) * 0.02;
        hole(LAMP.x, LAMP.y + 40, 520 * fl, 0.95);
        hole(PORT.x, PORT.y, 230, 1);
        hole(PORT.x, PORT.y + 300, 260, 0.35);
        hole(SCREEN.x + SCREEN.w / 2, SCREEN.y + SCREEN.h / 2, 170, 0.6);
        if (mouse.x > -500) hole(mouse.x, mouse.y, 300, 0.95);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(dark, 0, 0);
        // warm light from the lamp on top
        ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
        ctx.globalCompositeOperation = 'screen';
        const lg = ctx.createRadialGradient(LAMP.x, LAMP.y, 0, LAMP.x, LAMP.y + 80, 560 * fl);
        lg.addColorStop(0, 'rgba(255, 196, 110, 0.38)'); lg.addColorStop(0.3, 'rgba(255, 180, 90, 0.14)'); lg.addColorStop(1, 'rgba(255, 180, 90, 0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(LAMP.x, LAMP.y + 80, 560, 0, 7); ctx.fill();
        const bulb = ctx.createRadialGradient(LAMP.x, LAMP.y, 0, LAMP.x, LAMP.y, 40 * fl);
        bulb.addColorStop(0, 'rgba(255, 240, 200, 0.95)'); bulb.addColorStop(1, GOLD(0));
        bulb.addColorStop(0.3, 'rgba(255, 210, 130, 0.35)'); ctx.fillStyle = bulb; ctx.beginPath(); ctx.arc(LAMP.x, LAMP.y, 40, 0, 7); ctx.fill();
        if (mouse.x > -500) {
            const mg = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 260);
            mg.addColorStop(0, GOLD(0.08)); mg.addColorStop(1, GOLD(0));
            ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 260, 0, 7); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
    }

    function frame(now) {
        const t = now / 1000;
        ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
        drawRoom(t);
        drawShelf();
        drawPosters();
        drawPorthole(t);
        drawDesk(t);
        drawDarkness(t);
        // the hovered thing lights up, as if the candle caught it: redraw just it, brighter, on top of the dark
        glow += ((hover ? 1 : 0) - glow) * 0.18;
        if (hover && HOVER[hover]) lastHover = hover;
        if (glow > 0.02 && lastHover) {
            if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
            offCtx.setTransform(1, 0, 0, 1, 0, 0); offCtx.clearRect(0, 0, off.width, off.height);
            offCtx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
            const [x, y, w, h] = HOVER[lastHover];
            offCtx.save(); offCtx.beginPath(); offCtx.rect(x, y, w, h); offCtx.clip();
            ctx = offCtx;
            if (lastHover === 'shelf') drawShelf(); else if (lastHover === 'posters') drawPosters(); else drawDesk(t);
            ctx = mainCtx;
            offCtx.restore();
            mainCtx.save(); mainCtx.setTransform(1, 0, 0, 1, 0, 0);
            mainCtx.globalAlpha = glow;
            mainCtx.filter = 'brightness(1.45) saturate(1.1) drop-shadow(0 0 14px rgba(232, 200, 112, 0.45))';
            mainCtx.drawImage(off, 0, 0);
            mainCtx.restore();
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
