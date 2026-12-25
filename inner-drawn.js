// Inner pages: the drawn sea and sky behind the text, picked by Austin time, with shooting stars on top.
// Needs sky-extras.js (austinHour, drawShootingStars).
(function () {
    const stage = document.createElement('div');
    stage.className = 'inner-art';
    stage.setAttribute('aria-hidden', 'true');
    const h = austinHour();
    const pick = (h >= 21 || h < 5.5) ? 'night' : (h < 8 || (h >= 17.5 && h < 21)) ? 'dusk' : 'night';
    stage.innerHTML = `<img src="art/inner-${pick}.jpg" alt="" draggable="false"><span class="inner-scrim"></span>`;
    document.body.prepend(stage);

    const cv = document.getElementById('constellation-canvas');
    if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    addEventListener('resize', size); size();
    const vis = pick === 'night' ? 1 : pick === 'dusk' ? 0.6 : 0;
    (function frame() {
        ctx.clearRect(0, 0, cv.width, cv.height);
        if (vis) drawShootingStars(ctx, cv.width, cv.height * 0.6, vis);
        requestAnimationFrame(frame);
    })();
})();
