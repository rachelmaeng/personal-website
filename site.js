// Inner pages: live Austin time in the footer, and copy-email.
(function () {
    const el = document.getElementById('austin-time');
    if (el) {
        const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
        const tick = () => { el.textContent = fmt.format(new Date()); };
        tick();
        setInterval(tick, 15000);
    }
})();

function copyEmail(event) {
    const email = 'rachelmaeng03@gmail.com';
    navigator.clipboard.writeText(email).then(() => {
        const note = document.getElementById('copyFeedback');
        if (!note) return;
        note.style.left = event.clientX + 'px';
        note.style.top = event.clientY + 'px';
        note.classList.add('show');
        setTimeout(() => note.classList.remove('show'), 1800);
    });
}
