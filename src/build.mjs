import { mkdir, cp, rm, writeFile, readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pages, site } from './content.mjs';
import { game } from './game-data.mjs';

const out = new URL('../dist/', import.meta.url).pathname;
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(new URL('../public/', import.meta.url).pathname, out, { recursive: true });

// Keep the game host address out of the generated HTML: inject an encoded copy into app.js,
// which decodes it at runtime to create the iframe. Encoding is obfuscation, not secrecy.
const appSource = await readFile(join(out, 'app.js'), 'utf8');
if (!appSource.includes('__GAME_EMBED__')) throw new Error('app.js is missing the __GAME_EMBED__ placeholder');
await writeFile(join(out, 'app.js'), appSource.replace('__GAME_EMBED__', Buffer.from(game.playUrl.split('').reverse().join('')).toString('base64')));

// Content-hash the runtime assets so every HTML build references exact matching copies.
// Without this, a deploy that updates HTML while a CDN/browser still serves stale JS/CSS
// mixes versions and breaks the page (e.g. an empty game player).
const assetVersion = createHash('sha256')
  .update(await readFile(join(out, 'app.js')))
  .update(await readFile(join(out, 'styles.css')))
  .digest('hex')
  .slice(0, 10);

const logo = `<svg class="brand-mark" viewBox="0 0 36 44" aria-hidden="true"><path d="M18 2C23 11 31 16 31 27a13 13 0 0 1-26 0C5 16 13 11 18 2Z" fill="currentColor"/><path d="M18 20c4 7 6 10 6 14a6 6 0 0 1-12 0c0-4 2-7 6-14Z" fill="#FFF4D9"/><path d="M7 42h22" stroke="#F97316" stroke-width="2" stroke-linecap="round"/></svg>`;
// Labelled native-banner slot between content and footer on every page. The loader reuses the
// GTM production-host guard: nothing loads and no request is sent on local/preview origins.
const adContainerId = 'container-92fa78396175bea52465d0755ad256cc';
const adBand = `<aside class="ad-band" aria-label="Advertisement"><div class="container"><p class="ad-note">Advertisement</p><div class="ad-slot" id="${adContainerId}"></div></div><script>
(function () {
  var productionHost = new URL('${site.origin}').hostname;
  if (location.hostname !== productionHost && location.hostname !== 'www.' + productionHost) return;
  var script = document.createElement('script');
  script.async = true;
  script.fetchPriority = 'high';
  script.setAttribute('data-cfasync', 'false');
  script.src = 'https://bauval.org/21/92fa78396175bea52465d0755ad256cc';
  document.body.appendChild(script);
})();
</script></aside>`;
const navItems = [
  ['Play', '/'], ['All Finds', '/finds.html'], ['How to Play', '/#how-to-play'], ['FAQ', '/#faq']
];
const footerGroups = [
  ['Field guide', [['How to play', '/#how-to-play'], ['All finds', '/finds.html'], ['Troubleshooting', '/troubleshooting.html'], ['Speedrun', '/speedrun.html'], ['Achievements', '/achievements.html']]],
  ['The game', [['Play in browser', '/#play'], ['Steam status', '/steam.html'], ['Updates', '/updates.html'], ['Similar games', '/similar-games.html']]],
  ['This site', [['About', '/about.html'], ['Contact', '/contact.html'], ['Privacy', '/privacy.html'], ['DMCA', '/dmca.html'], ['Sitemap', '/sitemap.xml']]]
];
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const routePath = page => page.path === 'index.html' ? '/' : `/${page.path}`;

function schema(page) {
  const base = { '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description: page.description, url: `${site.origin}${routePath(page)}`, isPartOf: { '@type': 'WebSite', name: site.name, url: site.origin }, inLanguage: 'en' };
  if (page.type === 'article') return [{ '@type': 'Article', ...base, headline: page.title, datePublished: page.date, dateModified: page.modified || page.date }];
  if (page.faq) return [base, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: page.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  return base;
}

function html(page) {
  const crumbs = page.path === 'index.html' ? '' : `<nav class="breadcrumb container" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true"> / </span><span>${escape(page.shortTitle || page.title)}</span></nav>`;
  const footer = footerGroups.map(([title, links]) => `<div><h3>${title}</h3><ul>${links.map(([label, href]) => `<li><a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a></li>`).join('')}</ul></div>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(page.title)}</title>
<meta name="description" content="${escape(page.description)}">
<meta name="theme-color" content="#FFFDF8">
<link rel="canonical" href="${site.origin}${routePath(page)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/lilita-one-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${assetVersion}">
<script type="application/ld+json">${JSON.stringify(schema(page)).replace(/</g, '\\u003c')}</script>
<script>
(function () {
  var productionHost = new URL('${site.origin}').hostname;
  if (location.hostname !== productionHost && location.hostname !== 'www.' + productionHost) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('js', new Date());
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MJGDT2MC';
  document.head.appendChild(script);
})();
</script>
<script src="/app.js?v=${assetVersion}" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="container header-inner"><a class="brand" href="/" aria-label="Every Last Grain home">${logo}<span>EVERY LAST GRAIN</span></a><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button><nav class="top-nav" id="main-nav" aria-label="Main navigation">${navItems.map(([label, href]) => `<a href="${href}"${label === 'Play' ? ' class="nav-cta"' : ''}${routePath(page) === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav></div></header>
${crumbs}
<main id="main">${page.content}</main>
${adBand}
<footer class="footer"><div class="container"><div class="footer-grid"><div><a class="brand" href="/">${logo}<span>EVERY LAST GRAIN</span></a><p>An independent field guide for players digging into Every Last Grain. Not affiliated with the developer.</p></div>${footer}</div><div class="footer-bottom"><p>Every Last Grain and its artwork belong to their respective owner.</p><p>Fan site · Built for curious excavators</p></div></div></footer>
</body></html>`;
}

for (const page of pages) {
  const destination = join(out, page.path);
  await mkdir(join(destination, '..'), { recursive: true });
  await writeFile(destination, html(page));
}
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`);
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(page => `<url><loc>${site.origin}${routePath(page)}</loc>${page.modified ? `<lastmod>${page.modified}</lastmod>` : ''}</url>`).join('')}</urlset>\n`);
console.log(`Built ${pages.length} pages in dist/`);
for (const entry of await readdir(out, { withFileTypes: true })) {
  await cp(join(out, entry.name), join(new URL('../', import.meta.url).pathname, entry.name), { recursive: true });
}
console.log('Refreshed root preview files.');
