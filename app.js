{
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const $ = s => document.querySelector(s);
  const clamp = v => Math.min(1, Math.max(0, v));
  const smooth = v => v * v * (3 - 2 * v);
  const mix = (a, b, t) => a + (b - a) * t;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
  const photo = id => `img/parts/${id}.webp`;

  /* ---------- Каталог ---------- */
  const KINDS = { all: 'Усі', plan: 'Планова заміна', fix: 'Ремонт' };
  const state = { section: 'all', kind: 'all', q: '' };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('hs-request')) || {}; } catch { }
  const picked = new Set((saved.parts || []).filter(id => PARTS.some(p => p.id === id)));
  if (saved.brand) $('#brand').value = saved.brand;
  $('#model').value = saved.model || '';

  const cover = { engine: 'crankshaft', hydraulics: 'cylinder', drive: 'gear', chassis: 'caliper', electric: 'alternator', boom: 'forks' };
  $('#tiles').innerHTML = Object.entries(SECTIONS).map(([k, name]) => {
    const n = PARTS.filter(p => p.section === k).length;
    return `<a href="#katalog-${k}"><img src="${photo(cover[k])}" alt="" loading="lazy" width="800" height="600"><span>${name}<small>${n} ${plural(n, 'деталь', 'деталі', 'деталей')}</small></span></a>`;
  }).join('');
  $('#credits').innerHTML = PARTS.filter(p => p.credit).map(p => `<li>${esc(p.name)}: <a href="${esc(p.credit.url)}">«${esc(p.credit.title)}»</a>, ${esc(p.credit.author)}</li>`).join('');

  const match = (p, skipSection) => (skipSection || state.section === 'all' || p.section === state.section)
    && (state.kind === 'all' || p.type === state.kind)
    && `${p.name} ${p.text} ${SECTIONS[p.section]}`.toLowerCase().includes(state.q);

  const renderTools = () => {
    $('#sections').innerHTML = [['all', 'Усі розділи'], ...Object.entries(SECTIONS)].map(([k, n]) => {
      const c = PARTS.filter(p => match(p, true) && (k === 'all' || p.section === k)).length;
      return `<button type="button" data-section="${k}" aria-pressed="${state.section === k}">${n} (${c})</button>`;
    }).join('');
    $('#kinds').innerHTML = Object.entries(KINDS).map(([k, n]) => `<button type="button" data-kind="${k}" aria-pressed="${state.kind === k}">${n}</button>`).join('');
  };
  const pickLabel = on => on ? 'У запиті, прибрати' : 'Додати до запиту';
  const renderGrid = () => {
    const list = PARTS.filter(p => match(p));
    $('#grid').innerHTML = list.map((p, n) => `<li style="--n:${n}"><div><img src="${photo(p.id)}" alt="${esc(p.name)}" loading="lazy" width="800" height="600"></div><h2>${esc(p.name)}</h2><small>${SECTIONS[p.section]}</small><p>${esc(p.text)}</p><button type="button" data-pick="${p.id}" aria-pressed="${picked.has(p.id)}">${pickLabel(picked.has(p.id))}</button></li>`).join('');
    $('#count').textContent = `Показано ${list.length} з ${PARTS.length}`;
    $('#none').hidden = list.length > 0;
  };
  const render = () => { renderTools(); renderGrid(); };

  const requestText = () => {
    const names = PARTS.filter(p => picked.has(p.id)).map(p => `- ${p.name}`).join('\n');
    return `Добрий день! Потрібні запчастини:\n${names}\n\nМашина: ${$('#brand').value} ${$('#model').value.trim() || '(модель уточню)'}`;
  };
  const renderRequest = () => {
    const n = picked.size;
    $('#request').hidden = !n;
    $('#picked').textContent = `У запиті ${n} ${plural(n, 'деталь', 'деталі', 'деталей')}`;
    $('#mail').href = `mailto:helpservislubny@ukr.net?subject=${encodeURIComponent('Запит на запчастини')}&body=${encodeURIComponent(requestText().replace(/\n/g, '\r\n'))}`;
    try { localStorage.setItem('hs-request', JSON.stringify({ parts: [...picked], brand: $('#brand').value, model: $('#model').value })); } catch { }
  };
  const focusOn = s => $(s)?.focus({ preventScroll: true });

  $('#sections').onclick = e => { const b = e.target.closest('button'); if (b) { state.section = b.dataset.section; render(); focusOn(`[data-section=${state.section}]`); } };
  $('#kinds').onclick = e => { const b = e.target.closest('button'); if (b) { state.kind = b.dataset.kind; render(); focusOn(`[data-kind=${state.kind}]`); } };
  $('#q').oninput = e => { state.q = e.target.value.trim().toLowerCase(); render(); };
  $('#reset').onclick = () => { Object.assign(state, { section: 'all', kind: 'all', q: '' }); $('#q').value = ''; render(); };
  $('#grid').onclick = e => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    const id = b.dataset.pick, on = !picked.has(id);
    on ? picked.add(id) : picked.delete(id);
    b.setAttribute('aria-pressed', on); b.textContent = pickLabel(on);
    renderRequest();
  };
  $('#brand').onchange = $('#model').oninput = renderRequest;
  $('#request').onsubmit = e => e.preventDefault();
  $('#clear').onclick = () => { picked.clear(); renderGrid(); renderRequest(); };
  $('#copy').onclick = async e => {
    const b = e.target;
    try { await navigator.clipboard.writeText(requestText()); b.textContent = 'Скопійовано'; } catch { b.textContent = 'Не вдалося'; }
    setTimeout(() => { b.textContent = 'Скопіювати'; }, 1800);
  };
  render(); renderRequest();

  /* ---------- Головна чи каталог ---------- */
  const route = () => {
    const h = location.hash.slice(1), cat = h.startsWith('katalog');
    const was = !$('#catalog').hidden;
    $('#catalog').hidden = !cat; $('#home').hidden = cat;
    root.classList.toggle('oncat', cat);
    if (cat) {
      const s = h.split('-')[1];
      state.section = SECTIONS[s] ? s : 'all'; render();
      scrollTo({ top: 0, behavior: 'instant' });
    } else if (was) {
      const el = h && document.getElementById(h);
      el ? el.scrollIntoView({ behavior: 'instant' }) : scrollTo({ top: 0, behavior: 'instant' });
    }
    if (motion) draw();
  };

  /* ---------- Рух за прокручуванням ---------- */
  const hero = $('.hero'), manitou = $('.manitou'), journey = $('.journey'), stage = $('.stage'), jcb = $('.jcb');
  const ring = $('.ring'), circle = $('.ring circle'), steps = [...document.querySelectorAll('.steps li')], picks = [...document.querySelectorAll('.picks img')];
  const cards = [...document.querySelectorAll('article')], contacts = $('.contacts');
  const reach = [...document.querySelectorAll('.reach i')], fork = $('.reach b');
  let intro = 1, queued = false;

  // Кадри камери: масштаб, точка машини (частки її розміру), місце цієї точки на екрані, стріла, день
  const wide = [
    { s: 1, f: [.4, .6], t: [.64, .62], lift: 0, day: 0 },
    { s: 2.3, f: [.27, .46], t: [.68, .52], lift: 0, day: 0 },
    { s: 2, f: [.37, .84], t: [.6, .4], lift: 0, day: 0 },
    { s: 1.08, f: [.4, .5], t: [.62, .58], lift: 1, day: 0 },
    { s: .86, f: [.4, .98], t: [.47, .96], lift: 1, day: 1 }
  ];
  const tall = [
    { s: 1, f: [.45, .5], t: [.48, .62], lift: 0, day: 0 },
    { s: 1.9, f: [.27, .46], t: [.5, .6], lift: 0, day: 0 },
    { s: 1.4, f: [.37, .84], t: [.42, .64], lift: 0, day: 0 },
    { s: 1.05, f: [.45, .5], t: [.48, .64], lift: 1, day: 0 },
    { s: .82, f: [.45, 1], t: [.42, .96], lift: 1, day: 1 }
  ];

  const draw = () => {
    queued = false;
    if ($('#home').hidden) return;
    const h = innerHeight, w = root.clientWidth;

    const p = clamp(scrollY / (root.scrollHeight - h));
    reach.forEach((el, i) => { el.style.transform = `scaleX(${Math.min(p, (i + 1) / 3)})`; });
    fork.style.transform = `translateX(${p * (w - 18)}px)`;

    manitou.style.setProperty('--in', Math.max(intro, clamp(scrollY / hero.offsetHeight * 1.3)).toFixed(4));
    cards.forEach(c => c.style.setProperty('--z', clamp((h - c.getBoundingClientRect().top) / h).toFixed(4)));

    const j = journey.getBoundingClientRect();
    if (j.top < h && j.bottom > 0) {
      const frames = w > 820 ? wide : tall;
      const q = clamp(-j.top / (j.height - h)) * 4;
      const i = Math.min(3, Math.floor(q)), raw = q - i, t = smooth(clamp((raw - .3) / .5));
      const a = frames[i], b = frames[i + 1], sh = stage.clientHeight;
      const s = mix(a.s, b.s, t), bw = jcb.offsetWidth, bh = jcb.offsetHeight;
      const enter = 1 - smooth(clamp((h - j.top) / h));
      const x = mix(a.t[0], b.t[0], t) * w - mix(a.f[0], b.f[0], t) * bw * s - enter * w * .5;
      const y = mix(a.t[1], b.t[1], t) * sh - mix(a.f[1], b.f[1], t) * bh * s;
      jcb.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
      jcb.style.setProperty('--lift', mix(a.lift, b.lift, t).toFixed(4));
      stage.style.setProperty('--day', mix(a.day, b.day, t).toFixed(4));

      const near = k => clamp(1 - Math.abs(i + t - k) * 2.2);
      const r = near(1), g = frames[1];
      ring.style.transform = `translate(${g.t[0] * w}px,${g.t[1] * sh}px) scale(${1.5 - r * .5})`;
      ring.style.opacity = r; circle.style.strokeDashoffset = 1 - r;
      picks.forEach((el, k) => {
        const v = smooth(clamp(near(2) * 1.7 - k * .3));
        el.style.opacity = v; el.style.transform = `translateY(${(1 - v) * 90}px) rotate(${(1 - v) * (k - 1) * 9}deg)`;
      });
      steps.forEach((el, k) => {
        const d = i + t - k, v = clamp(1 - Math.abs(d) * 2.4);
        el.style.opacity = v; el.style.visibility = v ? 'visible' : 'hidden';
        el.style.transform = `translateY(${-d * 60}px)`;
      });
    }
    const c = contacts.getBoundingClientRect();
    contacts.style.setProperty('--c', (clamp((h - c.top) / (h + c.height)) * 2 - 1).toFixed(4));
  };

  if (motion) {
    const seen = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('off'); seen.unobserve(e.target); }
    }), { threshold: 0, rootMargin: '0px 0px -8%' });
    // спостерігаємо за обгорткою, бо сам елемент спершу обрізаний
    document.querySelectorAll('.tiles a,.mark').forEach((el, i) => { el.classList.add('off'); if (el.matches('a')) el.style.transitionDelay = `${i % 3 * .1}s`; seen.observe(el); });

    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    new ResizeObserver(ask).observe(document.body);
    const t0 = performance.now() + 900;
    const raise = t => {
      const k = clamp((t - t0) / 1700);
      intro = 1 - smooth(k);
      ask();
      if (k < 1) requestAnimationFrame(raise);
    };
    requestAnimationFrame(raise);
  }
  addEventListener('hashchange', route);
  route();
}
