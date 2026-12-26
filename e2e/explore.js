// Taps around a lab like a curious learner until it reports a win.
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
module.exports = async (p, state, max = 70) => {
  let st = await state(), k = 0;
  while (st !== 'OK' && k++ < max) {
    const t = await p.evaluate(() => {
      const o = [];
      const add = (e, t) => {
        const r = e.getBoundingClientRect(), id = e.dataset.testid || '';
        if (r.width <= 8 || r.height <= 8 || r.top < 54 || r.bottom > innerHeight - 90) return;
        if (id === 'go' || id === 'quit' || e.getAttribute('aria-label') === 'Leave session') return;
        if (getComputedStyle(e).pointerEvents === 'none' || e.getAttribute('aria-disabled') === 'true') return;
        o.push({ t, x: r.left, y: r.top, w: r.width, h: r.height, id: id + e.textContent.slice(0, 20) });
      };
      document.querySelectorAll('[role=slider],[role=adjustable]').forEach(e => add(e, 's'));
      document.querySelectorAll('[role=button],[role=radio],[role=checkbox],[role=switch]').forEach(e => add(e, 'b'));
      document.querySelectorAll('svg').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > 180 && r.height > 90) add(e, 'v'); });
      return o;
    });
    if (!t.length) break;
    const groups = [...new Set(t.map(x => x.t))], g = groups[Math.floor(rnd() * groups.length)], L = t.filter(x => x.t === g), e = L[Math.floor(rnd() * L.length)];
    const x = e.x + (e.t === 'b' ? 0.5 : 0.04 + 0.92 * rnd()) * e.w;
    const y = e.t === 's' ? e.y + e.h - 19 : e.y + (e.t === 'b' ? 0.5 : 0.06 + 0.88 * rnd()) * e.h;
    await p.mouse.click(x, y);
    await p.waitForTimeout(/train|run|step|roll|play/i.test(e.id) ? 160 : 12);
    st = await state();
  }
  return st;
};
