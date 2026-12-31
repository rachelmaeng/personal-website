// The island, its trees, the cottage and the sailboat, made of code like the lighthouse.
// effects.js paints them into a hidden mask; we read that mask back cell by cell and set a character
// in each cell: brighter along the top edges (moonlit), sparser lower down, gold where the cottage
// window glows, and warmer where the beam is pointing. Characters flicker now and then.
// Uses effects.js globals: ctx (let), canvas, drawIsland, drawBoat, HORIZON, H, W, lhX, lhTopY, mouse.
(function () {
    const RAMP = ' .:-=+*#%@';
    const CW = 5.5, CH = 7;
    const mask = document.createElement('canvas'), mctx = mask.getContext('2d', { willReadFrequently: true });
    const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
    const flick = new Map();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function off(key, t) {
        let f = flick.get(key);
        if (!f || (!reduce && t > f.next)) { f = { o: Math.random() < 0.7 ? 0 : (Math.random() < 0.5 ? -1 : 1), next: t + 0.8 + Math.random() * 3.5 }; flick.set(key, f); }
        return f.o;
    }

    window.drawSceneCode = function (time) {
        const t = time;
        const cw = canvas.width, chh = canvas.height;
        if (mask.width !== cw || mask.height !== chh) { mask.width = cw; mask.height = chh; }
        const hz = H() * HORIZON();
        const y0 = Math.max(0, Math.floor(hz - 170)), y1 = Math.min(chh, Math.ceil(hz + 90));

        // 1. paint the island, cottage and boat into the hidden mask with effects.js's own drawing
        mctx.setTransform(1, 0, 0, 1, 0, 0);
        mctx.clearRect(0, y0, cw, y1 - y0);
        const real = ctx;
        ctx = mctx;
        try { drawIsland(); drawBoat(time); } finally { ctx = real; }
        const data = mctx.getImageData(0, y0, cw, y1 - y0).data;
        const px = (x, y) => { const i = ((Math.floor(y) - y0) * cw + Math.max(0, Math.min(cw - 1, Math.floor(x)))) * 4; return [data[i], data[i + 1], data[i + 2], data[i + 3]]; };
        // the most solid sample in the cell, so thin things like the mast and sails still show
        const at = (x, y) => { let best = px(x, y); for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, -3], [0, 3]]) { const p = px(x + dx, Math.min(y1 - 1, Math.max(y0, y + dy))); if (p[3] > best[3]) best = p; } return best; };

        // 2. one character per cell
        const dpr = Math.min(devicePixelRatio || 1, 2);
        if (layer.width !== cw * dpr || layer.height !== (y1 - y0) * dpr) { layer.width = cw * dpr; layer.height = (y1 - y0) * dpr; }
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lctx.clearRect(0, 0, cw, y1 - y0);
        lctx.font = `600 ${CH + 1}px ui-monospace, "SF Mono", Menlo, monospace`;
        lctx.textAlign = 'center'; lctx.textBaseline = 'middle';

        const lx = lhX(), ly = lhTopY() + 14, ang = Math.atan2(mouse.y - ly, mouse.x - lx);
        const cols = Math.floor(cw / CW);
        for (let c = 0; c < cols; c++) {
            const x = c * CW + CW / 2;
            let depth = -1; // how many object cells above this one in the column
            for (let y = y0 + CH / 2; y < y1; y += CH) {
                const [r, g, b, a] = at(x, y);
                if (a < 140) { depth = -1; continue; }
                depth++;
                const key = `${c}|${Math.round(y)}`;
                // the cottage window and other warm lights
                if (r > 150 && g > 110 && b < 150) {
                    lctx.fillStyle = 'rgba(255, 214, 130, 0.95)';
                    lctx.fillText('@', x, y - y0);
                    continue;
                }
                // smoke and foam: pale, thin
                const lum = (r + g + b) / 3;
                if (lum > 90) {
                    // smoke above the cottage stays as a faint dot trail; foam along the waterline is left out
                    if (y < hz - 8) { lctx.fillStyle = `rgba(200, 215, 240, ${Math.min(0.5, a / 255 * 0.6)})`; lctx.fillText('.', x, y - y0); }
                    depth = -1;
                    continue;
                }
                // rock, trees, roofs, hull: moonlit on top, darker going down
                let level = depth === 0 ? 0.9 : depth === 1 ? 0.7 : Math.max(0.3, 0.6 - depth * 0.04);
                let d = Math.abs(Math.atan2(y - ly, x - lx) - ang); if (d > Math.PI) d = 2 * Math.PI - d;
                const warm = Math.max(0, 1 - d / 0.2);
                level = Math.min(1, level + warm * 0.3);
                const i = Math.max(1, Math.min(RAMP.length - 1, Math.round(level * (RAMP.length - 1)) + off(key, t)));
                const alpha = 0.35 + level * 0.6;
                const rr = Math.round(150 + warm * 100), gg = Math.round(175 + warm * 40), bb = Math.round(225 - warm * 100);
                lctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha})`;
                lctx.fillText(RAMP[i], x, y - y0);
            }
        }

        // 3. onto the scene: a faint glow, then the characters
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.35;
        ctx.filter = 'blur(5px)';
        ctx.drawImage(layer, 0, y0, cw, y1 - y0);
        ctx.restore();
        ctx.drawImage(layer, 0, y0, cw, y1 - y0);
    };
})();
