const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const ROOT = path.join(__dirname, process.env.WEB || 'web'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wav': 'audio/wav', '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon' };
exports.start = async (o = {}) => {
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(ROOT, 'index.html'); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(k => srv.listen(0, k)); const url = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: o.dpr || 1, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.message.slice(0, 400))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text().slice(0, 300)); });
  if (o.state) await ctx.addInitScript(s => { if (!localStorage.getItem('computey-v1')) localStorage.setItem('computey-v1', JSON.stringify({ state: s, version: 1 })); }, o.state);
  await p.goto(url); return { p, ctx, errs, url, close: async () => { await b.close(); srv.close(); } };
};
