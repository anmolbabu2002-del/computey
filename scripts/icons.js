/**
 * Draws the app icon, adaptive icon layers, splash image and favicon from one face.
 * Needs a Chromium that Playwright can find; the PNGs are committed, so you only run this to change the design.
 *   node scripts/icons.js
 */
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '../assets');

const B = '#FF9DBB', BD = '#F27A9F', BL = '#FFC6D8', GI = '#E8447A', GL = '#FF7FA8', EY = '#3A1526';
/** One feathery gill; the same drawing as in src/ui/Mascot.tsx. */
const gill = (x, y, r, k, flip) => `<g transform="translate(${flip ? 140 - x : x} ${y - 6})${flip ? '' : ' scale(-1 1)'} rotate(${r}) scale(${k})"><path d="M0 7C8 9 15 8 21 2 26-3 31-5 35-4c-1 5-5 9-10 11C17 12 8 14 0 12z" fill="${GI}"/>${[[9, 1, 5.5], [16, -3, 6], [23, -7, 5.6], [30, -8, 4.6]].map(([a, b, q]) => `<circle cx="${a}" cy="${b}" r="${q}" fill="${GL}"/>`).join('')}<path d="M2 9C12 11 20 7 29-2" stroke="${GI}" stroke-width="4.5" stroke-linecap="round" fill="none"/></g>`;
const gills = [[30, 58, -42], [23, 74, -10], [28, 92, 18]].flatMap(([x, y, r], i) => [gill(x, y, r, i === 1 ? 1.02 : .9, false), gill(x, y, r, i === 1 ? 1.02 : .9, true)]).join('');
const eye = x => `<circle cx="${x}" cy="75" r="9.4" fill="${EY}"/><circle cx="${x + 2.8}" cy="71.4" r="3.5" fill="#fff"/><circle cx="${x - 2.8}" cy="78.600" r="1.6" fill="#fff" opacity=".8"/>`;
/** Axi's face in the mascot's own coordinates, centred on 70,75 and about 140 wide. */
const face = `${gills}<path d="M70 38c30 0 52 14 52 39s-22 40-52 40S18 102 18 77s22-39 52-39z" fill="${BD}"/><path d="M70 36c30 0 52 14 52 39 0 24-22 38.500-52 38.500S18 99 18 75c0-25 22-39 52-39z" fill="${B}"/>
  <path d="M33 56c5-7 13-11 23-12.500" stroke="${BL}" stroke-width="6" stroke-linecap="round" fill="none"/>${[[62, 47, 2.6], [71, 44, 3.2], [80, 48, 2.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BD}" opacity=".75"/>`).join('')}
  ${eye(44)}${eye(96)}<path d="M52 87h36c0 13-8 19-18 19s-18-6-18-19z" fill="${EY}"/><path d="M59 100c5-5 17-5 22 0-5 7.500-17 7.500-22 0z" fill="#FF6E8F"/>
  <ellipse cx="33" cy="89" rx="7" ry="4.600" fill="#FF5E92" opacity=".5"/><ellipse cx="107" cy="89" rx="7" ry="4.600" fill="#FF5E92" opacity=".5"/>`;
const mono = `<g fill="#fff">${[[30, 58, -42], [23, 74, -10], [28, 92, 18]].flatMap(([x, y, r]) => [0, 1].map(f => `<g transform="translate(${f ? 140 - x : x} ${y - 6})${f ? '' : ' scale(-1 1)'} rotate(${r})"><rect x="0" y="-1" width="33" height="13" rx="6.5"/></g>`)).join('')}<path fill-rule="evenodd" d="M70 36c30 0 52 14 52 39 0 24-22 38.500-52 38.500S18 99 18 75c0-25 22-39 52-39zM44 65.600a9.400 9.400 0 1 0 .1 0zM96 65.600a9.400 9.400 0 1 0 .1 0zM52 87c0 13 8 19 18 19s18-6 18-19z"/></g>`;
const shell = `<defs><linearGradient id="g" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#8E63F5"/><stop offset="1" stop-color="#5A2FC2"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>`;
/** Little dots that thin out, like a falling loss curve. */
const dots = [[10, 14, 3.4, '#FFD84A'], [23, 9, 2.2, '#8CF0E0'], [88, 13, 2.8, '#FF8FB4'], [79, 7, 1.8, '#FFD84A'], [9, 88, 2.4, '#FF8FB4'], [90, 89, 3.2, '#8CF0E0'], [50, 6, 1.6, '#fff'], [20, 94, 1.7, '#fff']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".9"/>`).join('');
const at = (inner, k, dy = 0) => `<g transform="translate(50 ${50 + dy}) scale(${k}) translate(-70 -76)">${inner}</g>`;

const FILES = {
  'icon.png': [1024, shell + dots + at(face, .57, 1)],
  'android-icon-background.png': [512, shell],
  'android-icon-foreground.png': [512, at(face, .43)],
  'android-icon-monochrome.png': [432, at(mono, .43)],
  'splash-icon.png': [1024, at(face, .57)],
  'favicon.png': [48, `<defs><clipPath id="c"><rect width="100" height="100" rx="24"/></clipPath></defs><g clip-path="url(#c)">${shell}${at(face, .62)}</g>`],
};

(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [name, [px, body]] of Object.entries(FILES)) {
    await p.setViewportSize({ width: px, height: px });
    await p.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 100 100">${body}</svg>`);
    await p.screenshot({ path: path.join(OUT, name), omitBackground: true });
    console.log(name, px);
  }
  await b.close();
})();
