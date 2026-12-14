// Shared helpers for the page generators (services, blog, about, contacts).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const root = fileURLToPath(new URL('..', import.meta.url));
export const SITE = 'https://1064.com.ua';
export const home = readFileSync(join(root, 'index.html'), 'utf8');
export const keysy = readFileSync(join(root, 'keysy/index.html'), 'utf8');
export const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Missing: ' + a + ' … ' + b); return s.slice(i, j); };

// ── Typography: no short words at line ends, no lonely last word
const N = ' ', WJ = '⁠';
const SHORT = 'і|й|в|у|з|а|та|до|на|за|від|для|по|про|під|над|без|при|що|як|не|ні|чи|із|зі|об|о|але|або|же|хто|між|щоб|є|ми|просп\\.|вул\\.';
const shortRe = new RegExp(`(^|[\\s${N}«(])(${SHORT}) `, 'giu');
export const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function typo(t, { glue = true } = {}) {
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
// Links in copy: [text](url). Internal → same tab; external → new tab. Kept out of the typography pass so URLs stay intact.
export const unlink = (t) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
export const rich = (t, opts) => {
  const links = [];
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, a, u) => { links.push([a, u]); return `\u0001${links.length - 1}\u0001`; });
  const h = typo(t, opts);
  return h.replace(/\u0001(\d+)\u0001/g, (_, i) => {
    const [a, u] = links[i];
    const ext = /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
    return `<a class="inline-link" href="${u}"${ext}>${typo(a, { glue: false })}</a>`;
  });
};
export const attr = (t) => esc(t).replace(/"/g, '&quot;');
export const accent = ([a, b], block = false) => `${typo(a, { glue: false })} <span class="accent${block ? ' accent--block' : ''}">${typo(b, { glue: b.split(' ').length > 5 })}</span>`;
export const plain = (t) => t.replace(/\*\*/g, '');
export const absolutize = (s) => s
  .replace(/(src|href|poster)="(assets|images)\//g, '$1="/$2/')
  .replaceAll('href="favicon.svg"', 'href="/favicon.svg"');
export const ARROW = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';

// Cases carousel (homepage + service pages). figs: <figure class="result"> strings from /keysy/ (12-space indent).
// Behaviour: site.js [data-cases-slider]. pad = indent of the slider wrapper.
export const casesSlider = (figs, { label = 'Кейси до і після: гортайте вбік', pad = '        ' } = {}) => {
  const items = figs.map((f) => f
    .replace(/sizes="[^"]*"/, 'sizes="(min-width: 1100px) 300px, (min-width: 600px) 42vw, 80vw"')
    .replace(/^ {12}/gm, pad + '    ')).join('\n');
  return `${pad}<div class="cases-slider" data-cases-slider>
${pad}  <div class="results-strip results-strip--carousel" data-gallery data-cases-track tabindex="0" aria-label="${label}">
${items}
${pad}  </div>
${pad}  <div class="cases-slider__bar">
${pad}    <span class="cases-slider__count" data-cases-count aria-live="polite">1–${Math.min(4, figs.length)} / ${figs.length}</span>
${pad}    <div class="cases-slider__progress" aria-hidden="true"><span data-cases-progress></span></div>
${pad}    <div class="arrows">
${pad}      <button class="arrow" type="button" data-cases-prev aria-label="Попередні кейси"><svg><use href="#i-left"/></svg></button>
${pad}      <button class="arrow arrow--next" type="button" data-cases-next aria-label="Наступні кейси"><svg><use href="#i-right"/></svg></button>
${pad}    </div>
${pad}  </div>
${pad}</div>`;
};
export const keysyFigs = () => [...keysy.matchAll(/ {12}<figure class="result"[\s\S]*?<\/figure>/g)].map((m) => m[0]);

// One-field phone form (hero, CTA blocks). Behaviour lives in site.js ([data-phone-form]).
export const phoneForm = ({ id, label, btn = '<span class="lbl">Записатись<span class="lbl-long"> на&nbsp;прийом</span></span>', cls = '', hero = false, pad = '' }) => `${pad}<form class="quick ${cls}" action="#" method="post" novalidate data-phone-form${hero ? ' data-hero-form' : ''}>
${pad}  <label class="quick__label" for="${id}">${label}</label>
${pad}  <div class="quick__row">
${pad}    <input id="${id}" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+380 __ ___ ____" maxlength="19" required aria-describedby="${id}-err">
${pad}    <button class="btn quick__btn" type="submit">${btn} ${ARROW}</button>
${pad}  </div>
${pad}  <div class="hp" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
${pad}  <p class="quick__err" id="${id}-err">Перевірте номер, наприклад: +380&nbsp;50&nbsp;123&nbsp;4567</p>
${pad}  <p class="quick__ok" role="status" tabindex="-1"><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Дякуємо! Адміністратор зателефонує вам найближчим&nbsp;часом.</span></p>
${pad}</form>`;
export const IG = 'https://www.instagram.com/laser_1064/';
export const FB = 'https://www.facebook.com/share/1GKnPqbqLh/';
// Google Maps reviews per city (Lviv: search link until the direct place link is provided)
export const GOOGLE_KH = 'https://maps.app.goo.gl/ZyU4VFhyXE9fMc8v9';
export const GOOGLE_LV = 'https://www.google.com/maps/search/?api=1&amp;query=%D0%A6%D0%B5%D0%BD%D1%82%D1%80+10%2F64+%D0%9B%D1%8C%D0%B2%D1%96%D0%B2+%D0%A7%D0%BE%D1%80%D0%BD%D0%BE%D0%B2%D0%BE%D0%BB%D0%B0+67%D0%B2';
export const GOOGLE = 'https://www.google.com/maps/search/?api=1&amp;query=%D0%A6%D0%B5%D0%BD%D1%82%D1%80+10%2F64';
// ── Shared chunks
export const top = absolutize(between(home, '  <!-- Reusable icons -->', '  <main>'));
export const contacts = absolutize(between(home, '    <!-- ============ CONTACTS ============ -->', '  </main>'));
export const footer = absolutize(between(home, '  <!-- ============ FOOTER ============ -->', '  <script src="/assets/js/site.js"'));

export const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
export const write = (rel, html) => { const dir = join(root, rel); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'index.html'), html); };
export const join2 = join;
