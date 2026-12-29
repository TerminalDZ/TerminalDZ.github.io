(() => {
  const T = JSON.parse(document.getElementById('t').textContent), root = document.documentElement;
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  const put = (k, v) => $$('[data-t="' + k + '"]').forEach((e) => { e.textContent = v; });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* the bill: one reference, one settlement */
  const box = $('[data-lines]'), coins = $('[data-coins]'), feed = $('[data-feed]'), hit = $('[data-hit]'), fresh = $('[data-new]'), drop = $('input[data-on="setDrop"]');
  let s = { phase: 2, presses: 1, extra: 0, order: 12345 }, dup = null, timers = [];
  const now = () => new Date().toLocaleTimeString('en-GB');
  const line = (text, w) => {
    const d = document.createElement('div'), t = document.createElement('bdi'), x = document.createElement('span');
    d.className = 'ln'; d.style.cssText = 'display:flex;gap:12px;font-weight:' + (w || 400);
    t.style.cssText = 'flex:none;color:#595955;font-weight:400'; t.textContent = now(); x.textContent = text;
    d.append(t, x); box.append(d); return d;
  };
  const show = () => {
    put('presses', s.presses); put('charged', s.phase === 2 ? 1 : 0); put('ref', 'order-' + s.order); put('payLabel', s.phase ? T.again : T.pay);
    hit.style.background = s.phase === 2 ? 'var(--hl)' : 'transparent'; fresh.hidden = s.phase !== 2;
  };
  const toss = (k) => {
    if (still) return;
    const c = document.createElement('div'); c.className = 'coin ' + k;
    c.innerHTML = '<span style="position:absolute;bottom:-22px;left:calc(50% - 24px);width:48px;height:48px;border-radius:24px;background:var(--hl);border:4px solid #121212;font-size:15px;font-weight:700;line-height:1;display:flex;align-items:center;justify-content:center">DA</span>';
    c.addEventListener('animationend', () => c.remove()); coins.append(c);
  };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const reset = () => {
    timers.forEach(clearTimeout); timers = []; dup = null; s = { phase: 0, presses: 0, extra: 0, order: s.order + 1 };
    box.replaceChildren(); line(T.L.wait).firstChild.textContent = '--:--:--'; coins.replaceChildren(); feed.className = 'feed' + (1 + s.order % 2); show();
  };
  const settle = () => { s.phase = 2; line(T.L.done, 500); show(); };
  const pay = () => {
    s.presses++;
    if (s.phase) {
      toss('o' + (s.extra++ % 2)); if (!dup) dup = line('');
      dup.firstChild.textContent = now(); dup.lastChild.textContent = T.L.dup + ' ' + s.extra; show(); return;
    }
    s.phase = 1; box.replaceChildren(); line(T.L.sent); toss('in'); show();
    if (drop.checked) { later(1000, () => line(T.L.lost)); later(2300, () => line(T.L.check)); later(3900, settle); }
    else { later(900, () => line(T.L.ack)); later(3000, settle); }
  };

  /* theme: the new colours open as a circle from the button */
  const label = () => { const d = root.dataset.theme === 'dark'; put('flipLabel', d ? T.light : T.dark); $('meta[name=theme-color]').content = d ? '#141414' : '#ffffff'; };
  const flip = (ev) => {
    const set = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('ib-theme', root.dataset.theme); } catch (e) {} label(); };
    if (!document.startViewTransition || still) return set();
    const r = ev.currentTarget.getBoundingClientRect();
    root.style.setProperty('--x', r.left + r.width / 2 + 'px'); root.style.setProperty('--y', r.top + r.height / 2 + 'px');
    root.classList.add('flip'); document.startViewTransition(set).finished.finally(() => root.classList.remove('flip'));
  };

  const menu = $('details.mm');
  const copy = async () => {
    try { await navigator.clipboard.writeText($('a[data-mail]').textContent); put('copyLabel', T.copied); setTimeout(() => put('copyLabel', T.copy), 2000); } catch (e) {}
  };
  const on = { pay, flip, copy, reset, shut: () => { menu.open = false; }, setDrop: () => { if (drop.checked && s.phase === 2) reset(); } };
  $$('[data-on]').forEach((e) => e.addEventListener(e.type === 'checkbox' ? 'change' : 'click', on[e.dataset.on]));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });
  document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });

  /* local time in Algeria */
  const tick = () => put('clock', new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers' }));
  tick(); setInterval(tick, 20000); label();

  /* motion: each drawing does its job once, when it comes into view */
  ((root) => {
  const shut = () => { if (innerWidth < 700) document.querySelectorAll('.cs-d').forEach((d) => { d.open = false; }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return shut();
  const vh = innerHeight; if (document.documentElement.scrollHeight < vh * 1.3) return shut();
  const count = (el) => { const t = el.firstChild, end = t.nodeValue, n = parseInt(end.replace(/\D/g, ''), 10), t0 = performance.now();
    const f = (now) => { const p = Math.min(1, (now - t0) / 1100), v = Math.round(n * (1 - Math.pow(1 - p, 3))); t.nodeValue = p < 1 ? end.replace(/\d+/, v) : end; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting) return; io.unobserve(x.target); if (x.target.dataset.n) count(x.target); else x.target.dataset.a = 'go'; }), { threshold: 0.3 });
  [...root.querySelectorAll('[data-m]')].map((el) => [el, el.getBoundingClientRect().top]).forEach(([el, top]) => { if (top < vh * 0.8) return; if (!el.dataset.n) el.dataset.a = 'pre'; io.observe(el); });
  shut();
})(document);
})();
