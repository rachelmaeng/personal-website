// Pictures drawn in characters: every <span class="code-pic"><img></span> is redrawn from its own colors,
// twinkles like the homepage, and clears to the real photo from wherever your cursor touches it (see .code-pic in code-pages.css).
// data-sketch is for screenshots: characters pick out the words and edges, and flat areas stay quiet.
// data-cell sets the character size; data-frame adds a frame of characters. Call codePictures(root) after adding pictures.
function codePictures(root = document) {
    const { clamp, hash, RAMP, reduce } = CodeKit;
    root.querySelectorAll('.code-pic:not([data-ready])').forEach((box) => {
        box.dataset.ready = '1';
        const img = box.querySelector('img'), cv = document.createElement('canvas'), ctx = cv.getContext('2d'), P = CodeKit.pen(ctx);
        const size = +box.dataset.cell || 5.4, dpr = Math.min(devicePixelRatio || 1, 2);
        let cells = [], cw = 0, ch = 0, seen = false;
        cv.setAttribute('aria-hidden', 'true'); box.append(cv);
        const framed = box.hasAttribute('data-frame'), fr = framed ? document.createElement('canvas') : null;
        if (fr) { fr.className = 'code-frame'; fr.setAttribute('aria-hidden', 'true'); box.append(fr); }

        function one(c, o) {
            ctx.clearRect(c.x - cw / 2, c.y - ch / 2, cw, ch);
            P.put(RAMP[clamp(Math.round(c.l * 10) + o, 1, 10)], c.x, c.y, c.r, c.g, c.b, box.dataset.sketch != null ? 0.12 + c.l * 0.88 : 0.62 + c.l * 0.38);
        }
        function draw() {
            const w = img.clientWidth, h = img.clientHeight; if (!w || !h || !img.naturalWidth) return;
            const nx = Math.round(w / (size * 0.82)), ny = Math.round(h / size); cw = w / nx; ch = h / ny;
            const s = document.createElement('canvas'); s.width = nx; s.height = ny;
            const sc = s.getContext('2d', { willReadFrequently: true }), k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
            sc.imageSmoothingQuality = 'high';
            sc.drawImage(img, (img.naturalWidth - w / k) / 2, box.dataset.top != null ? 0 : (img.naturalHeight - h / k) / 2, w / k, h / k, 0, 0, nx, ny);
            let d; try { d = sc.getImageData(0, 0, nx, ny).data; } catch { box.classList.add('plain'); return; } // the host doesn't share its pixels: show the photo
            cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); P.reset(); P.font(size * 1.28);
            cells = [];
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
                const q = (j * nx + i) * 4, r = d[q], g = d[q + 1], b = d[q + 2], l = (r * 0.3 + g * 0.59 + b * 0.11) / 255, up = 1.15 + (1 - l) * 0.9;
                cells.push({ x: (i + 0.5) * cw, y: (j + 0.5) * ch, l: 0.12 + l * 0.88, r: Math.min(255, r * up + 18), g: Math.min(255, g * up + 20), b: Math.min(255, b * up + 28) });
            }
            if (box.dataset.sketch != null) {
                const raw = cells.map((c) => c.l), at = (i, j) => raw[clamp(j, 0, ny - 1) * nx + clamp(i, 0, nx - 1)];
                cells.forEach((c, q) => {
                    const i = q % nx, j = q / nx | 0; let m = 0;
                    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) m += at(i + a, j + b) / 25;
                    const top = Math.max(c.r, c.g, c.b), sat = top ? (top - Math.min(c.r, c.g, c.b)) / top : 0;
                    c.l = clamp(Math.abs(raw[q] - m) * 4.5 + sat * 0.5, 0, 1);
                    if (sat < 0.25) { c.r = 222; c.g = 231; c.b = 255; } else { const k = 245 / top; c.r *= k; c.g *= k; c.b *= k; }
                });
            }
            for (const c of cells) one(c, hash(c.x, c.y) > 0.8 ? -1 : 0);
            if (fr) {
                const m = 15, fc = fr.getContext('2d'), F = CodeKit.pen(fc);
                fr.width = (w + m * 2) * dpr; fr.height = (h + m * 2) * dpr; fc.setTransform(dpr, 0, 0, dpr, 0, 0); F.reset(); F.font(9);
                F.box(6, 6, w + m * 2 - 12, h + m * 2 - 12, 6.2, [185, 203, 240], 0.75);
            }
        }
        if (img.complete && img.naturalWidth) draw(); else img.addEventListener('load', draw);
        img.addEventListener('error', () => { if (img.crossOrigin) { img.removeAttribute('crossorigin'); img.src = img.src; } }, { once: true }); // no pixel access: still show the photo
        new ResizeObserver(draw).observe(img);
        new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(box);
        if (!reduce) setInterval(() => { if (seen && !document.hidden) for (let i = 0; i < cells.length * 0.008; i++) one(cells[Math.random() * cells.length | 0], (Math.random() * 3 | 0) - 1); }, 90);
        const follow = (e) => { const r = img.getBoundingClientRect(); box.style.setProperty('--x', (e.clientX - r.left) + 'px'); box.style.setProperty('--y', (e.clientY - r.top) + 'px'); };
        box.addEventListener('pointerenter', follow); box.addEventListener('pointermove', follow);
    });
}
codePictures();
