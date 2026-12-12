/* Центр 10/64 — shared site script. Each block runs only if its markup is on the page. */
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  /* ============ HEADER ============ */
  const header = $('#header');
  const burger = header && $('.burger', header);
  const menu = $('#mobile-menu');
  // Pages without a dark hero keep the light bar from the start
  const solidHeader = document.body.classList.contains('page-light');

  if (header) {
    /* Light glass bar after the hero starts scrolling.
       Phones/tablets: smart sticky — hides on scroll down, comes back on scroll up. Desktop: always visible. */
    const mobile = window.matchMedia('(max-width: 899px)');
    let lastY = window.scrollY;
    const setHidden = (h) => {
      header.classList.toggle('is-hidden', h);
      document.documentElement.classList.toggle('hdr-hidden', h);
    };
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      header.classList.toggle('is-scrolled', solidHeader || y > 40);
      if (!mobile.matches || y < 120 || header.classList.contains('menu-open')) setHidden(false);
      else if (y > lastY + 6) setHidden(true);
      else if (y < lastY - 6) setHidden(false);
      if (Math.abs(y - lastY) > 6) lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    header.addEventListener('focusin', () => setHidden(false));
    onScroll();
  }

  /* ============ MOBILE MENU ============ */
  if (header && burger && menu) {
    const setMenu = (open) => {
      header.classList.toggle('menu-open', open);
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });
    $$('.mnav__trigger', menu).forEach(btn => {
      btn.addEventListener('click', () => {
        const open = btn.parentElement.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  }

  /* ============ DESKTOP SERVICES DROPDOWN ============ */
  $$('[data-drop]').forEach(item => {
    const trigger = $('.nav__trigger', item);
    let t;
    const set = (open) => {
      clearTimeout(t);
      item.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
    };
    if (window.matchMedia('(hover: hover)').matches) {
      item.addEventListener('mouseenter', () => { clearTimeout(t); t = setTimeout(() => set(true), 80); });
      item.addEventListener('mouseleave', () => { clearTimeout(t); t = setTimeout(() => set(false), 220); });
    }
    trigger.addEventListener('click', () => set(!item.classList.contains('is-open')));
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) set(false); });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { set(false); trigger.focus(); }
      if (e.key === 'ArrowDown' && e.target === trigger) { e.preventDefault(); set(true); $('.drop a', item).focus(); }
    });
    document.addEventListener('click', (e) => { if (!item.contains(e.target)) set(false); });
    window.addEventListener('scroll', () => { if (window.scrollY > 600) set(false); }, { passive: true });
  });

  /* ============ HERO VIDEO ============ */
  const video = $('.hero__video');
  if (video) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause(); }
    else new IntersectionObserver(([e]) => { e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }, { threshold: 0.05 }).observe($('.hero'));
  }

  /* ============ REVEAL ON SCROLL ============ */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`);
    io.observe(el);
  });

  /* ============ STATEMENT: words light up as you scroll ============ */
  const st = $('[data-words]');
  if (st) {
    const wrap = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/([ \t\n\r]+)/).forEach(part => {
            if (!part) return;
            if (/^[ \t\n\r]+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(st);
    const words = $$('.w', st);
    const paint = () => {
      const r = st.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = p * words.length * 1.15;
      words.forEach((w, i) => w.style.setProperty('--o', i < lit ? 1 : 0.18));
    };
    window.addEventListener('scroll', paint, { passive: true });
    paint();
  }

  /* ============ ACCORDIONS (FAQ) ============ */
  $$('[data-accordion]').forEach(group => {
    $$('button[aria-controls]', group).forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const open = !item.classList.contains('is-open');
        $$('.is-open', group).forEach(o => {
          o.classList.remove('is-open');
          $('button', o).setAttribute('aria-expanded', 'false');
        });
        if (open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  /* ============ SEO TEXT: "Детальніше" ============ */
  const seoText = $('.seo__text');
  if (seoText) {
    const seoBtn = $('.seo__toggle', seoText);
    seoBtn.addEventListener('click', () => {
      const open = seoText.classList.toggle('is-open');
      seoBtn.setAttribute('aria-expanded', String(open));
      $('[data-label]', seoBtn).textContent = open ? 'Згорнути' : 'Детальніше';
      if (!open && seoText.getBoundingClientRect().top < 0) seoText.closest('section').scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ============ TESTIMONIALS SLIDER ============ */
  const slides = $$('.quote__slide');
  const dots = $('.dots');
  if (slides.length && dots) {
    let cur = 0, timer, auto = true;
    const go = (i) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === cur));
      [...dots.children].forEach((d, k) => { d.classList.toggle('is-active', k === cur); d.setAttribute('aria-selected', String(k === cur)); });
      clearInterval(timer);
      if (auto) timer = setInterval(() => go(cur + 1), 7000);
    };
    const manual = (i) => { auto = false; go(i); }; // stop autoplay once the visitor takes control
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', `Відгук ${i + 1}`);
      b.addEventListener('click', () => manual(i));
      dots.appendChild(b);
    });
    $('[data-prev]')?.addEventListener('click', () => manual(cur - 1));
    $('[data-next]')?.addEventListener('click', () => manual(cur + 1));
    const track = $('.quote__slides');
    let sx = 0, sy = 0;
    track.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) manual(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    go(0);
  }

  /* ============ SERVICE PAGES ============ */
  // "Which method suits me" picker
  $$('[data-picker]').forEach(pk => {
    const out = $('[data-picker-out]', pk), name = $('[data-picker-name]', pk), text = $('[data-picker-text]', pk);
    const opts = $$('.picker__opt', pk);
    opts.forEach(o => o.addEventListener('click', () => {
      opts.forEach(x => x.setAttribute('aria-pressed', String(x === o)));
      out.classList.remove('is-laser', 'is-remover', 'is-both');
      out.classList.add(`is-${o.dataset.method}`);
      name.textContent = o.dataset.name;
      text.textContent = o.dataset.text;
    }));
  });

  // YouTube: the player loads only after a click
  $$('[data-video]').forEach(a => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0`;
    f.title = a.getAttribute('aria-label') || 'Відео';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    const box = document.createElement('div');
    box.className = 'video__frame is-on';
    box.appendChild(f);
    a.replaceWith(box);
    f.focus();
  }));

  // Section videos: load only when visible, play while on screen, still frame for reduced motion
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('video[data-autoplay]').forEach(v => {
    if (still) return;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const src = $('source[data-src]', v);
        if (src) { src.src = src.dataset.src; src.removeAttribute('data-src'); v.load(); }
        v.play().catch(() => {});
      } else v.pause();
    }, { rootMargin: '200px 0px', threshold: 0.01 }).observe(v);
  });

  // Photo sliders: native swipe/scroll-snap, arrows and a counter
  $$('[data-slider]').forEach(sl => {
    const track = $('[data-slider-track]', sl), count = $('[data-slider-count]', sl);
    const slides = [...track.children], n = slides.length;
    const index = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (i) => track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: 'smooth' });
    $('[data-slider-prev]', sl).addEventListener('click', () => go(index() - 1));
    $('[data-slider-next]', sl).addEventListener('click', () => go(index() + 1));
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); } });
    let t; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { count.textContent = `${index() + 1} / ${n}`; }, 60); }, { passive: true });
  });

  // Homepage cases carousel: arrows move one "page" of cards, wrap at the ends; counter + progress
  $$('[data-cases-slider]').forEach(sl => {
    const track = $('[data-cases-track]', sl), count = $('[data-cases-count]', sl), bar = $('[data-cases-progress]', sl);
    const cards = [...track.children], n = cards.length;
    const step = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    const perView = () => { // whole cards that fit inside the padded track
      const cs = getComputedStyle(track), inner = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const gap = step() - cards[0].offsetWidth;
      return Math.max(1, Math.floor((inner + gap) / step() + 0.05));
    };
    const first = () => Math.round(track.scrollLeft / step());
    const max = () => track.scrollWidth - track.clientWidth - 2;
    const update = () => {
      const i = first(), v = perView(), last = Math.min(n, i + v);
      count.textContent = v > 1 ? `${i + 1}–${last} / ${n}` : `${i + 1} / ${n}`;
      bar.style.transform = `scaleX(${Math.max(.04, last / n)})`;
    };
    const move = (dir) => {
      if (dir > 0 && track.scrollLeft >= max()) return track.scrollTo({ left: 0 });
      if (dir < 0 && track.scrollLeft <= 2) return track.scrollTo({ left: track.scrollWidth });
      track.scrollBy({ left: dir * step() * perView() });
    };
    $('[data-cases-prev]', sl).addEventListener('click', () => move(-1));
    $('[data-cases-next]', sl).addEventListener('click', () => move(1));
    track.addEventListener('keydown', (e) => { if (e.target !== track) return; if (e.key === 'ArrowRight') { e.preventDefault(); move(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); } });
    let t; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    addEventListener('resize', update, { passive: true });
    update();
  });

  // Copy an address (for Waze, Google Maps, a taxi app)
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Скопійовано'; }
    catch { b.textContent = b.dataset.copy; }
    setTimeout(() => { b.textContent = label; }, 2200);
  }));

  // Article contents: open on wide screens, a collapsible list on phones; closes after a tap
  const toc = $('[data-toc]');
  if (toc) {
    const wide = window.matchMedia('(min-width: 1024px)');
    const sync = () => { toc.open = wide.matches; };
    sync(); wide.addEventListener('change', sync);
    $$('a', toc).forEach(a => a.addEventListener('click', () => { if (!wide.matches) toc.open = false; }));
  }

  /* ============ PHONE-ONLY FORMS: hero + callback card (backend to be connected) ============ */
  const LEAD_KEY = '1064-lead';
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  $$('[data-phone-form]').forEach((quick) => {
    const tel = quick.phone;
    const digits = () => tel.value.replace(/\D/g, '');
    // +380 XX XXX XXXX as you type; other formats are left alone
    const mask = () => {
      let d = digits();
      if (!d) { tel.value = ''; return; }
      if (d.startsWith('0')) d = '38' + d;
      if (d.startsWith('3800')) d = '380' + d.slice(4); // typed 050… after the +380 prefix
      if (!d.startsWith('380')) return;
      d = d.slice(0, 12);
      const parts = ['+' + d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 12)].filter(Boolean);
      tel.value = parts.join(' ');
    };
    tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+380 '; });
    tel.addEventListener('blur', () => { if (digits() === '380') tel.value = ''; });
    tel.addEventListener('input', (e) => {
      quick.classList.remove('is-invalid'); tel.removeAttribute('aria-invalid');
      if (e.inputType && e.inputType.startsWith('delete')) return;
      mask();
    });
    quick.addEventListener('submit', (e) => {
      e.preventDefault();
      if (quick.website.value) return; // honeypot filled → bot
      const d = digits(), n = d.length;
      if (d.startsWith('380') ? n !== 12 : (n < 10 || n > 12)) {
        quick.classList.add('is-invalid'); tel.setAttribute('aria-invalid', 'true'); tel.focus();
        return;
      }
      quick.classList.add('is-sent');
      quick.reset();
      store.set(LEAD_KEY, String(Date.now()));
      $('.quick__ok', quick).focus({ preventScroll: true });
    });
  });

  /* ============ CALLBACK WIDGET: phone button + card ============ */
  const cb = $('[data-callback]');
  if (cb) {
    const card = $('#cb-card', cb);
    const toggle = $('[data-cb-toggle]', cb);
    const DISMISS_KEY = '1064-cb-closed';
    let closeTimer;
    const isOpen = () => !card.hidden;
    const open = (byUser) => {
      clearTimeout(closeTimer);
      card.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => cb.classList.add('is-open')));
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Закрити форму зворотного дзвінка');
      // Focus the field only when the visitor asked for it, and never pop a phone keyboard unprompted
      if (byUser && matchMedia('(hover: hover)').matches) setTimeout(() => { const f = $('input[type=tel]', card); if (f && !$('form.is-sent', card)) f.focus(); }, 120);
    };
    const close = (remember) => {
      cb.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Замовити зворотний дзвінок');
      closeTimer = setTimeout(() => { card.hidden = true; }, 320);
      if (remember) store.set(DISMISS_KEY, String(Date.now()));
    };
    // Pages whose first screen already has a phone form: the button waits until that form is scrolled past
    const heroForm = $('[data-hero-form]');
    if (heroForm) {
      const tuck = () => cb.classList.toggle('is-tucked', heroForm.getBoundingClientRect().bottom > 0 && !isOpen());
      tuck(); addEventListener('scroll', tuck, { passive: true });
    }
    // Pages without their own booking form (cases, blog): «Записатись» opens this card instead of leaving the page
    if (!$('#contact-form')) {
      $$('.header .btn--cta, .mobile-menu .btn--block').forEach((a) => a.addEventListener('click', (e) => {
        e.preventDefault();
        if (header && header.classList.contains('menu-open') && burger) burger.click();
        cb.classList.remove('is-tucked');
        open(true);
      }));
    }
    toggle.addEventListener('click', () => (isOpen() ? close(true) : open(true)));
    $('[data-cb-close]', cb).addEventListener('click', () => { close(true); toggle.focus(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { close(true); toggle.focus(); } });
    document.addEventListener('pointerdown', (e) => { if (isOpen() && !cb.contains(e.target)) close(true); });

    // Gentle nudge: once, after 20 s and only when the visitor has scrolled past the first screen.
    // Skipped if they already left a number (30 days) or closed the card recently (3 days).
    const recent = (k, days) => { const t = +store.get(k); return t && Date.now() - t < days * 864e5; };
    if (!recent(LEAD_KEY, 30) && !recent(DISMISS_KEY, 3)) {
      let timeUp = false, scrolled = false, shown = false;
      const tryOpen = () => {
        if (shown || !timeUp || !scrolled || isOpen()) return;
        const busy = $('.header.menu-open') || $('dialog[open]') || (document.activeElement && document.activeElement.matches('input, textarea, select'));
        if (busy) return;
        shown = true; open(false);
      };
      setTimeout(() => { timeUp = true; tryOpen(); }, 20000);
      addEventListener('scroll', () => { if (scrollY > innerHeight * .9) { scrolled = true; tryOpen(); } }, { passive: true });
    }
  }

  /* ============ CONTACT FORM (backend to be connected) ============ */
  const form = $('#contact-form');
  if (form) {
    const file = $('input[type=file]', form);
    const fileLabel = $('[data-file-label]', form);
    file.addEventListener('change', () => {
      fileLabel.textContent = file.files.length ? `Фото: ${file.files.length} шт.` : 'Прикріпити фото';
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.website.value) return; // honeypot filled → bot
      const ok = form.name.value.trim().length > 1 && form.phone.value.replace(/\D/g, '').length >= 9;
      [form.name, form.phone].forEach(f => f.setAttribute('aria-invalid', String(!f.value.trim())));
      if (!ok) { (form.name.value.trim() ? form.phone : form.name).focus(); return; }
      form.classList.add('is-sent');
      form.reset();
      fileLabel.textContent = 'Прикріпити фото';
    });
  }

  /* ============ RESULTS PAGE: category filters + masonry ============ */
  const gallery = $('[data-results]');
  const filters = $('[data-filters]');
  if (gallery) {
    const items = $$('.result', gallery);
    items.forEach((it, i) => { it.dataset.i = i; }); // original order, kept for the lightbox
    const empty = $('[data-results-empty]');
    const apply = (cat, push) => {
      let shown = 0;
      items.forEach(it => {
        const on = cat === 'all' || it.dataset.cat === cat;
        it.hidden = !on; if (on) shown++;
      });
      if (filters) $$('[data-filter]', filters).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
      if (empty) {
        empty.hidden = shown > 0;
        const label = filters && $(`[data-filter="${cat}"]`, filters);
        if (label) $('[data-empty-cat]', empty).textContent = label.dataset.name || '';
      }
      if (push) history.replaceState(null, '', cat === 'all' ? location.pathname : `#${cat}`);
    };

    if (filters) {
      $$('[data-filter]', filters).forEach(b => b.addEventListener('click', () => {
        apply(b.dataset.filter, true);
        b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
        const top = gallery.closest('section').getBoundingClientRect().top + window.scrollY - 90;
        if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
      }));
    }
    const fromHash = location.hash.slice(1);
    apply(filters && $(`[data-filter="${fromHash}"]`, filters) ? fromHash : 'all', false);
  }

  /* ============ LIGHTBOX (results on home + results page) ============ */
  const triggers = $$('[data-lightbox]');
  if (triggers.length) {
    const box = document.createElement('dialog');
    box.className = 'lb';
    box.setAttribute('aria-label', 'Перегляд фото');
    box.innerHTML = `
      <div class="lb__stage"><img class="lb__img" alt=""></div>
      <div class="lb__bar">
        <p class="lb__cap"></p>
        <div class="lb__nav">
          <span class="lb__count"></span>
          <button class="lb__btn" type="button" data-lb-prev aria-label="Попереднє фото"><svg><use href="#i-left"/></svg></button>
          <button class="lb__btn" type="button" data-lb-next aria-label="Наступне фото"><svg><use href="#i-right"/></svg></button>
        </div>
      </div>
      <button class="lb__close" type="button" aria-label="Закрити"><svg viewBox="0 0 16 16"><path d="M3.5 3.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>`;
    document.body.appendChild(box);
    const img = $('.lb__img', box), cap = $('.lb__cap', box), count = $('.lb__count', box);
    let list = [], idx = 0;

    const show = (i) => {
      idx = (i + list.length) % list.length;
      const a = list[idx];
      img.classList.remove('is-ready');
      img.onload = () => img.classList.add('is-ready');
      img.src = a.getAttribute('href');
      img.alt = $('img', a)?.alt || '';
      if (img.complete) img.classList.add('is-ready');
      cap.innerHTML = '';
      if (a.dataset.meta) { const m = document.createElement('span'); m.className = 'lb__meta'; m.textContent = a.dataset.meta; cap.appendChild(m); }
      cap.appendChild(document.createTextNode(a.dataset.caption || ''));
      count.textContent = `${idx + 1} / ${list.length}`;
      [list[idx + 1], list[idx - 1]].forEach(n => { if (n) { const p = new Image(); p.src = n.getAttribute('href'); } });
    };
    const open = (a) => {
      const scope = a.closest('[data-gallery]') || document;
      const order = (x) => +(x.closest('.result')?.dataset.i ?? 0);
      list = $$('[data-lightbox]', scope).filter(x => !x.closest('[hidden]')).sort((x, y) => order(x) - order(y));
      box.showModal();
      document.body.style.overflow = 'hidden';
      show(list.indexOf(a));
    };
    const close = () => box.close();
    box.addEventListener('close', () => { document.body.style.overflow = ''; });

    triggers.forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); open(a); }));
    $('[data-lb-prev]', box).addEventListener('click', () => show(idx - 1));
    $('[data-lb-next]', box).addEventListener('click', () => show(idx + 1));
    $('.lb__close', box).addEventListener('click', close);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('lb__stage')) close(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let sx = 0, sy = 0;
    box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) show(idx + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) close(); // swipe down to close
    }, { passive: true });
  }
})();
