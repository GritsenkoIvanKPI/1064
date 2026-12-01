// Builds /poslugy/<slug>/index.html from one template. Run from anywhere: node build/services.mjs
// Header, icons, form and footer are taken from index.html, so edits there reach these pages after a rebuild.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { SERVICES } from './services-data.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://1064.com.ua';
const home = readFileSync(join(root, 'index.html'), 'utf8');
const keysy = readFileSync(join(root, 'keysy/index.html'), 'utf8');
const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Missing: ' + a + ' … ' + b); return s.slice(i, j); };

// ── Typography: no short words at line ends, no lonely last word
const N = ' ', WJ = '⁠';
const SHORT = 'і|й|в|у|з|а|та|до|на|за|від|для|по|про|під|над|без|при|що|як|не|ні|чи|із|зі|об|о|але|або|же|хто|між|щоб|є|ми|просп\\.|вул\\.';
const shortRe = new RegExp(`(^|[\\s${N}«(])(${SHORT}) `, 'giu');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function typo(t, { glue = true } = {}) {
  t = t.replace(/(Центр\p{L}*) (10\/64)/gu, `$1${N}$2`).replace(/ULTRA REMOVER/g, `ULTRA${N}REMOVER`);
  t = t.replace(/ — /g, `${N}— `);
  for (let i = 0; i < 2; i++) t = t.replace(shortRe, `$1$2${N}`);
  t = t.replace(/(\d) (?=[\d₴°\p{L}])/gu, `$1${N}`).replace(/(\d)–(\d)/g, `$1${WJ}–${WJ}$2`);
  if (glue) {
    const m = t.match(/^(.*) (\S+)$/su);
    if (m) { const prev = m[1].split(' ').pop(); if (m[1].includes(' ') && (prev + m[2]).length <= 24) t = `${m[1]}${N}${m[2]}`; }
  }
  t = esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(?<![\p{L}/])([\p{L}\d]+-[\p{L}\d]+)(?![\p{L}])/gu, '<span class="nw">$1</span>');
  return t.replaceAll(N, '&nbsp;').replaceAll(WJ, '&#8288;');
}
const attr = (t) => esc(t).replace(/"/g, '&quot;');
const accent = ([a, b], block = false) => `${typo(a, { glue: false })} <span class="accent${block ? ' accent--block' : ''}">${typo(b, { glue: b.split(' ').length > 5 })}</span>`;
const plain = (t) => t.replace(/\*\*/g, '');
const absolutize = (s) => s
  .replace(/(src|href|poster)="(assets|images)\//g, '$1="/$2/')
  .replaceAll('href="favicon.svg"', 'href="/favicon.svg"');
const ARROW = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';
const IG = 'https://www.instagram.com/laser_1064/';
const GOOGLE = 'https://www.google.com/maps/search/?api=1&amp;query=%D0%A6%D0%B5%D0%BD%D1%82%D1%80+10%2F64';
const url = (s) => `/poslugy/${s.slug}/`;

// ── Shared chunks
const top = absolutize(between(home, '  <!-- Reusable icons -->', '  <main>'));
const contacts = absolutize(between(home, '    <!-- ============ CONTACTS ============ -->', '  </main>'));
const footer = absolutize(between(home, '  <!-- ============ FOOTER ============ -->', '  <script src="/assets/js/site.js"'));

// ── Sections
const header = (s) => {
  let h = top.replaceAll(`href="${url(s)}"`, `href="${url(s)}" aria-current="page"`);
  if (s.trauma) h = h.replace('<a class="btn btn--cta" href="#contacts">Записатися</a>', '<a class="btn btn--cta" href="#contact-form">Подати&nbsp;заявку</a>')
    .replace('href="#contacts">Записатися на&nbsp;консультацію</a>', 'href="#contact-form">Подати&nbsp;заявку</a>');
  return h;
};

const hero = (s) => `    <!-- ============ HERO ============ -->
    <section class="sv-hero" aria-labelledby="page-title">
      <div class="container sv-hero__grid">
        <div class="sv-hero__main">
          <nav class="crumbs" aria-label="Навігація">
            <ol>
              <li><a href="/">Головна</a></li>
              <li><a href="/#services">Послуги</a></li>
              <li><span aria-current="page">${typo(s.crumb || s.name, { glue: false })}</span></li>
            </ol>
          </nav>
          <h1 class="h1" id="page-title">${accent(s.h1, true)}</h1>
          <p class="lead">${typo(s.sub)}</p>
          <div class="sv-ctas">
            ${s.trauma
    ? `<a class="btn" href="#contact-form">Подати заявку ${ARROW}</a>
            <a class="link link--btn" href="#initiative">Про&nbsp;ініціативу</a>`
    : `<a class="btn" href="#contact-form">Записатися на&nbsp;консультацію ${ARROW}</a>
            <a class="link link--btn" href="#price">Дізнатися&nbsp;ціну</a>`}
          </div>
        </div>
        <div class="sv-hero__media">
          <!-- Placeholder photo: replace with a real one -->
          <img src="/images/${s.img}" alt="${attr(s.imgAlt)}" width="896" height="1200" fetchpriority="high">${s.price ? `
          <a class="sv-hero__price" href="#price"><b>${typo(s.price[0], { glue: false })}</b><span>${typo(s.price[1])}</span></a>` : ''}
        </div>
        <ul class="sv-facts">
${s.facts.map(([b, t]) => `          <li><b>${typo(b)}</b><span>${typo(t)}</span></li>`).join('\n')}
        </ul>
      </div>
    </section>
`;

const subnav = (s) => {
  const items = s.trauma
    ? [['what', 'Що це'], ['initiative', 'Ініціатива'], ['results', 'Результати'], ['faq', 'Запитання'], ['contacts', 'Подати заявку']]
    : [['methods', 'Методи'], ['process', 'Процедура'], ['results', 'Результати'], ['price', 'Ціна'], ['reviews', 'Відгуки'], ['faq', 'Запитання'], ['contacts', 'Запис']];
  return `
    <!-- ============ IN-PAGE NAVIGATION ============ -->
    <nav class="filters subnav" aria-label="Розділи сторінки" data-subnav>
      <div class="container">
        <div class="filters__list">
${items.map(([id, t]) => `          <a class="filter" href="#${id}">${typo(t, { glue: false })}</a>`).join('\n')}
        </div>
      </div>
    </nav>
`;
};

const head = (id, h2, lead) => `        <div class="head">
          <div data-reveal><h2 class="h2" id="${id}">${accent(h2)}</h2></div>${lead ? `
          <div class="head__aside" data-reveal><p class="lead">${typo(lead)}</p></div>` : ''}
        </div>
`;

const ICON = {
  laser: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4v17M24 33v11M4 27h13M31 27h13M10.5 13.5l8 8M37.5 13.5l-8 8M12 39l6.5-6.5M36 39l-6.5-6.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="24" cy="27" r="3.5" fill="currentColor"/></svg>',
  remover: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5c7 9 12 15 12 23a12 12 0 01-24 0c0-8 5-14 12-23z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M18 29a6 6 0 006 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
};
const METHOD = { laser: 'Лазер', remover: 'Ремувер', both: 'Лазер і ремувер' };
const picker = (p) => {
  if (!p) return '';
  const [, , m0, t0] = p.opts[0];
  return `
        <div class="picker" data-picker data-reveal>
          <div class="picker__pick">
            <p class="picker__title">${typo(p.title)}</p>
            <p class="picker__sub">${typo(p.sub)}</p>
            <div class="picker__opts" role="group" aria-label="${attr(p.title)}">
${p.opts.map(([c, name, m, t], i) => `              <button class="picker__opt" type="button" aria-pressed="${i === 0}" data-method="${m}" data-name="${METHOD[m]}" data-text="${attr(t)}"><i class="dot dot--${c}" aria-hidden="true"></i>${typo(name)}</button>`).join('\n')}
            </div>
          </div>
          <div class="picker__out is-${m0}" data-picker-out>
            <div class="picker__scale" aria-hidden="true"><span>Лазер</span><i></i><span>Ремувер</span></div>
            <div aria-live="polite">
              <p class="picker__method" data-picker-name>${METHOD[m0]}</p>
              <p class="picker__text" data-picker-text>${typo(t0)}</p>
            </div>
            <p class="picker__note">${typo('Це орієнтир. Остаточний метод фахівець визначає на огляді.')}</p>
            <a class="btn btn--brand" href="#contact-form">Уточнити за&nbsp;фото ${ARROW}</a>
          </div>
        </div>`;
};

const methods = (s) => `
    <!-- ============ METHODS ============ -->
    <section class="section sv-section" id="methods" aria-labelledby="methods-title">
      <div class="container">
        <div class="sv-intro">
          <h2 class="h2" id="methods-title" data-reveal>${accent(s.methods.h2, true)}</h2>
          <p class="sv-intro__text" data-reveal>${typo(s.methods.intro)}</p>
        </div>
        <div class="duo">
${['laser', 'remover'].map((k) => { const [t, text, best] = s.methods[k]; return `          <article class="duo__card" data-reveal>
            <span class="duo__icon">${ICON[k]}</span>
            <h3 class="duo__title">${typo(t)}</h3>
            <p class="duo__text">${typo(text)}</p>
            <p class="duo__best"><b>Коли обираємо</b>${typo(best)}</p>
          </article>`; }).join('\n')}
        </div>${picker(s.picker)}
      </div>
    </section>
`;

const processSec = (s) => `
    <!-- ============ PROCESS & RECOVERY ============ -->
    <section class="section sv-section" id="process" aria-label="Як проходить процедура та відновлення">
      <div class="container">
        <div class="sv-process">
          <p class="sv-sub" data-reveal>${typo('Як проходить процедура', { glue: false })}</p>
          <ol class="sv-steps">
${s.process.map(([t, d], i) => `            <li class="pillar" data-reveal><span class="pillar__num">0${i + 1}</span><p class="pillar__title">${typo(t)}</p><p class="pillar__text">${typo(d)}</p></li>`).join('\n')}
          </ol>
          <p class="sv-prep" data-reveal><b>Підготовка.</b> ${typo(s.prep)}</p>
          <p class="sv-sub" data-reveal>Відновлення</p>
          <div class="heal">
${[['laser', 'Після лазера'], ['remover', 'Після ремувера']].map(([k, t]) => `            <div class="heal__col" data-reveal>
              <p class="heal__title">${typo(t)}</p>
              <ol class="heal__list">
${s.recovery[k].map(([a, b]) => `                <li><b>${typo(a)}</b><span>${typo(b)}</span></li>`).join('\n')}
              </ol>
            </div>`).join('\n')}
          </div>
        </div>
      </div>
    </section>
`;

const cta = (s) => `
    <!-- ============ CTA ============ -->
    <section class="container cta-section" aria-label="Оцінка за фото">
      <div class="cta-strip grain" data-reveal>
        <img class="cta-strip__mark" src="/assets/logo-mark.svg" alt="" aria-hidden="true">
        <div class="cta-strip__inner on-dark">
          <div><p class="cta-strip__title">${accent(s.cta, true)}</p></div>
          <div class="cta-strip__side">
            <p>${typo('Фахівець оцінить пігмент, підкаже метод, орієнтовну кількість процедур і вартість — ще до візиту.')}</p>
            <div class="cta-strip__btns">
              <a class="btn btn--brand" href="#contact-form">Надіслати фото ${ARROW}</a>
              <a class="btn btn--glass" href="${IG}" target="_blank" rel="noopener">Написати в&nbsp;Instagram</a>
            </div>
          </div>
        </div>
      </div>
    </section>
`;

const realCard = (n) => {
  const k = `brovy-${String(n).padStart(2, '0')}-640`;
  const fig = [...keysy.matchAll(/<figure class="result"[\s\S]*?<\/figure>/g)].map((m) => m[0]).find((f) => f.includes(k));
  if (!fig) throw new Error('No case ' + n);
  return fig.replace(/sizes="[^"]*"/, 'sizes="(min-width: 1100px) 24vw, (min-width: 600px) 46vw, 80vw"');
};
const phCard = ([t, d]) => `          <figure class="result result--ph">
            <div class="result__media"><!-- Placeholder: real before/after photo --><img class="result__mark" src="/assets/logo-mark.svg" alt="" width="122" height="104" loading="lazy"><span>Фото до&nbsp;і&nbsp;після додамо&nbsp;незабаром</span></div>
            <figcaption class="result__cap"><span class="result__meta">${typo(t)}</span><span class="result__text">${typo(d)}</span></figcaption>
          </figure>`;
const cases = (s) => `
    <!-- ============ CASES ============ -->
    <section class="section sv-section" id="results" aria-labelledby="results-title">
      <div class="container">
        <div class="head">
          <div data-reveal><h2 class="h2" id="results-title">${accent(s.cases.h2, true)}</h2></div>
          <div class="head__aside" data-reveal>
            <p class="lead">${typo(s.cases.lead)}</p>${s.trauma ? '' : `
            <a class="link link--btn" href="/keysy/${s.cases.real ? '#' + s.cat : ''}">${s.cases.real ? 'Усі кейси брів' : 'Усі&nbsp;кейси'}</a>`}
          </div>
        </div>
        <div class="results-strip${s.cases.ph?.length === 3 ? ' results-strip--3' : ''}" data-gallery data-reveal>
${s.cases.real ? s.cases.real.map(realCard).map((c) => '          ' + c).join('\n') : s.cases.ph.map(phCard).join('\n')}
        </div>
      </div>
    </section>
`;

const price = (s) => `
    <!-- ============ PRICE ============ -->
    <section class="section sv-section" id="price" aria-labelledby="price-title">
      <div class="container">
        <div class="price" data-reveal>
          <div class="price__info">
            <h2 class="h2" id="price-title">${accent(s.prices.h2, true)}</h2>
${s.prices.text.map((t) => `            <p>${typo(t)}</p>`).join('\n')}
            <p class="price__label">${typo('Що впливає на вартість курсу')}</p>
            <ul class="price__factors">
${s.prices.factors.map((f) => `              <li>${typo(f)}</li>`).join('\n')}
            </ul>
          </div>
          <div class="price__card">
            <table class="price__table">
              <caption>${typo(s.prices.caption)}</caption>
              <tbody>
${s.prices.rows.map(([a, b, c]) => `                <tr><th scope="row">${typo(a)}${b ? `<small>${typo(b)}</small>` : ''}</th><td>${typo(c, { glue: false })}</td></tr>`).join('\n')}
              </tbody>
            </table>
            <p class="price__note">${typo('Спосіб видалення та найкращий протокол визначає фахівець під час процедури.')}</p>
            <a class="btn btn--block" href="#contact-form">Дізнатися вартість ${ARROW}</a>
          </div>
        </div>
      </div>
    </section>
`;

const cta2 = () => `
    <!-- ============ CTA 2 ============ -->
    <section class="container cta-section" aria-label="Зв'язок із центром">
      <div class="call" data-reveal>
        <p class="call__title">${typo('Зручніше поговорити? Зателефонуйте, і ми відповімо на запитання про вашу ситуацію.')}</p>
        <div class="call__side">
          <a class="contact__big" href="tel:+380675400785">+380&nbsp;67&nbsp;540&nbsp;0785</a>
          <a class="btn btn--ghost" href="${IG}" target="_blank" rel="noopener">Написати в&nbsp;Instagram</a>
        </div>
      </div>
    </section>
`;

const MARK = '<svg class="quote__mark" viewBox="0 0 52 40" aria-hidden="true"><path fill="currentColor" d="M0 40V25.6C0 11.7 6.6 3.2 19.7 0l2.1 5.2C15.1 7.6 11.6 12 11.2 18.4H21V40H0zm30.5 0V25.6C30.5 11.7 37.1 3.2 50.2 0l1.8 5.2c-6.7 2.4-10.2 6.8-10.6 13.2h9.8V40H30.5z"/></svg>';
const reviews = (s) => `
    <!-- ============ REVIEWS ============ -->
    <!-- Placeholder: add real reviews (Google Maps${s.trauma ? ' or first-hand, with consent' : ''}). Do not invent any. -->
    <section class="section sv-section reviews" id="reviews" aria-labelledby="reviews-title">
      <div class="container">
        <div class="reviews__box" data-reveal>
          <div class="reviews__head"><div>
            <h2 class="h2" id="reviews-title">${accent(s.reviewsH2 || ['Відгуки', 'клієнтів'])}</h2>
            <p>${typo(s.reviewsSub)}</p>
          </div></div>
          <div class="quote quote--ph">
            ${MARK}
            <p class="quote__text">${typo(s.reviewsPh || `Тут з’являться відгуки клієнтів із Google Карт про видалення ${s.gen}.`)}</p>${s.trauma ? '' : `
            <div class="quote__foot"><a class="link link--btn" href="${GOOGLE}" target="_blank" rel="noopener">Читати відгуки на&nbsp;Google</a></div>`}
          </div>
        </div>
      </div>
    </section>
`;

const seo = (s) => `
    <!-- ============ SEO ============ -->
    <section class="section seo" aria-labelledby="seo-title">
      <div class="container seo__grid">
        <div class="seo__head" data-reveal><h2 class="h2" id="seo-title">${accent(s.seo.h2, true)}</h2></div>
        <div class="seo__text" data-reveal>
          <div class="seo__lead">
            <p>${typo(s.seo.p[0])}</p>
          </div>
          <div class="seo__more" id="seo-more">
${s.seo.p.slice(1).map((t) => `            <p>${typo(t)}</p>`).join('\n')}
          </div>
          <button class="btn btn--ghost seo__toggle" type="button" aria-expanded="false" aria-controls="seo-more"><span data-label>Детальніше</span> <svg class="ico" aria-hidden="true"><use href="#i-right"/></svg></button>
        </div>
      </div>
    </section>
`;

const faq = (s) => `
    <!-- ============ FAQ ============ -->
    <section class="section faq sv-section" id="faq" aria-labelledby="faq-title">
      <div class="container">
${head('faq-title', ['Часті', 'запитання'], s.faqLead)}
        <div class="faq__list" data-accordion data-reveal>
${s.faq.map(([q, a], i) => `          <div class="qa">
            <button class="qa__btn" type="button" aria-expanded="false" aria-controls="f${i + 1}" id="f${i + 1}-b"><h3 class="qa__q">${typo(q)}</h3><span class="step__plus" aria-hidden="true"></span></button>
            <div class="qa__panel" id="f${i + 1}" role="region" aria-labelledby="f${i + 1}-b"><div><p>${typo(a)}</p></div></div>
          </div>`).join('\n')}
        </div>
      </div>
    </section>
`;

const related = (s) => s.trauma ? '' : `
    <!-- ============ OTHER SERVICES ============ -->
    <section class="section sv-section" aria-label="Інші послуги центру">
      <div class="container">
        <p class="sv-sub" data-reveal>Інші&nbsp;послуги</p>
        <ul class="others" data-reveal>
${SERVICES.filter((x) => x !== s).map((x) => `          <li><a class="other" href="${url(x)}">
            <img src="/images/${x.img}" alt="" width="72" height="90" loading="lazy">
            <span><b>${typo(x.name)}</b><small>${x.trauma ? 'Безоплатно' : typo(x.price[0], { glue: false })}</small></span>
            <svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>
          </a></li>`).join('\n')}
        </ul>
      </div>
    </section>
`;

const contactSec = (s) => {
  const swap = (str, re, to) => { if (!re.test(str)) throw new Error('contacts: ' + re); return str.replace(re, to); };
  let c = contacts;
  c = swap(c, /(<h2 class="h2" id="contacts-title">)[\s\S]*?(<\/h2>\s*)<p>[\s\S]*?<\/p>/, `$1${accent(s.contactH2, true)}$2<p>${typo(s.contactText)}</p>`);
  c = swap(c, /placeholder="Що хочете видалити, місто, зручний час"/, `placeholder="${attr(s.msg)}"`);
  c = swap(c, /(<form class="form"[^>]*>)/, `$1\n            <input type="hidden" name="service" value="${attr(s.name)}">`);
  c = swap(c, /<p class="form__note">[\s\S]*?<\/p>/, `<p class="form__note">${typo(s.trauma ? 'Безоплатна допомога постраждалим від вибухів.' : 'Спершу — консультація. Відповімо протягом робочого дня.')}</p>\n            <p class="form__topic">${typo('Звернення:', { glue: false })} <b>${typo(s.name)}</b></p>`);
  if (s.trauma) {
    c = swap(c, /Залишити заявку <svg/, 'Подати заявку <svg');
    c = swap(c, /Надіслати заявку <svg/, 'Подати заявку <svg');
    c = swap(c, /<p class="form__title">[\s\S]*?<\/p>/, '<p class="form__title">Подати&nbsp;заявку</p>');
  }
  return '\n' + c;
};

// ── Trauma-only sections
const pair = (a, b) => `        <div class="duo duo--text">
${[a, b].map(([t, d]) => `          <article class="duo__card" data-reveal>
            <h3 class="duo__title">${typo(t)}</h3>
            <p class="duo__text">${typo(d)}</p>
          </article>`).join('\n')}
        </div>`;
const what = (s) => `
    <!-- ============ WHAT IT IS ============ -->
    <section class="section sv-section" id="what" aria-labelledby="what-title">
      <div class="container">
        <div class="sv-intro">
          <h2 class="h2" id="what-title" data-reveal>${accent(s.what.h2, true)}</h2>
          <p class="sv-intro__text" data-reveal>${typo(s.what.intro)}</p>
        </div>
${pair(s.what.a, s.what.b)}
      </div>
    </section>
`;
const initiative = (s) => { const [id, t, d] = s.init.video; return `
    <!-- ============ INITIATIVE ============ -->
    <section class="section section--dark sv-dark grain" id="initiative" aria-labelledby="init-title">
      <div class="container on-dark">
        <div class="sv-intro">
          <h2 class="h2" id="init-title" data-reveal>${accent(s.init.h2, true)}</h2>
          <p class="sv-intro__text" data-reveal>${typo(s.init.intro)}</p>
        </div>
        <figure class="video" data-reveal>
          <!-- YouTube loads only after a click -->
          <a class="video__frame" href="https://youtu.be/${id}" data-video="${id}" target="_blank" rel="noopener" aria-label="Дивитися відео: ${attr(t)}">
            <img src="/images/video-stb.jpg" alt="${attr(d)}" width="1280" height="720" loading="lazy">
            <span class="video__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
          </a>
          <figcaption><b>${typo(t)}</b>${typo(d)}</figcaption>
        </figure>
${pair(s.init.a, s.init.b)}
      </div>
    </section>
`; };

// ── Head
const jsonld = (s) => JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Service', name: plain(s.h1.join(' ')), serviceType: s.name, description: s.desc, url: SITE + url(s),
      provider: { '@type': 'MedicalBusiness', '@id': SITE + '/#org', name: 'Центр 10/64', telephone: '+380675400785', url: SITE + '/' },
      areaServed: s.trauma ? { '@type': 'Country', name: 'Україна' } : ['Львів', 'Харків'].map((n) => ({ '@type': 'City', name: n })),
      ...(s.trauma ? {} : { offers: { '@type': 'AggregateOffer', priceCurrency: 'UAH', lowPrice: s.from, ...(s.prices.rows.length > 1 ? { highPrice: 1800 } : {}) } }) },
    { '@type': 'BreadcrumbList', itemListElement: [['Головна', '/'], [s.name, url(s)]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) },
    { '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
}, null, 2).replace(/</g, '\\u003c');

const page = (s) => `<!doctype html>
<html lang="uk">
<!-- Generated by build/services.mjs — edit build/services-data.mjs and rebuild -->
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(s.title)}</title>
  <meta name="description" content="${attr(s.desc)}">
  <link rel="canonical" href="${SITE}${url(s)}">
  <meta name="theme-color" content="#F7F4EE">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">

  <meta property="og:type" content="website">
  <meta property="og:locale" content="uk_UA">
  <meta property="og:site_name" content="Центр 10/64">
  <meta property="og:title" content="${attr(s.title)}">
  <meta property="og:description" content="${attr(s.desc)}">
  <meta property="og:image" content="${SITE}/images/${s.img}">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/site.css">

  <script type="application/ld+json">
${jsonld(s)}
  </script>
</head>
<body class="page-light page-service${s.trauma ? ' page-trauma' : ''}">

${header(s)}  <main>
${hero(s)}${subnav(s)}${s.trauma
    ? what(s) + initiative(s) + cases(s) + reviews(s) + seo(s) + faq(s)
    : methods(s) + processSec(s) + cta(s) + cases(s) + price(s) + cta2(s) + reviews(s) + seo(s) + faq(s) + related(s)}${contactSec(s)}  </main>

${footer}  <script src="/assets/js/site.js" defer></script>
</body>
</html>
`;

// Word count of the copy (spec limits), UI labels and contacts excluded
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const count = (s) => {
  const parts = [s.h1.join(' '), s.sub];
  if (s.trauma) parts.push(s.what.h2.join(' '), s.what.intro, ...s.what.a, ...s.what.b, s.init.h2.join(' '), s.init.intro, ...s.init.a, ...s.init.b, ...s.init.video.slice(1));
  else parts.push(s.methods.h2.join(' '), s.methods.intro, ...s.methods.laser, ...s.methods.remover, ...s.process.flat(), s.prep, ...s.recovery.laser.flat(), ...s.recovery.remover.flat(), s.prices.h2.join(' '), ...s.prices.text, ...s.cta);
  parts.push(s.cases.h2.join(' '), s.cases.lead, ...(s.cases.ph || []).flat(), s.reviewsSub, s.seo.h2.join(' '), ...s.seo.p, ...s.faq.flat(), s.contactH2.join(' '), s.contactText);
  return { total: words(parts.join(' ')), seo: words(s.seo.p.join(' ')), a: words((s.methods?.laser || s.what.a)[1]), b: words((s.methods?.remover || s.what.b)[1]), init: s.init ? [words(s.init.a[1]), words(s.init.b[1])] : '' };
};

for (const s of SERVICES) {
  const dir = join(root, 'poslugy', s.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(s));
  console.log(s.slug, JSON.stringify(count(s)));
}
