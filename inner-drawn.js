// Inner pages: the drawn sea and sky (same style as the cabin), alive, with a scrim behind the text.
(function () {
    const scrim = document.createElement('div');
    scrim.className = 'inner-art';
    scrim.setAttribute('aria-hidden', 'true');
    scrim.innerHTML = '<span class="inner-scrim"></span>';
    document.body.prepend(scrim);
    const t = drawingTime();
    livingDrawing({ src: `art/inner-${t}.jpg`, w: 1460, h: 950, horizon: 783, vFocus: 1,
        lantern: [1240, 741], lanternGlow: 16, starVis: t === 'night' ? 1 : 0.5, twinkles: 60 });
})();
