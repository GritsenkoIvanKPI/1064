// Homepage «Кейси та результати»: a carousel with every case from /keysy/ (same order as «Усі»).
// Run after adding cases to keysy/index.html:  node build/home-cases.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, casesSlider, keysyFigs } from './lib.mjs';

const START = '        <!-- cases-carousel:start -->';
const END = '        <!-- cases-carousel:end -->';
const file = join(root, 'index.html');
let home = readFileSync(file, 'utf8');

const figs = keysyFigs();
const block = `${START}
${casesSlider(figs)}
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
