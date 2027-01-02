// The objects in Consuming's close-ups, drawn in characters: cassettes with turning reels, the monitor, the open book.
const CodeArt = (() => {
    const { clamp, mix, hash, glyph, reduce } = CodeKit, dpr = Math.min(devicePixelRatio || 1, 2);
    function prep(cv) {
        const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return null;
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv._pen = null; }
        const ctx = cv.getContext('2d'), P = cv._pen || (cv._pen = CodeKit.pen(ctx));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); P.reset(); return { P, w, h };
    }

    // a cassette: shell, a label colored from the album cover (art = {w, h, d} of sampled pixels), two reels
    function cassette(cv, { art, tint, t, size = 8, turning }) {
        const s = prep(cv); if (!s) return; const { P, w, h } = s, cw = size * 0.72, ch = size * 0.94;
        const label = { x0: w * 0.09, x1: w * 0.91, y0: h * 0.1, y1: h * 0.55 }, win = { x0: w * 0.24, x1: w * 0.76, y0: h * 0.6, y1: h * 0.86 };
        const r = (win.y1 - win.y0) * 0.5, cy = (win.y0 + win.y1) / 2, reels = [win.x0 + r * 1.15, win.x1 - r * 1.15];
        P.font(size);
        P.cells(2, 2, w - 4, h - 4, cw, ch, (x, y, i, j, nx, ny) => {
            const edge = i === 0 || j === 0 || i === nx - 1 || j === ny - 1;
            if (edge) { const corner = (i === 0 || i === nx - 1) && (j === 0 || j === ny - 1); P.put(corner ? '+' : j === 0 || j === ny - 1 ? '=' : '|', x, y, 190, 206, 242, 0.9); return; }
            if (x > label.x0 && x < label.x1 && y > label.y0 && y < label.y1) {
                const u = (x - label.x0) / (label.x1 - label.x0), v = (y - label.y0) / (label.y1 - label.y0);
                let c = tint, l = 0.62; if (art) { const q = (Math.min(art.h - 1, v * art.h | 0) * art.w + Math.min(art.w - 1, u * art.w | 0)) * 4; c = [art.d[q], art.d[q + 1], art.d[q + 2]]; l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; }
                P.put(glyph(0.16 + l * 0.84, i, j, t), x, y, Math.min(255, c[0] * 1.25 + 24), Math.min(255, c[1] * 1.25 + 26), Math.min(255, c[2] * 1.25 + 32), 0.6 + l * 0.4); return;
            }
            if (x > win.x0 - cw && x < win.x1 + cw && y > win.y0 - ch * 0.5 && y < win.y1 + ch * 0.5) return;
            P.put(glyph(clamp(0.42 - (j / ny) * 0.2 + (i / nx) * 0.08, 0.15, 1), i, j, t), x, y, 140, 160, 205, 0.5);
        });
        reels.forEach((x, k) => {
            const a0 = turning && !reduce ? -t * 1.3 : k, tape = k ? 0.72 : 1.0; // wound tape: more on the left
            for (let rr = r * 0.62; rr <= r * tape * 1.02; rr += size * 0.62) { const n = Math.round(rr * 6.28 / cw); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + a0 * 0.4; P.put('-', x + Math.cos(a) * rr, cy + Math.sin(a) * rr, 190, 140, 105, 0.6); } }
            const n = Math.max(6, Math.round(r * 0.48 * 6.28 / cw)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + a0; P.put(i % 2 ? '·' : '#', x + Math.cos(a) * r * 0.48, cy + Math.sin(a) * r * 0.48, 232, 238, 252, 0.95); }
            for (let i = 0; i < 3; i++) { const a = i * 2.094 + a0; P.put('+', x + Math.cos(a) * r * 0.24, cy + Math.sin(a) * r * 0.24, 232, 238, 252, 0.95); }
        });
    }

    function monitor(cv, t) {
        const s = prep(cv); if (!s) return; const { P, w, h } = s, small = w < 500, band = small ? 18 : 28, foot = 78, bh = h - foot, cw = 6.4, ch = 8.4;
        P.font(9);
        P.cells(0, 0, w, bh, cw, ch, (x, y, i, j, nx, ny) => {
            const low = y > bh - band * 1.5; if (x > band && x < w - band && y > band && !low) return;
            if ((i < 2 || i >= nx - 2) && (j === 0 || j === ny - 1)) return;
            P.put(glyph(clamp(0.72 - (i / nx) * 0.3 - (j / ny) * 0.2, 0.18, 1), i, j, t), x, y, 172, 188, 226, 0.62);
        });
        const x0 = band + 5, y0 = band + 5, iw = w - band * 2 - 10, ih = bh - band * 2.5 - 10;
        P.box(x0, y0, iw, ih, 6.4, [150, 225, 195], 0.55);
        P.font(13); P.put('●', w - band * 1.6, bh - band * 0.75, 140, 240, 180, 0.65 + 0.3 * Math.sin(t * 2));
        P.font(9); for (let r = 0; r < 2; r++) for (let x = w * 0.4; x < w * 0.6; x += cw) P.put('#', x, bh + 7 + r * 8, 140, 156, 196, 0.6);
        P.font(11); for (let r = 0; r < 4; r++) for (let x = w * 0.14 - r * 7; x < w * 0.86 + r * 7; x += 12) P.put(hash(x | 0, r + (reduce ? 0 : Math.floor(t * 2.5))) > 0.988 ? '▫' : '▪', x, bh + 32 + r * 11, 190, 203, 236, 0.5 + r * 0.1);
    }

    function book(cv, t) {
        const s = prep(cv); if (!s) return; const { P, w, h } = s, one = w < 500, mid = one ? null : w / 2, C = [236, 226, 200], bow = (x) => { if (one) return 0; const u = Math.abs(x - mid) / mid; return Math.sin(Math.pow(1 - u, 1.6) * Math.PI) * 13; };
        P.font(10);
        for (let x = 12; x <= w - 12; x += 6.6) {
            P.put('-', x, 18 - bow(x), ...C, 0.75);
            for (let k = 0; k < 4; k++) P.put(k === 3 ? '=' : '-', x, h - 34 + k * 6 - bow(x), ...C, 0.75 - k * 0.1);
            P.put(glyph(0.72, x, 1, t), x, h - 8 - bow(x) * 0.5, 216, 104, 98, 0.9);
        }
        for (let y = 24; y < h - 12; y += 9) { P.put('|', 10, y, ...C, 0.7); P.put('|', w - 10, y, ...C, 0.7); P.put(glyph(0.7, y, 2, t), 3, y + 2, 216, 104, 98, 0.9); P.put(glyph(0.7, y, 3, t), w - 3, y + 2, 216, 104, 98, 0.9); }
        if (!one) for (let y = 26; y < h - 34; y += 9) { P.put('|', mid, y, ...C, 0.7); for (let k = 1; k < 5; k++) for (const d of [-1, 1]) P.put(glyph(0.42 - k * 0.07, k * d, y, t), mid + d * k * 6.4, y, 180, 176, 190, 0.5 - k * 0.09); }
    }

    // sample an album cover down to the label's shape
    function sample(url, done) {
        const im = new Image(); im.crossOrigin = 'anonymous';
        im.onload = () => { const c = document.createElement('canvas'), w = c.width = 48, h = c.height = 17, x = c.getContext('2d'), ih = im.naturalWidth * h / w * 1.05; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, (im.naturalHeight - ih) * 0.5, im.naturalWidth, ih, 0, 0, w, h); try { done({ w, h, d: x.getImageData(0, 0, w, h).data }); } catch { /* keeps its plain label */ } };
        im.src = url + '?code'; // its own cache entry (see code-cabin.js)
    }
    return { cassette, monitor, book, sample };
})();
