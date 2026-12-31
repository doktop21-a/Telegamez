{
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = s => document.querySelector(s);
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => 1 - (1 - v) ** 3;

  // Стрічка кадрів
  const reel = $('#reel');
  const go = d => reel.scrollBy({ left: d * Math.max(320, reel.clientWidth * .6), behavior: calm ? 'auto' : 'smooth' });
  $('#prev').onclick = () => go(-1);
  $('#next').onclick = () => go(1);

  if (!calm) {
    const boom = $('.manitou'), hero = $('.hero'), field = $('.field'), contacts = $('.contacts');

    // Лінії, кадри й логотип з’являються, коли доходять до екрана
    const seen = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('off'); seen.unobserve(e.target); }
    }), { threshold: .25 });
    document.querySelectorAll('article,.mark').forEach(el => { el.classList.add('off'); seen.observe(el); });

    // --in: 1 стріла Manitou складена, 0 висунута
    let intro = 1, queued = false;
    const draw = () => {
      queued = false;
      const h = innerHeight;
      boom.style.setProperty('--in', Math.max(intro, clamp(scrollY / hero.offsetHeight * 1.3)).toFixed(4));
      const f = field.getBoundingClientRect();
      const p = clamp(-f.top / (f.height - h));
      const near = clamp((h - f.top) / h);
      field.style.setProperty('--p', p.toFixed(4));
      field.style.setProperty('--drive', ease(clamp(near * .35 + p * 1.5)).toFixed(4));
      field.style.setProperty('--lift', ease(clamp((p - .4) / .5)).toFixed(4));
      const c = contacts.getBoundingClientRect();
      contacts.style.setProperty('--c', (clamp((h - c.top) / (h + c.height)) * 2 - 1).toFixed(4));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    const t0 = performance.now() + 900;
    const lift = t => {
      const k = clamp((t - t0) / 1700);
      intro = 1 - (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
      draw();
      if (k < 1) requestAnimationFrame(lift);
    };
    requestAnimationFrame(lift);
  }
}
