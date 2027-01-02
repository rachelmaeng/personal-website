// Words made of the same stuff as the scene, on About, Projects and Writing:
// - <canvas class="code-title"> draws the page's heading in shaded characters
// - .lit text turns gold where the lighthouse beam crosses it (code-pages.js says where the beam is, in CodeKit.light)
// - <canvas class="wave"> is a strip of the sea between entries; it swells when you point at the entry above it
// - .ripple text lets a small wave run through its letters when you point at it
// Needs code-kit.js and code-pages.js.
(function () {
    const { clamp, mix, noise, glyph, reduce, inBeam } = CodeKit, dpr = Math.min(devicePixelRatio || 1, 2);
    const fit = (cv) => {
        const w = cv.clientWidth, h = cv.clientHeight, ctx = cv.getContext('2d');
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        const P = CodeKit.pen(ctx); return { cv, ctx, P, w, h };
    };
    const begin = (s) => { s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); s.ctx.clearRect(0, 0, s.w, s.h); s.P.reset(); };

    // ---------- the heading ----------
    const title = document.querySelector('.code-title'); let T = null;
    function buildTitle() {
        const room = title.parentElement.clientWidth, m = document.createElement('canvas').getContext('2d'), face = (px) => `600 ${px}px Inter, sans-serif`;
        m.font = face(100); if ('letterSpacing' in m) m.letterSpacing = '-4px';
        const px = Math.min(128, room / (m.measureText('Projects').width / 100) * 0.99); // every page's heading is the same size
        title.style.height = Math.ceil(px * 1.22) + 'px'; T = fit(title);
        const cw = px > 100 ? 5 : 3.9, ch = cw * 1.3, nx = Math.ceil(T.w / cw), ny = Math.ceil(T.h / ch), k = 4, c = document.createElement('canvas');
        c.width = nx * k; c.height = ny * k; const x = c.getContext('2d', { willReadFrequently: true });
        x.scale(k / cw, k / ch); x.font = face(px); if ('letterSpacing' in x) x.letterSpacing = (-px * 0.04) + 'px'; x.fillText(title.dataset.text, -px * 0.04, px * 0.93);
        const d = x.getImageData(0, 0, c.width, c.height).data; T.cells = []; T.size = cw * 1.62; T.px = px;
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            let a = 0; for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) a += d[((j * k + v) * c.width + i * k + u) * 4 + 3];
            a /= 255 * k * k; if (a > 0.14) T.cells.push({ x: (i + 0.5) * cw, y: (j + 0.5) * ch, i, j, a });
        }
    }
    function drawTitle(t, L) {
        const r = title.getBoundingClientRect(); if (r.bottom < 0) return;
        begin(T); T.P.font(T.size);
        for (const c of T.cells) {
            const b = L ? inBeam(L.x, L.y, r.left + c.x, r.top + c.y, L.ang, 0.17) : 0;
            const swell = Math.sin(c.x * 0.018 - t * 0.9 + c.y * 0.012) * 0.5 + noise(c.x * 0.02 + t * 0.15, c.y * 0.03) - 0.5;
            const lv = clamp((0.72 - (c.y / T.px) * 0.22 + swell * 0.26 + b * 0.35) * (0.45 + c.a * 0.55), 0.12, 1);
            T.P.put(glyph(lv, c.i, c.j, t), c.x, c.y, mix(188, 255, b), mix(206, 222, b), mix(246, 150, b), 0.42 + lv * 0.58);
        }
    }

    // ---------- the sea between entries ----------
    let waves = [];
    function buildWaves() {
        waves = [...document.querySelectorAll('.wave')].filter((c) => c.clientWidth).map((cv, n) => {
            const s = fit(cv); s.n = n; s.up = 0; s.item = cv.closest('.entry'); return s;
        });
    }
    function drawWaves(t, L) {
        for (const s of waves) {
            const r = s.cv.getBoundingClientRect(); if (r.bottom < -10 || r.top > innerHeight + 10) continue;
            s.up += ((s.item && s.item.matches(':hover, :focus-within') ? 1 : 0) - s.up) * 0.14; begin(s);
            for (let row = 0; row < 2; row++) {
                const fs = 9.5 + row * 2.5, cw = fs * 0.74, z = s.n * 2.3 + row * 1.7; s.P.font(fs);
                for (let x = cw / 2; x < s.w; x += cw) {
                    const wx = x / cw * 0.8, h = Math.sin(wx * 0.3 + t * (0.9 + s.up) + z) * 0.5 + Math.sin(wx * 0.13 - t * 0.6 + z * 1.9) * 0.4 + (noise(wx * 0.25 + t * 0.25, z) - 0.5) * 0.7;
                    const b = Math.max(s.up, L ? inBeam(L.x, L.y, r.left + x, r.top + 8, L.ang, 0.15) : 0), lv = clamp(0.36 + h * 0.5 + s.up * 0.22 + b * 0.12, 0, 1);
                    if (lv < 0.14) continue;
                    s.P.put(lv > 0.72 ? '~' : lv > 0.5 ? '=' : lv > 0.3 ? '-' : '.', x, 7 + row * 9 - h * (2 + s.up * 2), mix(135, 255, b), mix(165, 222, b), mix(225, 145, b), (0.22 + lv * 0.62) * (row ? 1 : 0.65));
                }
            }
        }
    }

    // ---------- words in the beam ----------
    const lit = [...document.querySelectorAll('.lit')]; let seen = '';
    function lightWords(L) {
        const key = `${(L.ang * 300) | 0}|${L.x | 0}|${L.y | 0}|${scrollY | 0}|${innerWidth}`; if (key === seen) return; seen = key;
        const boxes = lit.map((e) => e.getBoundingClientRect());
        lit.forEach((e, i) => { const r = boxes[i]; if (!r.width || r.bottom < 0 || r.top > innerHeight) return; e.style.setProperty('--lx', (L.x - r.left).toFixed(1) + 'px'); e.style.setProperty('--ly', (L.y - r.top).toFixed(1) + 'px'); e.style.setProperty('--la', L.ang.toFixed(4) + 'rad'); });
    }

    // ---------- a wave through the letters (each letter is as wide as any other, so nothing moves) ----------
    const SWAP = '~=+*#*+=~';
    function ripple(el) {
        if (reduce || el._on) return; el._on = true;
        const nodes = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => ({ n, s: n.data })), long = Math.max(...nodes.map((o) => o.s.length)), born = performance.now(), speed = Math.max(60, long / 0.45);
        (function f(now) {
            const at = (now - born) / 1000 * speed;
            for (const o of nodes) o.n.data = [...o.s].map((c, i) => { const d = Math.floor(at - i); return c === ' ' || d < 0 || d > 8 ? c : SWAP[d]; }).join('');
            if (at < long + 10) requestAnimationFrame(f); else { for (const o of nodes) o.n.data = o.s; el._on = false; }
        })(born);
    }
    document.querySelectorAll('.ripple').forEach((el) => { (el.closest('a, button') || el).addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ripple(el); }); });

    // phones have no cursor: a project's picture clears by itself as it reaches the middle of the screen
    const pics = matchMedia('(hover: none)').matches ? [...document.querySelectorAll('.project .code-pic')] : [];
    const clearPics = () => pics.forEach((p) => { const r = p.getBoundingClientRect(); p.classList.toggle('clear', Math.abs(r.top + r.height / 2 - innerHeight * 0.45) < innerHeight * 0.2); });

    const build = () => { buildTitle(); buildWaves(); seen = ''; };
    build(); document.fonts.load('600 100px Inter').then(build); document.fonts.ready.then(build);
    let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; build(); } });
    document.addEventListener('tabshown', () => { buildWaves(); seen = ''; });
    CodeKit.loop((t) => { const L = CodeKit.light; drawTitle(t, L); drawWaves(t, L); if (L) lightWords(L); clearPics(); });
})();
