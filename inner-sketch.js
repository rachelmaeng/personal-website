// Inner pages on sketch paper: a pen-line horizon with a tiny lighthouse and its watercolor glow,
// a few asterisk stars. Text sits on the paper in ink.
(function () {
    const cv = document.getElementById('constellation-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = Sketch;
    let W, H, paperCv, inkCv, hz, lx;
    const page = /building/.test(location.pathname) ? 'projects' : /writing/.test(location.pathname) ? 'writing' : 'about';
    const MOON = { x: 0, y: 0 };
    function layout() {
        W = innerWidth; H = innerHeight;
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        hz = H * 0.88; lx = W * (W < 700 ? 0.86 : 0.9);
        paperCv = S.paper(W * dpr, H * dpr);
        if (document.body.dataset.color !== 'off') {
            // soft watercolor: a pale sunset sky fading out under the text, blue sea at the bottom
            const p = paperCv.getContext('2d'); p.save(); p.setTransform(dpr, 0, 0, dpr, 0, 0);
            p.globalCompositeOperation = 'multiply'; p.filter = 'blur(10px)';
            const SK = {
                about: [[0, '170,195,228,0.35'], [0.45, '240,200,205,0.18'], [0.85, '250,210,160,0.32'], [1, '250,205,150,0.4']],
                projects: [[0, '250,215,150,0.3'], [0.5, '248,190,120,0.35'], [0.9, '240,150,100,0.45'], [1, '235,140,95,0.5']],
                writing: [[0, '55,80,165,0.6'], [0.5, '100,130,200,0.42'], [0.85, '150,170,220,0.32'], [1, '165,180,225,0.34']],
            }[page];
            const SE = { about: ['160,200,222,0.5', '110,170,198,0.6'], projects: ['120,170,180,0.5', '80,130,150,0.6'], writing: ['65,95,170,0.55', '40,65,140,0.65'] }[page];
            const sky = p.createLinearGradient(0, 0, 0, hz);
            SK.forEach(([at, c]) => sky.addColorStop(at, `rgba(${c})`));
            p.fillStyle = sky; p.fillRect(-40, -40, W + 80, hz + 42);
            const sea = p.createLinearGradient(0, hz, 0, H);
            sea.addColorStop(0, `rgba(${SE[0]})`); sea.addColorStop(1, `rgba(${SE[1]})`);
            p.fillStyle = sea; p.fillRect(-40, hz + 1, W + 80, H - hz + 40);
            p.restore();
        }
        inkCv = document.createElement('canvas'); inkCv.width = W * dpr; inkCv.height = H * dpr;
        const c = inkCv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        S.seed(41);
        S.line(c, -10, hz, W + 10, hz, { w: 1, jit: 1, alpha: 0.7 });
        // tiny lighthouse on a rock
        S.poly(c, [[lx - 22, hz], [lx - 12, hz - 7], [lx + 4, hz - 9], [lx + 18, hz - 4], [lx + 26, hz]], { w: 1, passes: 1 });
        S.poly(c, [[lx - 5, hz - 8], [lx - 3, hz - 40], [lx + 3, hz - 40], [lx + 5, hz - 8]], { w: 1.1 });
        S.rect(c, lx - 4, hz - 48, 8, 8, { w: 1, passes: 1 });
        S.poly(c, [[lx - 6, hz - 48], [lx, hz - 55], [lx + 6, hz - 48]], { w: 1, passes: 1 });
        if (page === 'projects') {
            // a little dock running out from the left, with pilings, a rope coil, a crate and a lantern
            S.seed(90);
            const d0 = -20, d1 = W * (W < 700 ? 0.38 : 0.24), dy = hz - 6;
            S.line(c, d0, dy, d1, dy, { w: 1.3 }); S.line(c, d0, dy + 6, d1, dy + 6, { w: 1 });
            for (let x = d0 + 10; x < d1; x += 16) S.line(c, x, dy, x + 1, dy + 6, { w: 0.7, passes: 1, over: 0, breaks: false });
            for (const x of [d0 + 30, d0 + (d1 - d0) * 0.5, d1 - 8]) { S.line(c, x - 3, dy - 16, x - 3, H, { w: 1.2 }); S.line(c, x + 3, dy - 16, x + 3, H, { w: 1 }); S.circle(c, x, dy - 16, 3, { w: 0.9, passes: 1, ry: 1.5 }); S.squiggle(c, x - 10, hz + 14, 20, 4, { w: 0.8, alpha: 0.6, step: 5 }); }
            const cx = d0 + (d1 - d0) * 0.72; S.rect(c, cx - 14, dy - 22, 28, 22, { w: 1.1 }); S.line(c, cx - 14, dy - 22, cx + 14, dy, { w: 0.7, passes: 1 }); S.line(c, cx + 14, dy - 22, cx - 14, dy, { w: 0.7, passes: 1 });
            for (let r = 4; r < 12; r += 3) S.circle(c, cx - 38, dy - 4, r, { w: 0.8, passes: 1, ry: r * 0.45 });
            const lxp = d0 + (d1 - d0) * 0.35; S.rect(c, lxp - 5, dy - 18, 10, 14, { w: 1 }); S.path(c, [[lxp - 4, dy - 18], [lxp, dy - 25], [lxp + 4, dy - 18]], { w: 0.9 }); S.circle(c, lxp, dy - 28, 2.5, { w: 0.8, passes: 1 });
            DOCK_LANTERN = [lxp, dy - 11];
            // gulls
            for (const [fx, fy, z] of [[0.12, 0.3, 8], [0.17, 0.26, 6], [0.82, 0.22, 7]]) { const px = W * fx, py = H * fy; S.path(c, [[px - z, py - z * 0.2], [px - z * 0.4, py - z * 0.6], [px, py]], { w: 1.1 }); S.path(c, [[px, py], [px + z * 0.4, py - z * 0.6], [px + z, py - z * 0.3]], { w: 1.1 }); }
        }
        if (page === 'writing') {
            // a big moon and its reflection on the water
            MOON.x = W * 0.16; MOON.y = H * 0.2;
            S.seed(95);
            const mg = c.createRadialGradient(MOON.x, MOON.y, 20, MOON.x, MOON.y, 110); mg.addColorStop(0, 'rgba(250,240,205,0.55)'); mg.addColorStop(1, 'rgba(250,240,205,0)'); c.fillStyle = mg; c.beginPath(); c.arc(MOON.x, MOON.y, 110, 0, 7); c.fill();
            c.fillStyle = '#F7EFD2'; c.beginPath(); c.arc(MOON.x, MOON.y, 29, 0, 7); c.fill();
            S.circle(c, MOON.x, MOON.y, 30, { w: 1.2 });
            for (const [ox, oy, r] of [[-8, -6, 5], [9, 7, 4], [4, -12, 3]]) S.circle(c, MOON.x + ox, MOON.y + oy, r, { w: 0.7, passes: 1 });
        }
        // stars
        S.seed(43);
        stars = [];
        const col = document.querySelector('.content-page')?.getBoundingClientRect();
        for (let i = 0; i < (page === 'writing' ? 34 : page === 'projects' ? 6 : 16); i++) stars.push({ x: Math.abs(S.j(1)) * W, y: 30 + Math.abs(S.j(1)) * H * 0.6, r: 2 + Math.abs(S.j(1)) * 3, rot: Math.abs(S.j(3)), p: Math.abs(S.j(6)) });
        if (col) stars = stars.filter((st) => st.x < col.left - 30 || st.x > col.right + 30);
    }
    let stars = [], DOCK_LANTERN = null;
    addEventListener('resize', layout);
    layout();
    let boil = 0, last = 0;
    function frame(now) {
        const t = now / 1000;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(paperCv, 0, 0); ctx.drawImage(inkCv, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!reduce && now - last > 180) { boil++; last = now; }
        S.seed(50 + boil % 3);
        for (const s of stars) { const tw = reduce ? 1 : 0.5 + 0.5 * Math.sin(t * 1.2 + s.p); S.star(ctx, s.x, s.y, s.r, { rot: s.rot, alpha: 0.18 + 0.25 * tw, w: 1 }); }
        S.seed(60 + boil % 4);
        for (let row = 0; row < 4; row++) {
            const y = hz + 10 + row * ((H - hz) / 4), gap = 110 - row * 15, drift = reduce ? 0 : (t * (5 + row * 3)) % gap;
            for (let x = -gap + drift + (row % 2) * gap / 2; x < W; x += gap) S.line(ctx, x, y, x + 16 + row * 8, y, { w: 0.9, passes: 1, alpha: 0.3 + row * 0.08, jit: 0.6 });
        }
        if (page === 'writing') {
            S.seed(70 + boil % 3);
            for (let k = 0; k < 6; k++) { const y = hz + 12 + k * 10, ww = 26 - k * 3 + Math.sin(t + k) * 3; S.line(ctx, MOON.x - ww, y, MOON.x + ww, y, { w: 1, passes: 1, alpha: 0.7, color: '#F6E7B0', breaks: false }); }
        }
        if (page === 'projects' && DOCK_LANTERN) {
            const f = 1 + (reduce ? 0 : Math.sin(t * 6) * 0.06);
            S.wash(ctx, (w, k) => { w.setTransform(dpr, 0, 0, dpr, 0, 0); w.arc(DOCK_LANTERN[0], DOCK_LANTERN[1], (40 + k * 4) * f, 0, 7); }, { alpha: 0.5, radial: [DOCK_LANTERN[0], DOCK_LANTERN[1], 40 * f] });
        }
        const turn = reduce ? 0.6 : Math.pow(Math.max(0, Math.cos(t * 0.7)), 4);
        S.wash(ctx, (w, k) => { w.setTransform(dpr, 0, 0, dpr, 0, 0); w.arc(lx, hz - 44, 7 + turn * 10 + k, 0, 7); }, { alpha: 0.5 + turn * 0.3 });
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
