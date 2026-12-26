// Inner pages: the same Austin-time sky as the homepage, dimmed so text stays easy to read,
// with a calm strip of sea and a tiny distant lighthouse on the horizon.
// Needs sky-extras.js first (getSkyPalette, mixHex, drawShootingStars).
(function () {
    const canvas = document.getElementById('constellation-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const NIGHT = ['#0A0B0F', '#0F1B4A', '#1E3F9E'];
    const DIM = 0.45; // how far the sky leans back toward night behind text
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0, h = 0;
    function resize() {
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * DPR;
        canvas.height = h * DPR;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    // each page gets its own scene: about keeps the open sea, projects is a harbor at dusk, writing is a moonlit night
    const PAGE = /building/.test(location.pathname) ? 'projects' : /writing/.test(location.pathname) ? 'writing' : 'about';
    const TINT = { about: null, projects: ['#1C1F3A', '#4A3352', '#9A5E52'], writing: ['#070B16', '#0B1222', '#121B30'] }[PAGE];
    const horizon = () => h * (w < 700 ? 0.9 : 0.86);

    const stars = Array.from({ length: 170 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.95,
        size: 0.25 + Math.pow(Math.random(), 3) * 1.4,
        twinkle: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.02,
        brightness: 0.45 + Math.random() * 0.55,
    }));

    function rgbToHex(rgb) {
        const m = rgb.match(/\d+/g);
        return m ? '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('') : rgb;
    }

    function draw() {
        const t = performance.now() * 0.001;
        const pal = getSkyPalette();
        const hy = horizon();

        // Sky
        const g = ctx.createLinearGradient(0, 0, 0, hy);
        [0, 0.55, 1].forEach((stop, i) => { let col = mixHex(rgbToHex(pal.sky[i]), NIGHT[i], DIM); if (TINT) col = mixHex(rgbToHex(col), TINT[i], PAGE === 'writing' ? 0.7 : 0.6); g.addColorStop(stop, col); });
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, hy);

        if (PAGE !== 'projects') drawHorizonGlow(ctx, w, hy, PAGE === 'writing' ? 0.6 : 0.9);
        // Stars: small and quiet, fewer in daylight
        const vis = PAGE === 'writing' ? 1.25 : PAGE === 'projects' ? Math.max(0.2, pal.stars * 0.6) : Math.max(0.3, pal.stars);
        for (const s of stars) {
            if (!reduceMotion) s.twinkle += s.speed;
            const tw = Math.sin(s.twinkle) * 0.5 + 0.5;
            const a = s.brightness * (0.15 + 0.85 * tw * tw) * vis;
            ctx.beginPath();
            ctx.arc(s.x * w, s.y * hy, s.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(230, 235, 250, ${a})`;
            ctx.fill();
        }
        if (!reduceMotion) drawShootingStars(ctx, w, hy * 0.7, pal.stars);

        // Sea
        const sea = mixHex(rgbToHex(pal.ocean), '#0E1520', 0.35);
        ctx.fillStyle = sea;
        ctx.fillRect(0, hy, w, h - hy);
        // a faint line of light where sky meets sea
        const hl = ctx.createLinearGradient(0, 0, w, 0);
        hl.addColorStop(0, 'rgba(200, 215, 240, 0)');
        hl.addColorStop(0.5, 'rgba(200, 215, 240, 0.12)');
        hl.addColorStop(1, 'rgba(200, 215, 240, 0)');
        ctx.fillStyle = hl;
        ctx.fillRect(0, hy - 0.5, w, 1);
        for (let row = 0; row < 4; row++) {
            const y = hy + 8 + row * ((h - hy) / 4);
            ctx.beginPath();
            for (let x = 0; x <= w; x += 4) {
                const wave = Math.sin(x * 0.01 + t * 0.6 + row * 2) * (1.5 + row * 0.6);
                x === 0 ? ctx.moveTo(x, y + wave) : ctx.lineTo(x, y + wave);
            }
            ctx.strokeStyle = `rgba(70, 95, 125, ${0.22 - row * 0.04})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        if (PAGE === 'writing') {
            // a full moon, its halo, and its path shimmering across the water
            const mx = w * (w < 700 ? 0.22 : 0.14), my = h * 0.2, mr = w < 700 ? 18 : 26;
            const halo = ctx.createRadialGradient(mx, my, mr, mx, my, mr * 6);
            halo.addColorStop(0, 'rgba(230, 225, 200, 0.18)'); halo.addColorStop(1, 'rgba(230, 225, 200, 0)');
            ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 6, 0, 7); ctx.fill();
            ctx.fillStyle = '#E8E2CC'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
            ctx.fillStyle = 'rgba(180, 175, 160, 0.35)';
            for (const [dx, dy, r] of [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.16], [0.05, 0.4, 0.12]]) { ctx.beginPath(); ctx.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); ctx.fill(); }
            for (let k = 0; k < 9; k++) {
                const y = hy + 4 + k * ((h - hy) / 9), ww = (10 + k * 5) * (0.7 + 0.3 * Math.sin(t * 1.4 + k * 1.7));
                ctx.fillStyle = `rgba(232, 226, 204, ${0.35 - k * 0.03})`;
                ctx.fillRect(mx - ww / 2 + Math.sin(t + k) * 3, y, ww, 1.2);
            }
        }
        if (PAGE === 'projects') {
            // a dock running out from the left: pilings, planks, a lantern on a post, two boats tied up
            const dx1 = w * (w < 700 ? 0.42 : 0.26), dy = hy - 6;
            ctx.fillStyle = '#0A0E15';
            ctx.fillRect(-2, dy, dx1, 5);
            for (const x of [12, dx1 * 0.35, dx1 * 0.7, dx1 - 6]) { ctx.fillRect(x - 3, dy - 14, 6, h - dy + 14); ctx.fillRect(x - 4, dy - 16, 8, 3); }
            const lx2 = dx1 * 0.52;
            ctx.fillRect(lx2 - 1.5, dy - 46, 3, 46); ctx.fillRect(lx2 - 5, dy - 58, 10, 12); ctx.beginPath(); ctx.moveTo(lx2 - 6, dy - 58); ctx.lineTo(lx2, dy - 64); ctx.lineTo(lx2 + 6, dy - 58); ctx.fill();
            const fl = 0.85 + Math.sin(t * 7) * 0.06 + Math.sin(t * 17) * 0.05;
            const lg = ctx.createRadialGradient(lx2, dy - 52, 0, lx2, dy - 52, 70 * fl);
            lg.addColorStop(0, 'rgba(232, 200, 112, 0.55)'); lg.addColorStop(0.2, 'rgba(232, 200, 112, 0.18)'); lg.addColorStop(1, 'rgba(232, 200, 112, 0)');
            ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx2, dy - 52, 70 * fl, 0, 7); ctx.fill();
            ctx.fillStyle = 'rgba(255, 236, 180, 0.95)'; ctx.fillRect(lx2 - 2.5, dy - 55, 5, 6);
            const rg = ctx.createLinearGradient(0, hy, 0, hy + 60);
            rg.addColorStop(0, `rgba(232, 200, 112, ${0.22 * fl})`); rg.addColorStop(1, 'rgba(232, 200, 112, 0)');
            ctx.fillStyle = rg; ctx.fillRect(lx2 - 5, hy + 2, 10, 60);
            // moored boats bobbing beside the dock
            ctx.fillStyle = '#0A0E15';
            [[dx1 + 40, 1], [dx1 + 110, 0.7]].forEach(([bx, s], i) => {
                const bob = reduceMotion ? 0 : Math.sin(t * 1.1 + i * 1.7) * 1.6, tilt = reduceMotion ? 0 : Math.sin(t * 1.1 + i) * 0.03, by = hy + 4 + bob;
                ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt);
                ctx.beginPath(); ctx.moveTo(-24 * s, -6 * s); ctx.lineTo(24 * s, -6 * s); ctx.lineTo(17 * s, 2); ctx.lineTo(-17 * s, 2); ctx.closePath(); ctx.fill();
                ctx.fillRect(-1, -48 * s, 2, 42 * s);
                ctx.beginPath(); ctx.moveTo(2, -46 * s); ctx.lineTo(2, -9 * s); ctx.lineTo(19 * s, -9 * s); ctx.closePath(); ctx.fill();
                ctx.restore();
            });
        }

        // A tiny lighthouse far off, its light turning slowly
        const lx = w * (w < 700 ? 0.84 : 0.88);
        const lh = w < 700 ? 22 : 30;
        ctx.fillStyle = '#0B1018';
        ctx.beginPath(); // its rock
        ctx.ellipse(lx, hy + 1, lh * 0.9, 3.5, 0, Math.PI, 0);
        ctx.fill();
        ctx.beginPath(); // the tower, slightly tapered
        ctx.moveTo(lx - 2.6, hy);
        ctx.lineTo(lx - 1.6, hy - lh);
        ctx.lineTo(lx + 1.6, hy - lh);
        ctx.lineTo(lx + 2.6, hy);
        ctx.fill();
        ctx.beginPath(); // cap
        ctx.moveTo(lx - 2.4, hy - lh - 1);
        ctx.lineTo(lx, hy - lh - 4.5);
        ctx.lineTo(lx + 2.4, hy - lh - 1);
        ctx.fill();

        const turn = reduceMotion ? 1 : Math.pow(Math.max(0, Math.cos(t * 0.7)), 6);
        const ly = hy - lh - 1;
        const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 10 + turn * 18);
        glow.addColorStop(0, `rgba(232, 200, 112, ${0.35 + turn * 0.45})`);
        glow.addColorStop(1, 'rgba(232, 200, 112, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly, 10 + turn * 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(lx, ly, 1.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 238, 190, 0.95)';
        ctx.fill();
        // its reflection on the water
        const rg = ctx.createLinearGradient(0, hy, 0, hy + 40);
        rg.addColorStop(0, `rgba(232, 200, 112, ${0.08 + turn * 0.12})`);
        rg.addColorStop(1, 'rgba(232, 200, 112, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(lx - 3, hy + 2, 6, 40);

        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
})();
