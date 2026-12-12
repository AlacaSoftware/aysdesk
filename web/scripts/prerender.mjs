import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const distDir = path.join(webRoot, 'dist');
const baseHtmlPath = path.join(distDir, 'index.html');
const routesPath = path.join(webRoot, 'src/seo/routeMeta.json');

function readSingleSourceVersion() {
  const candidates = [
    path.resolve(webRoot, '../desktop/package.json'),
    path.join(webRoot, 'package.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const pkg = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (pkg.version) return String(pkg.version);
    }
  }
  return '1.0.0';
}

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
const routes = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
const faqPath = path.join(webRoot, 'src/data/faqData.json');
const faqItems = fs.existsSync(faqPath) ? JSON.parse(fs.readFileSync(faqPath, 'utf8')) : [];
const appVersion = readSingleSourceVersion();

for (const r of routes) {
  const canonicalUrl = `https://aysdesk.com${r.path}`;
  const titleText = escapeHtmlText(r.title);
  const titleAttr = escapeHtmlAttr(r.title);
  const descAttr = escapeHtmlAttr(r.description);
  const robotsAttr = escapeHtmlAttr(r.robots || 'index, follow');

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleText}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?content="[^"]*"\s*\/?>/i,
      `<meta\n      name="description"\n      content="${descAttr}"\n    />`,
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${robotsAttr}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${titleAttr}" />`,
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*\/?>/i,
      `<meta\n      property="og:description"\n      content="${descAttr}"\n    />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${titleAttr}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*\/?>/i,
      `<meta\n      name="twitter:description"\n      content="${descAttr}"\n    />`,
    )
    .replace(/"softwareVersion"\s*:\s*"[^"]*"/, `"softwareVersion": "${escapeHtmlAttr(appVersion)}"`);

  if (r.path === '/faq' && faqItems.length > 0) {
    const faqJsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
    html = html.replace(
      /<\/head>/i,
      `    <script id="aysdesk-faq-jsonld" type="application/ld+json">${faqJsonLd}</script>\n  </head>`,
    );
  }

  if (r.path === '/') {
    fs.writeFileSync(baseHtmlPath, html, 'utf8');
  } else {
    const outDir = path.join(distDir, r.path.replace(/^\/+/, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }
}

console.log(`[prerender] Generated static HTML for ${routes.length} routes (softwareVersion=${appVersion})`);
