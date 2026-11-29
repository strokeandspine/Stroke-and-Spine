'use strict';
// Builds a single self-contained HTML page that runs the whole app in the browser,
// for a clickable demo link. Usage: npm run build:demo
const fs = require('node:fs');
const path = require('node:path');
const { PRACTICES, ZIPS, DEMO_USERS, DEMO_PASSWORD } = require('../server/db');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const outDir = path.join(__dirname, 'dist');
const outFile = path.join(outDir, 'open-imaging-slots.html');

const noScriptClose = (name, src) => {
  if (/<\/script/i.test(src)) throw new Error(`${name} contains "</script", which would break inlining`);
  return src;
};

const styles = read('public/styles.css');
const appJs = noScriptClose('app.js', read('public/app.js'));
const domainJs = noScriptClose('domain.js', read('server/domain.js'));
const backendJs = noScriptClose('backend.js', read('demo/backend.js'));
const favicon = 'data:image/svg+xml;base64,' + Buffer.from(read('public/favicon.svg')).toString('base64');

const indexHtml = read('public/index.html');
let body = indexHtml.slice(indexHtml.indexOf('<body>') + 6, indexHtml.indexOf('<script'));
body = body.replace('src="/favicon.svg"', `src="${favicon}"`);
body = body.replace('</header>', `</header>
  <div class="demo-bar"><div class="wrap demo-bar-inner">
    <p><strong>Demo.</strong> Everything runs in this page and is saved only in your browser. Sign in with a demo account (password <code>demo1234</code>) to try each portal.</p>
    <div class="row"><button class="btn ghost small" id="demo-accounts" type="button">Demo accounts</button><button class="btn ghost small" id="demo-reset" type="button">Reset demo data</button></div>
  </div></div>`);

const seed = { practices: PRACTICES, zips: ZIPS, users: DEMO_USERS, demoPassword: DEMO_PASSWORD };

const demoCss = `
.demo-bar { background: var(--review-soft); color: var(--text); border-bottom: 1px solid var(--border); font-size: .9rem; }
.demo-bar-inner { display: flex; align-items: center; justify-content: space-between; gap: 8px 16px; flex-wrap: wrap; padding-block: 8px; }
.demo-bar p { margin: 0; min-width: 0; }
`;

const shim = `
(function () {
  'use strict';
  const D = (function () { const module = { exports: {} }; ${domainJs}\n; return module.exports; })();
  ${backendJs}
  const backend = window.createDemoBackend(D, ${JSON.stringify(seed)}, { latencyMs: 60 });
  // Routes live in page memory: links like "#/search" are intercepted instead of changing the URL.
  let current = '#/';
  const listeners = [];
  const nav = {
    get: () => current,
    set: (h) => { if (h === current) return; current = h; listeners.forEach((f) => f()); },
    listen: (f) => listeners.push(f),
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    nav.set(a.getAttribute('href'));
  });
  window.__IMAGING_DEMO__ = { api: backend.api, nav, noPrint: true, noDownloads: true };
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('demo-accounts').onclick = () => nav.set('#/login');
    const reset = document.getElementById('demo-reset');
    reset.onclick = async () => {
      if (reset.dataset.armed !== '1') { reset.dataset.armed = '1'; reset.textContent = 'Click again to erase demo changes'; return; }
      reset.disabled = true; reset.textContent = 'Resetting…';
      await backend.reset();
      location.reload();
    };
  });
})();
`;

const page = `<title>Open Imaging Slots</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Find open MRI, CT, ultrasound, DEXA and X-ray appointments at radiology practices, with patient, physician, medical-legal and imaging-center portals.">
<style>
${styles}
${demoCss}
</style>
${body.trim()}
<script>
${shim}
</script>
<script type="module">
${appJs}
</script>
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, page);
console.log(`Wrote ${path.relative(root, outFile)} (${(page.length / 1024).toFixed(0)} KB)`);
