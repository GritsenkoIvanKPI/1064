// Homepage «Кейси та результати»: a carousel with every case from /keysy/ (same order as «Усі»).
// Run after adding cases to keysy/index.html:  node build/home-cases.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, keysy } from './lib.mjs';

const START = '        <!-- cases-carousel:start -->';
const END = '        <!-- cases-carousel:end -->';
const file = join(root, 'index.html');
let home = readFileSync(file, 'utf8');

const figs = [...keysy.matchAll(/ {12}<figure class="result"[\s\S]*?<\/figure>/g)].map((m) => m[0]
  .replace(/sizes="[^"]*"/, 'sizes="(min-width: 1100px) 300px, (min-width: 600px) 42vw, 80vw"')
  .replace(/^ {12}/gm, '              '));

const block = `${START}
        <div class="cases-slider" data-cases-slider>
          <div class="results-strip results-strip--carousel" data-gallery data-cases-track tabindex="0" aria-label="Кейси до і після: гортайте вбік">
${figs.join('\n')}
          </div>
          <div class="cases-slider__bar">
            <span class="cases-slider__count" data-cases-count aria-live="polite">1–4 / ${figs.length}</span>
            <div class="cases-slider__progress" aria-hidden="true"><span data-cases-progress></span></div>
            <div class="arrows">
              <button class="arrow" type="button" data-cases-prev aria-label="Попередні кейси"><svg><use href="#i-left"/></svg></button>
              <button class="arrow arrow--next" type="button" data-cases-next aria-label="Наступні кейси"><svg><use href="#i-right"/></svg></button>
            </div>
          </div>
        </div>
${END}`;

if (home.includes(START)) {
  home = home.slice(0, home.indexOf(START)) + block + home.slice(home.indexOf(END) + END.length);
} else {
  // First run: replace the old static strip inside the cases section
  const a = home.indexOf('        <div class="results-strip" data-gallery data-reveal>');
  const b = home.indexOf('\n        </div>\n      </div>\n    </section>', a);
  if (a < 0 || b < 0) throw new Error('Cases strip not found');
  home = home.slice(0, a) + block + home.slice(b + '\n        </div>'.length);
}
writeFileSync(file, home);
console.log('Homepage cases carousel:', figs.length, 'cases');
