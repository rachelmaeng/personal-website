// Dot-matrix homepage: effects.js still paints the lighthouse scene (sky, beam, sea, island, boat),
// but onto a hidden canvas. Each frame we sample it into a coarse grid and show every cell as one
// glowing dot, so the whole scene reads like a screen made of light. On load it builds in from the lantern.
(function () {
    const src = document.getElementById('constellation-canvas');
    const out = document.getElementById('dots-canvas');
    if (!src || !out) return;
    const octx = out.getContext('2d');
    const small = document.createElement('canvas'), sctx = small.getContext('2d', { willReadFrequently: false });
    const glowCv = document.createElement('canvas'), gctx = glowCv.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dpr = 1, W = 0, H = 0, CELL = 9, cols = 0, rows = 0, mask = null, noise = null, sparks = [];
    const born = performance.now();

    function layout() {
        dpr = Math.min(devicePixelRatio || 1, 2);
        W = innerWidth; H = innerHeight;
        CELL = W < 768 ? 7 : 9;
        cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
        out.width = W * dpr; out.height = H * dpr;
        out.style.width = W + 'px'; out.style.height = H + 'px';
        small.width = cols; small.height = rows;
        glowCv.width = Math.ceil(cols / 2); glowCv.height = Math.ceil(rows / 2);
        // a fixed speckle so neighbouring dots differ a little, like a hand-placed mosaic
        noise = document.createElement('canvas'); noise.width = cols; noise.height = rows;
        const nc = noise.getContext('2d'), img = nc.createImageData(cols, rows);
        for (let i = 0; i < cols * rows; i++) { const v = 200 + Math.random() * 55; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
        nc.putImageData(img, 0, 0);
        sparks = Array.from({ length: Math.round(cols * rows / 90) }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6, s: 1 + Math.random() * 2 }));
        // one tile of the dot mask: a soft round dot in a cell
        const t = document.createElement('canvas'); t.width = t.height = CELL * dpr;
        const tc = t.getContext('2d'), c = CELL * dpr / 2;
        const g = tc.createRadialGradient(c, c, 0, c, c, c * 0.82);
        g.addColorStop(0, '#000'); g.addColorStop(0.7, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
        tc.fillStyle = g; tc.beginPath(); tc.arc(c, c, c * 0.82, 0, 7); tc.fill();
        mask = octx.createPattern(t, 'repeat');
    }
    addEventListener('resize', layout);
    layout();

    function frame(now) {
        // 1. shrink the painted scene so each cell becomes one pixel of color
        sctx.imageSmoothingEnabled = true;
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(src, 0, 0, cols, rows);
        sctx.globalCompositeOperation = 'multiply';
        sctx.drawImage(noise, 0, 0);
        // sparkles: single dots on the water flicker bright, like light on a lake
        sctx.globalCompositeOperation = 'lighter';
        const t = now / 1000, hzRow = rows * (typeof HORIZON === 'function' ? HORIZON() : 0.72);
        if (!reduce) for (const s of sparks) {
            const y = hzRow + 1 + s.y * (rows - hzRow), a = Math.pow(Math.max(0, Math.sin(t * s.s + s.p)), 10);
            if (a < 0.05) continue;
            sctx.fillStyle = `rgba(150, 175, 220, ${a * (0.35 + 0.4 * (1 - s.y))})`;
            sctx.fillRect(Math.floor(s.x * cols), Math.floor(y), 1, 1);
        }
        sctx.globalCompositeOperation = 'source-over';

        octx.setTransform(1, 0, 0, 1, 0, 0);
        octx.globalCompositeOperation = 'source-over';
        octx.fillStyle = '#07080C';
        octx.fillRect(0, 0, out.width, out.height);

        // 2. a soft glow underneath, so bright dots bleed light like the lake clip
        gctx.imageSmoothingEnabled = true;
        gctx.clearRect(0, 0, glowCv.width, glowCv.height);
        gctx.drawImage(small, 0, 0, glowCv.width, glowCv.height);
        octx.save();
        octx.globalAlpha = 0.4;
        octx.filter = `blur(${CELL * dpr * 1.2}px) brightness(1.1)`;
        octx.imageSmoothingEnabled = true;
        octx.drawImage(glowCv, 0, 0, out.width, out.height);
        octx.restore();

        // 3. the dots: blow the grid back up with hard edges, then keep only a round dot per cell
        const dotLayer = frame.layer || (frame.layer = document.createElement('canvas'));
        if (dotLayer.width !== out.width || dotLayer.height !== out.height) { dotLayer.width = out.width; dotLayer.height = out.height; }
        const dctx = dotLayer.getContext('2d');
        dctx.globalCompositeOperation = 'source-over';
        dctx.imageSmoothingEnabled = false;
        dctx.clearRect(0, 0, dotLayer.width, dotLayer.height);
        dctx.filter = 'brightness(1.35) saturate(1.15)';
        dctx.drawImage(small, 0, 0, cols * CELL * dpr, rows * CELL * dpr);
        dctx.filter = 'none';
        dctx.globalCompositeOperation = 'destination-in';
        dctx.fillStyle = mask;
        dctx.fillRect(0, 0, dotLayer.width, dotLayer.height);

        // 4. on load, the scene builds in dot by dot from the lighthouse lantern
        const age = Math.max(0, (now - born) / 1000);
        if (!reduce && age < 2.6) {
            const lx = (typeof lhX === 'function' ? lhX() : W * 0.42) * dpr, ly = (typeof lhTopY === 'function' ? lhTopY() : H * 0.2) * dpr;
            const r = Math.pow(age / 2.6, 1.6) * Math.hypot(out.width, out.height);
            dctx.globalCompositeOperation = 'destination-in';
            const rg = dctx.createRadialGradient(lx, ly, Math.max(0, r - 120 * dpr), lx, ly, r + 1);
            rg.addColorStop(0, '#000'); rg.addColorStop(1, 'rgba(0,0,0,0)');
            dctx.fillStyle = rg;
            dctx.fillRect(0, 0, dotLayer.width, dotLayer.height);
        }
        octx.drawImage(dotLayer, 0, 0);
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
