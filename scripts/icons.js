/**
 * Draws the app icon, adaptive icon layers, splash image and favicon from one face.
 * Needs a Chromium that Playwright can find; the PNGs are committed, so you only run this to change the design.
 *   node scripts/icons.js
 */
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '../assets');

/** Computey's face in a 0..100 box, centred on 50,50. */
const face = `
  <rect x="5" y="15.500" width="90" height="70" rx="22" fill="#0B8C80" opacity=".55"/>
  <rect x="5" y="12" width="90" height="70" rx="22" fill="#0E2733"/>
  <path d="M17 26c2.500-4 7-6 12-6h13" stroke="#fff" stroke-width="3.600" stroke-linecap="round" fill="none" opacity=".16"/>
  <ellipse cx="32" cy="41" rx="8.200" ry="10.400" fill="#8CFFE9"/><circle cx="35" cy="36.800" r="3" fill="#fff"/>
  <ellipse cx="68" cy="41" rx="8.200" ry="10.400" fill="#8CFFE9"/><circle cx="71" cy="36.800" r="3" fill="#fff"/>
  <path d="M36 58c3 9.500 25 9.500 28 0z" fill="#8CFFE9" stroke="#8CFFE9" stroke-width="4.400" stroke-linejoin="round"/>
  <path d="M44 63.600c2.500-2.200 9.500-2.200 12 0-2.600 2.700-9.400 2.700-12 0z" fill="#FF7FA5"/>
  <ellipse cx="17.500" cy="56" rx="5.600" ry="3.900" fill="#FF7FA5" opacity=".75"/>
  <ellipse cx="82.500" cy="56" rx="5.600" ry="3.900" fill="#FF7FA5" opacity=".75"/>`;
const lights = `<rect x="33" y="90" width="22" height="4.400" rx="2.200" fill="#0F9F90"/><circle cx="62.500" cy="92.200" r="2.700" fill="#FFC21A"/><circle cx="70.500" cy="92.200" r="2.700" fill="#FF8FB4"/>`;
const mono = `<path fill-rule="evenodd" fill="#fff" d="M27 12h46a22 22 0 0 1 22 22v26a22 22 0 0 1-22 22H27A22 22 0 0 1 5 60V34a22 22 0 0 1 22-22zM32 30.600c-4.500 0-8.200 4.700-8.200 10.400S27.500 51.400 32 51.400 40.200 46.700 40.200 41 36.500 30.600 32 30.600zM68 30.600c-4.500 0-8.200 4.700-8.200 10.400S63.500 51.400 68 51.400 76.200 46.700 76.200 41 72.500 30.600 68 30.600zM34 57c3.500 13 28.500 13 32 0z"/>`;
const shell = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35DCC9"/><stop offset="1" stop-color="#16B8A6"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>`;
const glow = `<path d="M12 9c4-2.600 9-3.400 15-3.400h20" stroke="#A9F5EA" stroke-width="3" stroke-linecap="round" fill="none" opacity=".85"/>`;
const at = (inner, k, dy = 0) => `<g transform="translate(50 ${50 + dy}) scale(${k}) translate(-50 -47)">${inner}</g>`;

const FILES = {
  'icon.png': [1024, shell + glow + at(face, 0.84, 1.5) + `<g transform="translate(0 -1.500)">${lights}</g>`],
  'android-icon-background.png': [512, shell],
  'android-icon-foreground.png': [512, at(face, 0.56)],
  'android-icon-monochrome.png': [432, at(mono, 0.56)],
  'splash-icon.png': [1024, at(face, 0.94)],
  'favicon.png': [48, `<defs><clipPath id="c"><rect width="100" height="100" rx="24"/></clipPath></defs><g clip-path="url(#c)">${shell}${at(face, 0.9)}</g>`],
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
