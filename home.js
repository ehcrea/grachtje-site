(() => {
  const all = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Fade in while scrolling
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  all('.reveal').forEach((e) => seen.observe(e));
  // Videos play only while they are on screen, and stay paused once you pause them
  const show = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => { if (isIntersecting && !v.held) v.play().catch(() => {}); else if (!isIntersecting) v.pause(); }), { threshold: 0.25 });
  all('.pp').forEach((b) => {
    const v = document.getElementById(b.dataset.for), sync = () => { b.classList.toggle('on', !v.paused); b.setAttribute('aria-label', v.paused ? b.dataset.play : b.dataset.pause); };
    v.held = calm; v.addEventListener('play', sync); v.addEventListener('pause', sync); b.addEventListener('click', () => { if (v.paused) { v.held = false; v.play(); } else { v.held = true; v.pause(); } }); show.observe(v);
  });
  // Time of day: two pictures, the later one faded over the earlier one
  const day = document.querySelector('.day'), hours = day.dataset.hours.split(',').map(Number), [low, over] = all('img', day), input = day.querySelector('input'), out = day.querySelector('output'), src = (h) => `${day.dataset.src}day-${h}.jpg`, made = {};
  const put = (h) => { let i = hours.findIndex((v) => v > h) - 1; if (i < 0) i = hours.length - 2; const a = src(hours[i]), b = src(hours[i + 1]), m = Math.round(h * 12) * 5; if (low.getAttribute('src') !== a) low.src = a; if (over.getAttribute('src') !== b) over.src = b; over.style.opacity = (h - hours[i]) / (hours[i + 1] - hours[i]); out.textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; input.setAttribute('aria-valuetext', out.textContent); };
  let raf; input.addEventListener('input', () => { cancelAnimationFrame(raf); raf = 0; put(+input.value); }); ['pointerdown', 'keydown'].forEach((k) => input.addEventListener(k, () => { cancelAnimationFrame(raf); raf = 0; }));
  new IntersectionObserver(async (es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); await Promise.all(hours.map((h) => { const i = made[h] = new Image(); i.src = src(h); return i.decode().catch(() => {}); })); put(+input.value); if (calm) return;
    new IntersectionObserver((e2, o2) => { if (!e2[0].isIntersecting) return; o2.disconnect(); const t0 = performance.now(), from = +input.value; const step = (now) => { const k = Math.min(1, Math.max(0, now - t0) / 6000), e = k * k * (3 - 2 * k); input.value = from + (21 - from) * e; put(+input.value); if (k < 1 && raf) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }, { threshold: 0.6 }).observe(day);
  }, { rootMargin: '600px' }).observe(day);
  // Gables
  const pick = document.querySelector('.gab-pick'), frame = document.querySelector('.gab-pic'), year = document.querySelector('.gab-year');
  pick.addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; all('button', pick).forEach((o) => o.setAttribute('aria-pressed', o === b)); year.innerHTML = '<strong></strong><span></span>'; year.firstChild.textContent = b.textContent.trim(); year.lastChild.textContent = b.dataset.year;
    const i = new Image(); i.alt = ''; i.src = `${pick.dataset.src}gable-${b.dataset.i}.jpg`; await i.decode().catch(() => {}); if (b.getAttribute('aria-pressed') !== 'true') return; i.className = 'in'; frame.append(i); setTimeout(() => { while (frame.children.length > 1) frame.firstChild.remove(); }, 500); });
  // Language: remember a choice, close the menu on a click elsewhere
  all('[data-lang]').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('grachtje-site-lang', a.dataset.lang); } catch { /* fine */ } }));
  document.addEventListener('click', (e) => { const m = document.querySelector('.lang-menu[open]'); if (m && !m.contains(e.target)) m.open = false; });
})();
