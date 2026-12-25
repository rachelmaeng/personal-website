// Inner pages: the same Austin-time sky as the homepage, dimmed so text stays easy to read,
// with a calm strip of sea and a tiny distant lighthouse on the horizon.
// Needs sky-extras.js first (getSkyPalette, mixHex, drawShootingStars).
(function () {
    const canvas = document.getElementById('constellation-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const NIGHT = ['#0C1320', '#101828', '#141E30'];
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
        [0, 0.55, 1].forEach((stop, i) => g.addColorStop(stop, mixHex(rgbToHex(pal.sky[i]), NIGHT[i], DIM)));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, hy);

        // Stars: small and quiet, fewer in daylight
        const vis = Math.max(0.3, pal.stars);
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
