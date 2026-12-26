(() => {
'use strict';
const CFG = window.LUMINA_CONFIG, I18N = window.LUMINA_I18N;
const { CATALOG, COMBOS, GIFT, SPA_DAY, FAMILY, PICK, CERT, VIDEOS } = window.LUMINA_DATA;
const $ = id => document.getElementById(id);
const LANGS = ['ru', 'en', 'bg'], FILTERS = ['men', 'kids', 'combo', 'bbl'], KEY = 'lumina.v1';

/* ── индекс услуг ── */
const ITEMS = new Map();
for (const cat of CATALOG) for (const group of cat.groups) for (const it of group.items)
  ITEMS.set(it.id, { ...it, cat, group, tags: [...(group.tags || []), ...(it.tags || [])] });

/* ── состояние ── */
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* хранилище недоступно */ }
const guess = (navigator.language || '').slice(0, 2);
const S = {
  lang: LANGS.includes(saved.lang) ? saved.lang : (guess === 'bg' || guess === 'en' ? guess : LANGS.includes(guess) || ['uk', 'be', 'kk'].includes(guess) ? 'ru' : guess ? 'en' : 'ru'),
  cat: 'spa', filter: null, q: '',
  cart: new Set((Array.isArray(saved.cart) ? saved.cart : []).filter(id => ITEMS.has(id))),
  certs: (Array.isArray(saved.certs) ? saved.certs : []).filter(c => c && (ITEMS.has(c.service) || c.amount > 0)),
  forTwo: !!saved.forTwo, family: !!saved.family, gift: GIFT.options.includes(saved.gift) ? saved.gift : null,
  day: SPA_DAY.map(() => null),
};
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ lang: S.lang, cart: [...S.cart], certs: S.certs, forTwo: S.forTwo, family: S.family, gift: S.gift })); } catch { /* приватный режим */ } };

/* ── помощники ── */
const T = (k, vars = {}, lang = S.lang) => (I18N[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in n ? n[k] = v : n.setAttribute(k, v); n.append(...kids.filter(k => k != null)); return n; };
const press = (n, on) => (n.setAttribute('aria-pressed', on), n);
const chip = (label, on, fn) => { const b = press(el('button', { type: 'button', className: 'chip' }, ...[].concat(label)), on); b.onclick = fn; return b; };
const cross = () => { const s = document.createElement('span'); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>'; return s.firstChild; };
const priceOf = (it, lang = S.lang) => it.plus ? `+${it.price} €` : it.from ? `${T('from', {}, lang)} ${it.price} €` : it.max ? `${it.price}${it.slash ? ' / ' : '–'}${it.max} €` : `${it.price} €`;
const fullName = (it, lang = S.lang) => it.group.label ? `${it.group.label[lang]}: ${it.name[lang].replace(/^[А-ЯЁA-Z](?=[а-яёa-z])/, c => /^(Acne|Intens|Restart|Miore|Total)/.test(it.name[lang]) ? c : c.toLowerCase())}` : it.name[lang];
const sum = ids => [...ids].reduce((s, id) => s + ITEMS.get(id).price, 0);
const certItem = c => c.service ? ITEMS.get(c.service) : { price: c.amount };
const plural = n => S.lang !== 'ru' ? T(n === 1 ? 'one' : 'many') : T(n % 10 === 1 && n % 100 !== 11 ? 'one' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'few' : 'many');
let toastT;
const toast = m => { const n = $('toast'); (document.querySelector('dialog[open]') || document.body).append(n); n.textContent = m; n.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove('on'), 2600); };

/* Итог с учётом «для двоих». Детские услуги не удваиваются. */
function totals(lang = S.lang) {
  let lo = 0, hi = 0, open = false;
  const add = (it, k) => { lo += it.price * k; hi += (it.max || it.price) * k; open ||= !!it.from; };
  for (const id of S.cart) { const it = ITEMS.get(id); add(it, S.forTwo && !it.tags.includes('kids') ? 2 : 1); }
  for (const c of S.certs) add(certItem(c), 1);
  return { lo, hi, approx: open || hi > lo, text: open ? `${T('from', {}, lang)} ${lo} €` : hi > lo ? `${lo}–${hi} €` : `${lo} €` };
}
/* Самый дешёвый способ собрать тот же набор с комплектами из прайса */
function optimise(ids) {
  let best = [...ids];
  for (const c of COMBOS) {
    if (ids.includes(c.give)) continue;
    const used = c.need.map(alts => alts.find(a => ids.includes(a)));
    if (used.some(u => !u)) continue;
    const alt = optimise([...ids.filter(i => !used.includes(i)), c.give]);
    if (sum(alt) < sum(best)) best = alt;
  }
  return best;
}
const menSum = skip => [...S.cart].reduce((s, id) => s + (ITEMS.get(id).group.menDepil && id !== skip ? ITEMS.get(id).price : 0), 0);
const giftOn = () => menSum() >= GIFT.min;

/* ── умный поиск: три языка сразу, окончания, одна опечатка ── */
const norm = s => s.toLowerCase().replace(/ё/g, 'е').normalize('NFD').replace(/[\u0300-\u0305\u0307-\u036f]/g, '').normalize('NFC');
const words = s => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
for (const it of ITEMS.values()) it.hay = [...new Set(words([it.name, it.group.name, it.group.label, it.group.note, it.cat.name, ...it.tags.map(k => ({ ru: I18N.ru['f_' + k], en: I18N.en['f_' + k], bg: I18N.bg['f_' + k] }))].filter(Boolean).flatMap(o => [o.ru, o.en, o.bg]).join(' ') + ' ' + (it.group.words || '') + (it.tags.includes('kids') ? ' дети ребенок ребенку kids child дете' : '') + (it.tags.includes('men') ? ' мужчина мужской man male мъж' : '')))];
const stem = w => w.length > 6 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w;
const near = (a, b) => { /* расстояние Левенштейна ≤ 1 */
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
};
const STOP = new Set(['и', 'на', 'для', 'в', 'с', 'the', 'for', 'and', 'of', 'за']);
function search(q, pool) {
  const ws = words(q).filter(w => !STOP.has(w)); if (!ws.length) return pool;
  const exact = pool.filter(it => ws.every(w => it.hay.some(h => h.startsWith(stem(w)))));
  if (exact.length) return exact;
  return pool.filter(it => ws.every(w => it.hay.some(h => h.startsWith(stem(w)) || (w.length > 3 && (near(w, h) || (w.length > 5 && near(stem(w), h.slice(0, stem(w).length))))))));
}

/* ── движение ── */
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ── день и ночь ── */
const root = document.documentElement, isDay = () => root.dataset.theme === 'day';
const themeLabel = () => { $('theme').title = T(isDay() ? 'toNight' : 'toDay'); $('theme').setAttribute('aria-label', $('theme').title); };
const setTheme = day => {
  if (day) root.dataset.theme = 'day'; else delete root.dataset.theme;
  document.querySelector('meta[name=theme-color]').content = day ? '#F7EEDD' : '#1A110B';
  try { localStorage.setItem('lumina.theme', day ? 'day' : 'night'); } catch { /* приватный режим */ }
  themeLabel();
};
/* новая тема раскрывается кругом от кнопки */
$('theme').onclick = async () => {
  const day = !isDay(), art = document.querySelector(day ? '.art-day' : '.art-night');
  art.loading = 'eager';
  await Promise.race([art.decode().catch(() => {}), new Promise(r => setTimeout(r, 700))]);
  if (!document.startViewTransition || calm.matches) return setTheme(day);
  const b = $('theme').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => setTheme(day)).ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
    { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};
document.documentElement.classList.add('js');
/* линии с ромбами рисуются, когда попадают на экран */
const lineEye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); lineEye.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
const drawLines = (root, now) => root.querySelectorAll('.rule, .group h3').forEach(n => now ? n.classList.add('seen') : lineEye.observe(n));
/* золотая пыль в луче света на первом экране */
(() => {
  const c = $('dust'), x = c.getContext('2d'); let w, h, raf = 0, seen = false, last = 0;
  const dots = Array.from({ length: innerWidth < 760 ? 26 : 46 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.7, v: .006 + Math.random() * .014, p: Math.random() * 6.3 }));
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const draw = t => {
    const dt = Math.min((t - last) / 1000, .05); last = t; x.clearRect(0, 0, w, h);
    for (const o of dots) {
      o.y -= o.v * dt; o.x += Math.sin(t / 4200 + o.p) * .006 * dt; if (o.y < -.02) { o.y = 1.02; o.x = Math.random(); }
      const beam = Math.max(.12, 1 - Math.abs(o.x + o.y * .5 - .95) * 1.7);
      x.globalAlpha = beam * (.35 + .35 * Math.sin(t / 1300 + o.p)); x.fillStyle = isDay() ? '#A8702A' : '#FFDDA6'; x.beginPath(); x.arc(o.x * w, o.y * h, o.r, 0, 7); x.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  const run = () => { cancelAnimationFrame(raf); if (seen && !calm.matches) raf = requestAnimationFrame(draw); else x.clearRect(0, 0, w, h); };
  new ResizeObserver(size).observe(c); size();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(c);
  calm.addEventListener('change', run);
})();

/* ── видео салона ── */
const playEye = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on && !calm.matches) v.play().catch(() => { v.controls = true; }); else v.pause(); }), { threshold: .4 });
function renderReels() {
  if (!$('reelRow').children.length && VIDEOS.length) $('reels').hidden = false, $('reelRow').append(...VIDEOS.map((d, i) => {
    const v = el('video', { src: d.file, muted: true, loop: true, playsInline: true, preload: 'none', controls: calm.matches });
    if (d.poster) v.poster = d.poster;
    const li = el('li', { className: 'reel' }, v, el('div', { className: 'reel-info' }));
    v.onerror = () => { li.hidden = true; $('reels').hidden = [...$('reelRow').children].every(n => n.hidden); };
    v.onclick = () => v.paused ? v.play() : v.pause(); /* касание ставит на паузу */
    li.style.setProperty('--i', i); lineEye.observe(li); playEye.observe(v); return li;
  }));
  VIDEOS.forEach((d, i) => {
    const it = ITEMS.get(d.service), name = it ? fullName(it) : d.name?.[S.lang] || '', li = $('reelRow').children[i];
    li.firstChild.setAttribute('aria-label', name);
    const b = it && chip(T(S.cart.has(it.id) ? 'reelIn' : 'reelAdd'), S.cart.has(it.id), () => { toggle(it.id); li.querySelector('.chip').focus({ preventScroll: true }); });
    li.lastChild.replaceChildren(...[el('span', {}, name), it && el('b', {}, priceOf(it)), b].filter(Boolean));
  });
}

/* ── прайс ── */
function renderTools() {
  $('tabs').replaceChildren(...[{ id: 'all' }, ...CATALOG].map(c => {
    const b = press(el('button', { type: 'button' }, c.name ? c.name[S.lang] : T('all')), S.cat === c.id);
    b.onclick = () => {
      S.cat = c.id; if (c.id !== 'all') { S.filter = null; S.q = $('q').value = ''; }
      renderTools(); renderList();
      const top = $('tools').offsetTop; if (scrollY > top) scrollTo({ top, behavior: 'instant' });
    };
    return b;
  }));
  const on = $('tabs').querySelector('[aria-pressed=true]');
  $('tabs').scrollTo({ left: on.offsetLeft - $('tabs').clientWidth / 2 + on.offsetWidth / 2 });
  $('filters').replaceChildren(...FILTERS.map(f => chip(T('f_' + f), S.filter === f, () => {
    S.filter = S.filter === f ? null : f; S.cat = S.filter || S.q ? 'all' : 'spa'; renderTools(); renderList();
  })));
}
function reset() { S.filter = null; S.q = $('q').value = ''; S.cat = 'spa'; renderTools(); renderList(); }
/* строка услуги с отметкой; old — цена тех же услуг по отдельности */
function row(it, name, old) {
  const b = press(el('button', { type: 'button', className: 'row' }, el('span', {}, name),
    el('b', {}, old ? el('s', {}, el('span', { className: 'sr' }, T('oldPrice') + ' '), `${old} €`) : null, priceOf(it)), el('i', { className: 'mark' })), S.cart.has(it.id));
  b.dataset.id = it.id; b.onclick = () => toggle(it.id);
  return el('li', {}, b);
}
function renderList() {
  const narrowed = S.filter || S.q.trim();
  const pool = [...ITEMS.values()].filter(it => (S.cat === 'all' || it.cat.id === S.cat) && (!S.filter || it.tags.includes(S.filter)));
  const hits = new Set(search(S.q, pool).map(i => i.id));
  $('found').replaceChildren(...(narrowed && hits.size ? [T('found', { n: hits.size })] : []));
  const out = [];
  for (const cat of CATALOG) {
    const groups = cat.groups.map(g => [g, g.items.filter(i => hits.has(i.id))]).filter(x => x[1].length);
    if (!groups.length) continue;
    out.push(el('h3', { className: 'cat-title' }, cat.name[S.lang]), el('div', { className: 'rule' }));
    out.push(el('div', { className: 'groups' }, ...groups.map(([g, items]) => el('section', { className: 'group' },
      el('h3', {}, g.name[S.lang]),
      g.note ? el('p', { className: 'note' }, g.note[S.lang]) : null,
      g.menDepil ? el('p', { className: 'perk' }, T('giftRule')) : null,
      el('ul', { className: 'rows' }, ...items.map(i => row(i, i.name[S.lang])))))));
  }
  if (!out.length) { const b = el('button', { type: 'button', className: 'btn btn-line' }, T('reset')); b.onclick = reset; out.push(el('div', { className: 'nothing' }, el('p', {}, T('none')), b)); }
  $('list').replaceChildren(...out); drawLines($('list'), !!S.q.trim());
}

/* ── заявка ── */
function toggle(id) {
  const had = giftOn();
  S.cart.has(id) ? S.cart.delete(id) : S.cart.add(id);
  if (!had && giftOn()) toast(T('giftOn'));
  if (S.cart.has(id)) { document.querySelectorAll(`.row[data-id="${id}"]`).forEach(r => { r.classList.remove('glint'); r.getBoundingClientRect(); r.classList.add('glint'); }); }
  sync();
}
function sync() {
  if (!giftOn()) S.gift = null;
  persist();
  document.querySelectorAll('.row').forEach(b => press(b, S.cart.has(b.dataset.id)));
  const n = S.cart.size + S.certs.length;
  $('bar').hidden = !n;
  $('barSum').textContent = `${n} ${plural(n)}, ${totals().text}`;
  document.querySelectorAll('[data-foot]').forEach(f => { f.hidden = !n; f.querySelector('span').textContent = $('barSum').textContent; });
  $('barGift').hidden = !giftOn(); $('barGift').textContent = T('giftOn');
  renderCart(); renderReels();
}
function renderCart() {
  const line = (name, price, drop, sub) => { const x = el('button', { type: 'button', className: 'x' }, cross()); x.setAttribute('aria-label', `${T('remove')}: ${name}`); x.onclick = () => { drop(); sync(); ($('cart').querySelector('.x') || $('closeCart')).focus(); }; return el('li', {}, el('span', {}, name, sub ? el('small', {}, sub) : null), el('b', {}, price), x); };
  const rows = [...S.cart].map(id => { const it = ITEMS.get(id); return line(fullName(it), priceOf(it) + (S.forTwo && !it.tags.includes('kids') ? ' ×2' : ''), () => S.cart.delete(id)); });
  S.certs.forEach((c, i) => rows.push(line(`${T('cert')}: ${c.service ? fullName(ITEMS.get(c.service)) : c.amount + ' €'}`, priceOf(certItem(c)), () => S.certs.splice(i, 1), [T(c.design === 'dark' ? 'designDark' : 'designChamp'), c.to && `${T('certTo')}: ${c.to}`].filter(Boolean).join(', '))));
  if (!rows.length) rows.push(el('li', { className: 'vacant' }, T('empty')));
  $('cart').replaceChildren(...rows);

  const hints = [], ids = [...S.cart], best = optimise(ids);
  if (sum(best) < sum(ids)) {
    const fresh = best.filter(i => !S.cart.has(i)), gone = ids.filter(i => !best.includes(i));
    hints.push(el('div', { className: 'hintbox' }, T('comboHint', { name: fresh.map(i => fullName(ITEMS.get(i))).join(', '), a: sum(fresh), b: sum(gone) }),
      el('div', { className: 'chips' }, chip(T('comboDo'), false, () => { S.cart = new Set(best); toast(T('comboDone')); sync(); }))));
  }
  if (giftOn()) hints.push(el('div', { className: 'hintbox' }, el('b', {}, T('giftOn')), el('p', {}, T('giftPick')),
    el('div', { className: 'chips' }, ...GIFT.options.map(o => chip(ITEMS.get(o).name[S.lang], S.gift === o, () => {
      S.gift = o; if (S.cart.has(o) && menSum(o) >= GIFT.min) S.cart.delete(o); /* уже не платная */ sync();
    })))));
  $('hints').replaceChildren(...hints);

  const services = S.cart.size > 0;
  $('visit').hidden = $('when').hidden = !services;
  $('forTwo').checked = S.forTwo; $('family').checked = S.family;
  $('kidsAdd').hidden = !S.family;
  $('kidsAdd').replaceChildren(...FAMILY.map(id => chip(`${ITEMS.get(id).name[S.lang]}, ${priceOf(ITEMS.get(id))}`, S.cart.has(id), () => toggle(id))));
  const t = totals(); $('total').textContent = t.text; $('approx').hidden = !t.approx;
  $('send').disabled = !(services || S.certs.length);
}
function openSheet() { $('viewForm').hidden = false; $('viewDone').hidden = true; renderCart(); const d = new Date(); $('order').date.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); if (!$('sheet').open) $('sheet').showModal(); }

/* ── быстрое меню: подбор и акции ── */
let mood = 0;
function renderQuick() {
  $('moods').replaceChildren(...PICK.map((p, i) => { const b = chip(p.name[S.lang], i === mood, () => { mood = i; renderQuick(); $('moods').children[i].focus({ preventScroll: true }); }); return b; }));
  $('pickRows').replaceChildren(...PICK[mood].items.map(id => row(ITEMS.get(id), fullName(ITEMS.get(id)))));
  const sets = new Map(); /* один комплект — одна строка, цена «по отдельности» самая полная */
  for (const c of COMBOS) sets.set(c.give, Math.max(sets.get(c.give) || 0, sum(c.need.map(a => a[0]))));
  $('dealRows').replaceChildren(...[...sets].map(([id, old]) => row(ITEMS.get(id), fullName(ITEMS.get(id)), old)));
}
function goPrice(cat, filter = null) {
  document.querySelector('dialog[open]')?.close();
  S.q = $('q').value = ''; S.cat = cat; S.filter = filter; renderTools(); renderList();
  $('tools').parentElement.scrollIntoView();
}
$('openPick').onclick = () => $('pick').showModal();
$('openDeals').onclick = () => $('deals').showModal();
$('pickAll').onclick = () => goPrice(PICK[mood].cat, PICK[mood].filter);
$('dealsMen').onclick = () => goPrice('depil', 'men');
$('dealsAll').onclick = () => goPrice('all', 'combo');
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('[data-foot] button').forEach(b => b.onclick = () => { b.closest('dialog').close(); openSheet(); });
/* в меню подсвечен раздел, который сейчас на экране */
const spot = new IntersectionObserver(es => es.forEach(e => { const a = document.querySelector(`.quick [href="#${e.target.id}"]`); e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-50% 0px -50% 0px' });
['day', 'gift', 'contacts'].forEach(id => spot.observe($(id)));

/* ── SPA-день ── */
function renderDay() {
  $('daySteps').replaceChildren(...SPA_DAY.map((s, n) => el('div', { className: 'step' + (S.day[n] ? ' on' : '') }, el('h3', {}, s.name[S.lang]),
    el('div', { className: 'chips' }, ...s.items.map((id, k) => {
      const it = ITEMS.get(id);
      return chip([it.name[S.lang], el('b', {}, priceOf(it))], S.day[n] === id, () => { S.day[n] = S.day[n] === id ? null : id; renderDay(); $('daySteps').children[n].querySelectorAll('.chip')[k].focus({ preventScroll: true }); });
    })))));
  const picked = S.day.filter(Boolean), card = [el('h3', {}, T('dayCard')), el('div', { className: 'rule' })];
  if (!picked.length) card.push(el('p', { className: 'hint' }, T('dayEmpty')));
  else {
    const best = optimise(picked), save = sum(picked) - sum(best), open = best.some(i => ITEMS.get(i).from);
    const order = best.map(i => [i, picked.includes(i) ? S.day.indexOf(i) : 0.5]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    card.push(el('ul', {}, ...order.map(i => el('li', {}, el('span', {}, ITEMS.get(i).name[S.lang]), el('b', {}, priceOf(ITEMS.get(i)))))));
    if (save) card.push(el('p', { className: 'save' }, T('saving', { n: save })));
    card.push(el('div', { className: 'total' }, el('span', {}, T('total')), el('strong', {}, `${open ? T('from') + ' ' : ''}${sum(best)} €`)));
    const b = el('button', { type: 'button', className: 'btn btn-gold wide' }, T('dayAdd'));
    b.onclick = () => { best.forEach(i => S.cart.add(i)); S.day.fill(null); sync(); renderDay(); toast(T('dayAdded')); openSheet(); };
    card.push(b);
  }
  $('dayCard').replaceChildren(...card); drawLines($('dayCard'), true);
  const done = $('daySteps').querySelectorAll('.step.on'), end = done[done.length - 1]; $('daySteps').style.setProperty('--fill', (end ? end.offsetTop + 2 : 0) + 'px');
}

/* ── сертификат ── */
const G = { design: 'dark', kind: 'amount', amount: 100, service: CERT.popular[0] };
const amountOk = () => Number.isInteger(G.amount) && G.amount >= CERT.min && G.amount <= CERT.max;
function renderCertOptions() {
  $('amounts').replaceChildren(...CERT.amounts.map(a => chip(`${a} €`, G.amount === a, () => { G.amount = a; $('amount').value = a; renderCertOptions(); renderCert(); })));
  $('populars').replaceChildren(...CERT.popular.map(id => chip(`${fullName(ITEMS.get(id))}, ${priceOf(ITEMS.get(id))}`, G.service === id, () => { G.service = id; renderCertOptions(); renderCert(); })));
  $('certService').replaceChildren(...CATALOG.flatMap(c => c.groups).map(g => { const o = el('optgroup', {}, ...g.items.filter(i => !i.plus).map(i => el('option', { value: i.id }, `${i.name[S.lang]}, ${priceOf(i)}`))); o.label = g.name[S.lang]; return o; }).filter(o => o.children.length));
  $('certService').value = G.service;
}
function renderCert() {
  $('cert').dataset.design = G.design;
  $('kindAmount').hidden = G.kind !== 'amount'; $('kindService').hidden = G.kind !== 'service';
  const v = G.kind === 'amount' ? (amountOk() ? `${G.amount} €` : '… €') : fullName(ITEMS.get(G.service));
  $('cvValue').textContent = v; $('cvValue').className = v.length > 38 ? 'xlong' : v.length > 9 ? 'long' : '';
  $('cvTo').textContent = $('cTo').value.trim() || '…'; $('cvFrom').textContent = $('cFrom').value.trim() || '…';
  $('cvMsg').textContent = $('cMsg').value.trim() || T('msgDefault');
  if (G.kind === 'service' || amountOk()) $('amountErr').hidden = true;
}
$('giftForm').addEventListener('input', e => {
  if (e.target.name === 'design') G.design = e.target.value;
  if (e.target.name === 'kind') G.kind = e.target.value;
  if (e.target.id === 'amount') { G.amount = Number(e.target.value); [...$('amounts').children].forEach((b, i) => press(b, CERT.amounts[i] === G.amount)); }
  if (e.target.id === 'certService') { G.service = e.target.value; [...$('populars').children].forEach((b, i) => press(b, CERT.popular[i] === G.service)); }
  renderCert();
});
$('giftForm').addEventListener('submit', e => {
  e.preventDefault();
  if (G.kind === 'amount' && !amountOk()) { $('amountErr').textContent = T('errAmount', { a: CERT.min, b: CERT.max }); $('amountErr').hidden = false; $('amount').focus(); return; }
  S.certs.push({ design: G.design, ...(G.kind === 'amount' ? { amount: G.amount } : { service: G.service }), to: $('cTo').value.trim(), from: $('cFrom').value.trim(), msg: $('cMsg').value.trim() });
  sync(); openSheet(); toast(T('certAdded'));
});
/* бра зажигаются, когда гость доходит до «холла» */
lineEye.observe($('contacts').querySelector('.panel-mirror'));
/* золотой узор проявляется под курсором, как отблеск на барной стойке */
$('gift').addEventListener('pointermove', e => { if (e.pointerType === 'touch' || calm.matches) return; const r = $('gift').getBoundingClientRect(); $('gift').classList.add('lit'); $('gift').style.setProperty('--mx', e.clientX - r.left + 'px'); $('gift').style.setProperty('--my', e.clientY - r.top + 'px'); });
$('gift').addEventListener('pointerleave', () => $('gift').classList.remove('lit'));
const stage = $('cert').parentElement;
stage.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || calm.matches) return;
  const r = stage.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, c = $('cert');
  c.classList.add('held'); c.style.setProperty('--lx', 48 + 34 * px + '%'); c.style.transform = `rotateY(${(px - .5) * 9}deg) rotateX(${(.5 - py) * 7}deg)`;
});
stage.addEventListener('pointerleave', () => { $('cert').classList.remove('held'); $('cert').style.transform = ''; });

/* ── текст заявки и отправка ── */
function message(f, lang) {
  const L = (k, v) => T(k, v, lang), out = [L('mNew'), '', `${L('name')}: ${f.name}`, `${L('phone')}: ${f.phone}`];
  if (S.cart.size) {
    const time = L({ any: 'tAny', morning: 'tMorning', day: 'tDay', evening: 'tEvening' }[f.time]);
    out.push(`${L('date')}: ${f.date ? f.date.split('-').reverse().join('.') : '—'}`, `${L('time')}: ${time}`, '', `${L('mServices')}:`);
    for (const id of S.cart) { const it = ITEMS.get(id); out.push(`• ${fullName(it, lang)}, ${priceOf(it, lang)}${S.forTwo && !it.tags.includes('kids') ? ' ×2' : ''}`); }
    if (giftOn()) out.push(`• ${L('giftLine')}: ${S.gift ? ITEMS.get(S.gift).name[lang].toLowerCase() : L('giftAsk')}, ${L('free')}`);
    if (S.forTwo) out.push(`${L('forTwo')}: ${L('mYes')}`);
    if (S.family) out.push(`${L('family')}: ${L('mYes')}`);
  }
  for (const c of S.certs) {
    out.push('', `${L('cert')}: ${c.service ? `${fullName(ITEMS.get(c.service), lang)}, ${priceOf(ITEMS.get(c.service), lang)}` : c.amount + ' €'}`, `${L('design')}: ${L(c.design === 'dark' ? 'designDark' : 'designChamp')}`);
    if (c.to) out.push(`${L('toLabel')}: ${c.to}`); if (c.from) out.push(`${L('fromLabel')}: ${c.from}`); if (c.msg) out.push(`${L('msgLabel')}: ${c.msg}`);
  }
  out.push('', `${L('total')}: ${totals(lang).text}`);
  if (f.comment) out.push(`${L('comment')}: ${f.comment}`);
  if (lang !== S.lang) out.push(`${L('mLang')}: ${S.lang.toUpperCase()}`);
  return out.join('\n').slice(0, 4000);
}
async function post(url, opt) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
  try { const r = await fetch(url, { method: 'POST', signal: ctl.signal, ...opt }), j = await r.json().catch(() => ({})); if (!r.ok || j.ok === false) throw new Error('HTTP ' + r.status); return j; } finally { clearTimeout(timer); }
}
const json = body => ({ headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
/* true — доставлено; false — отправка не настроена; исключение — сбой сети */
async function deliver(text) {
  if (CFG.API_URL) { await post(CFG.API_URL, json({ text })); return true; }
  if (CFG.BOT_TOKEN && CFG.CHAT_ID) { await post(`https://api.telegram.org/bot${CFG.BOT_TOKEN}/sendMessage`, { body: new URLSearchParams({ chat_id: CFG.CHAT_ID, text }) }); return true; }
  return false;
}
/* Слот оплаты: сервер отвечает { url } — адресом платёжной страницы */
async function payByCard(f) {
  const j = await post(CFG.PAYMENT.endpoint, json({ items: [...S.cart], certs: S.certs.map(({ amount, service }) => ({ amount, service })), forTwo: S.forTwo, lang: S.lang, name: f.name, phone: f.phone }));
  if (!/^https:\/\//.test(j.url || '')) throw new Error('no url'); location.href = j.url;
}
function showDone(ok, f, note) {
  $('viewForm').hidden = true; $('viewDone').hidden = false; $('fallback').hidden = ok; $('doneClose').hidden = !ok;
  $('doneTitle').textContent = T(ok ? 'okTitle' : 'fbTitle');
  $('doneText').textContent = note || T(ok ? 'okText' : 'fbText', { p: ok ? f.phone : CFG.PHONE_LABEL });
  if (!ok) {
    const text = message(f, S.lang), enc = encodeURIComponent(text), M = CFG.MESSENGERS, num = CFG.PHONE.replace(/\D/g, ''); $('msgText').value = text;
    $('msgrs').replaceChildren(...[['whatsapp', 'WhatsApp', `https://wa.me/${num}?text=${enc}`], ['viber', 'Viber', `viber://forward?text=${enc}`], ['telegram', 'Telegram', `https://t.me/share/url?url=${encodeURIComponent(location.origin + location.pathname)}&text=${enc}`], ['sms', 'SMS', `sms:${CFG.PHONE}?&body=${enc}`]]
      .filter(m => M[m[0]]).map(([k, name, href]) => el('a', { className: 'btn btn-line', href, rel: 'noopener', target: k === 'whatsapp' || k === 'telegram' ? '_blank' : '' }, name)));
  }
  $('doneTitle').focus();
}
$('order').addEventListener('submit', async e => {
  e.preventDefault();
  const F = $('order'), f = Object.fromEntries([...new FormData(F)].map(([k, v]) => [k, String(v).trim()]));
  if (f.website || $('send').disabled) return;
  const bad = [[F.elements.name, 'eName', !f.name], [F.elements.phone, 'ePhone', f.phone.replace(/\D/g, '').length < 8]];
  for (const [n, err, no] of bad) { n.setAttribute('aria-invalid', no); $(err).hidden = !no; }
  const first = bad.find(b => b[2]); if (first) return first[0].focus();
  $('send').disabled = true; $('send').textContent = T('sending');
  let ok = false, note;
  try { ok = await deliver(message(f, CFG.ADMIN_LANG)); } catch (err) { console.warn('LUMINA: заявка не отправлена', err.name); }
  if (ok && CFG.PAYMENT.enabled && f.pay === 'card') try { await payByCard(f); } catch { note = T('payErr'); }
  $('send').textContent = T('send');
  showDone(ok, f, note);
  if (ok) { S.cart.clear(); S.certs = []; S.forTwo = S.family = false; F.reset(); }
  sync();
});
$('order').addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', false); $(e.target.getAttribute('aria-describedby')).hidden = true; } });
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('msgText').value); toast(T('copied')); } catch { $('msgText').select(); toast(T(document.execCommand('copy') ? 'copied' : 'copyFail')); } };
$('back').onclick = openSheet;
$('openCart').onclick = openSheet;
$('closeCart').onclick = $('doneClose').onclick = () => $('sheet').close();
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('forTwo').onchange = e => { S.forTwo = e.target.checked; sync(); };
$('family').onchange = e => { S.family = e.target.checked; sync(); };
$('q').addEventListener('input', e => { S.q = e.target.value; const c = S.q.trim() || S.filter ? 'all' : 'spa'; if (c !== S.cat) { S.cat = c; renderTools(); } renderList(); });

/* ── язык ── */
function setLang(lang) {
  S.lang = lang; document.documentElement.lang = lang; document.title = T('title');
  document.querySelectorAll('[data-i18n]').forEach(n => n.textContent = T(n.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(n => n.placeholder = T(n.dataset.i18nPh));
  document.querySelectorAll('[data-i18n-label]').forEach(n => n.setAttribute('aria-label', T(n.dataset.i18nLabel)));
  document.querySelectorAll('[data-lang]').forEach(b => press(b, b.dataset.lang === lang));
  themeLabel(); renderTools(); renderList(); renderQuick(); renderDay(); renderCertOptions(); renderCert(); sync();
}
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => setLang(b.dataset.lang));
document.querySelectorAll('[data-phone]').forEach(a => { a.href = 'tel:' + CFG.PHONE; a.textContent = CFG.PHONE_LABEL; });
document.querySelectorAll('[data-map]').forEach(a => a.href = CFG.MAP_URL);
document.querySelectorAll('[data-insta]').forEach(a => a.href = CFG.INSTAGRAM);
$('amount').value = G.amount; $('amount').min = CERT.min; $('amount').max = CERT.max;
$('paySlot').hidden = !CFG.PAYMENT.enabled;
setLang(S.lang);
})();
