import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_OUT_DIR = path.join(ROOT_DIR, '.ssr-dist');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');
const APP_HTML_PLACEHOLDER = '<!--app-html-->';

const escapeHtmlText = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeHtmlAttr = (value) =>
  escapeHtmlText(value).replace(/"/g, '&quot;');

const replaceMetaContent = (html, attrName, attrValue, content) => {
  const escapedAttr = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `(<meta\\s+[^>]*${attrName}=["']${escapedAttr}["'][^>]*\\scontent=["'])([^"']*)(["'][^>]*>)`,
    'i'
  );
  if (!pattern.test(html)) {
    throw new Error(`Missing <meta ${attrName}="${attrValue}"> in dist/index.html template`);
  }
  return html.replace(
    pattern,
    (_m, p1, _p2, p3) => `${p1}${escapeHtmlAttr(content)}${p3}`
  );
};

const replaceTitle = (html, title) =>
  html.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeHtmlText(title)}</title>`
  );

const replaceCanonical = (html, canonical) => {
  const canonicalPattern = /[ \t]*<link\s+rel=["']canonical["'][^>]*>\r?\n?/i;
  if (!canonical) {
    return html.replace(canonicalPattern, '');
  }
  return html.replace(
    /(<link\s+rel=["']canonical["'][^>]*\shref=["'])([^"']*)(["'][^>]*>)/i,
    (_m, p1, _p2, p3) => `${p1}${escapeHtmlAttr(canonical)}${p3}`
  );
};

const applySeoToHtml = (template, meta, { siteOrigin, siteName, locale }) => {
  const resolvedUrl = meta.canonical ?? siteOrigin;
  let result = template;

  result = replaceTitle(result, meta.title);
  result = replaceMetaContent(result, 'name', 'description', meta.description);
  result = replaceMetaContent(result, 'name', 'robots', meta.robots);
  result = replaceCanonical(result, meta.canonical);

  // Open Graph
  result = replaceMetaContent(result, 'property', 'og:type', meta.ogType);
  result = replaceMetaContent(result, 'property', 'og:locale', locale);
  result = replaceMetaContent(result, 'property', 'og:site_name', siteName);
  result = replaceMetaContent(result, 'property', 'og:url', resolvedUrl);
  result = replaceMetaContent(result, 'property', 'og:title', meta.title);
  result = replaceMetaContent(result, 'property', 'og:description', meta.description);
  result = replaceMetaContent(result, 'property', 'og:image', meta.ogImage);
  result = replaceMetaContent(result, 'property', 'og:image:secure_url', meta.ogImage);
  result = replaceMetaContent(result, 'property', 'og:image:type', meta.ogImageType);
  result = replaceMetaContent(result, 'property', 'og:image:width', String(meta.ogImageWidth));
  result = replaceMetaContent(result, 'property', 'og:image:height', String(meta.ogImageHeight));
  result = replaceMetaContent(result, 'property', 'og:image:alt', meta.ogImageAlt);

  // Twitter Card
  result = replaceMetaContent(result, 'name', 'twitter:card', 'summary_large_image');
  result = replaceMetaContent(
    result,
    'name',
    'twitter:domain',
    siteOrigin.replace(/^https?:\/\//, '')
  );
  result = replaceMetaContent(result, 'name', 'twitter:url', resolvedUrl);
  result = replaceMetaContent(result, 'name', 'twitter:title', meta.title);
  result = replaceMetaContent(result, 'name', 'twitter:description', meta.description);
  result = replaceMetaContent(result, 'name', 'twitter:image', meta.twitterImage);
  result = replaceMetaContent(result, 'name', 'twitter:image:alt', meta.twitterImageAlt);

  return result;
};

const getOutputPathForRoute = (route) => {
  if (route === '/') {
    return path.join(DIST_DIR, 'index.html');
  }
  const cleanRoute = route.replace(/^\/+|\/+$/g, '');
  return path.join(DIST_DIR, `${cleanRoute}.html`);
};

const buildSitemapXml = (urls) => {
  const urlElements = urls
    .map((url) => `  <url>\n    <loc>${escapeHtmlText(url)}</loc>\n  </url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlElements}\n</urlset>\n`;
};

const RESERVATION_ROUTES = [
  '/campers/reservation',
  '/campers/reservation/options',
  '/campers/reservation/info',
  '/campers/reservation/complete',
];

const verifyRobotsAndSitemap = ({
  siteOrigin,
  routeList,
  resolveSeoMeta,
  notFoundMeta,
  indexableUrls,
  excludedUrls,
}) => {
  const robotsPath = path.join(DIST_DIR, 'robots.txt');
  if (!fs.existsSync(robotsPath)) {
    throw new Error('[seo-verify] dist/robots.txt is missing');
  }
  const robotsContent = fs.readFileSync(robotsPath, 'utf8');
  const expectedSitemapLine = `Sitemap: ${siteOrigin}/sitemap.xml`;
  if (!robotsContent.includes('User-agent: *') || !robotsContent.includes('Allow: /')) {
    throw new Error('[seo-verify] dist/robots.txt must allow User-agent: * with Allow: /');
  }
  if (/^\s*Disallow\s*:/im.test(robotsContent)) {
    throw new Error('[seo-verify] dist/robots.txt must not block crawl paths with Disallow');
  }
  if (!robotsContent.includes(expectedSitemapLine)) {
    throw new Error(`[seo-verify] dist/robots.txt missing "${expectedSitemapLine}"`);
  }

  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error('[seo-verify] dist/sitemap.xml is missing');
  }
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  if (
    !sitemapXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>') ||
    !sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') ||
    !sitemapXml.trimEnd().endsWith('</urlset>')
  ) {
    throw new Error('[seo-verify] dist/sitemap.xml failed XML structure validation');
  }

  const urlOpenCount = [...sitemapXml.matchAll(/<url>/g)].length;
  const urlCloseCount = [...sitemapXml.matchAll(/<\/url>/g)].length;
  const locMatches = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (locMatches.length === 0 || urlOpenCount !== urlCloseCount || urlOpenCount !== locMatches.length) {
    throw new Error('[seo-verify] dist/sitemap.xml has unbalanced <url>/<loc> elements');
  }

  const uniqueLocs = new Set(locMatches);
  if (uniqueLocs.size !== locMatches.length) {
    throw new Error('[seo-verify] dist/sitemap.xml contains duplicate URLs');
  }

  const expectedIndexableSet = new Set(indexableUrls);

  for (const loc of locMatches) {
    if (!loc.startsWith(`${siteOrigin}/`)) {
      throw new Error(`[seo-verify] Sitemap URL must use ${siteOrigin}/: ${loc}`);
    }
    if (loc.includes('?')) {
      throw new Error(`[seo-verify] Sitemap URL must not contain query params: ${loc}`);
    }
    if (excludedUrls.has(loc)) {
      throw new Error(`[seo-verify] Excluded/noindex URL present in sitemap: ${loc}`);
    }
    if (!expectedIndexableSet.has(loc)) {
      throw new Error(`[seo-verify] Unexpected URL in sitemap not present in indexableUrls: ${loc}`);
    }
  }

  for (const expectedUrl of expectedIndexableSet) {
    if (!uniqueLocs.has(expectedUrl)) {
      throw new Error(`[seo-verify] Indexable URL missing from sitemap: ${expectedUrl}`);
    }
  }

  if (uniqueLocs.size !== expectedIndexableSet.size) {
    throw new Error(
      `[seo-verify] Sitemap set size mismatch (expected ${expectedIndexableSet.size}, got ${uniqueLocs.size})`
    );
  }

  // 모든 라우트(index, follow 및 noindex, follow 포함)의 실제 생성 HTML Robots/Canonical 전수 검증
  for (const route of routeList) {
    const meta = resolveSeoMeta(route, '');
    const htmlPath = getOutputPathForRoute(route);
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`[seo-verify] Missing prerendered HTML: ${htmlPath}`);
    }
    const html = fs.readFileSync(htmlPath, 'utf8');
    const htmlRobots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1];
    const htmlCanonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] ?? null;

    if (!htmlRobots) {
      throw new Error(`[seo-verify] Missing <meta name="robots"> in HTML for ${route}`);
    }
    if (htmlRobots !== meta.robots) {
      throw new Error(
        `[seo-verify] HTML robots mismatch for ${route} (expected "${meta.robots}", got "${htmlRobots}")`
      );
    }

    if (meta.canonical) {
      if (htmlCanonical !== meta.canonical) {
        throw new Error(
          `[seo-verify] HTML canonical mismatch for ${route} (expected "${meta.canonical}", got "${htmlCanonical}")`
        );
      }
    } else if (htmlCanonical !== null) {
      throw new Error(`[seo-verify] Unexpected canonical tag for ${route}: ${htmlCanonical}`);
    }

    if (meta.robots === 'index, follow') {
      if (!meta.canonical || !uniqueLocs.has(meta.canonical)) {
        throw new Error(`[seo-verify] Indexable route missing from sitemap: ${route}`);
      }
    } else if (meta.canonical && uniqueLocs.has(meta.canonical)) {
      throw new Error(`[seo-verify] Non-indexable route found in sitemap: ${route}`);
    }
  }

  // 예약 4개 페이지의 실제 HTML noindex, follow 유지 및 Sitemap 제외 명시 검증
  for (const reservationRoute of RESERVATION_ROUTES) {
    const htmlPath = getOutputPathForRoute(reservationRoute);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const htmlRobots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1];
    if (htmlRobots !== 'noindex, follow') {
      throw new Error(
        `[seo-verify] Reservation route must remain "noindex, follow": ${reservationRoute} (got "${htmlRobots}")`
      );
    }
  }

  // 404.html 검증
  const notFoundPath = path.join(DIST_DIR, '404.html');
  if (!fs.existsSync(notFoundPath)) {
    throw new Error('[seo-verify] dist/404.html is missing');
  }
  const notFoundHtml = fs.readFileSync(notFoundPath, 'utf8');
  const notFoundRobots = notFoundHtml.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1];
  const notFoundCanonical = notFoundHtml.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] ?? null;
  if (notFoundRobots !== notFoundMeta.robots || notFoundCanonical !== null) {
    throw new Error('[seo-verify] dist/404.html failed robots/canonical validation');
  }

  console.log(
    `[seo-verify] Verified robots.txt, sitemap.xml (${locMatches.length} indexable URLs), and ${routeList.length} routes + 404.html`
  );
};

export const prerender = async () => {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`Build template not found at ${TEMPLATE_PATH}. Run "vite build" first.`);
  }

  const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  if (!templateHtml.includes(APP_HTML_PLACEHOLDER)) {
    throw new Error(`Placeholder "${APP_HTML_PLACEHOLDER}" is missing in dist/index.html`);
  }

  fs.rmSync(SSR_OUT_DIR, { recursive: true, force: true });

  await build({
    root: ROOT_DIR,
    logLevel: 'silent',
    build: {
      ssr: path.join(ROOT_DIR, 'src', 'entry-server.tsx'),
      outDir: SSR_OUT_DIR,
      emptyOutDir: true,
    },
  });

  try {
    const ssrFiles = fs.readdirSync(SSR_OUT_DIR);
    const entryFile = ssrFiles.find((name) => /^entry-server\.(m?js|cjs)$/.test(name));
    if (!entryFile) {
      throw new Error(`SSR entry bundle not found in ${SSR_OUT_DIR}`);
    }

    const ssrModule = await import(
      pathToFileURL(path.join(SSR_OUT_DIR, entryFile)).href
    );
    const {
      render,
      ROUTES,
      resolveSeoMeta,
      NOT_FOUND_SEO_META,
      SITE_ORIGIN,
      SITE_NAME,
      DEFAULT_LOCALE,
    } = ssrModule;

    const seoDefaults = {
      siteOrigin: SITE_ORIGIN,
      siteName: SITE_NAME,
      locale: DEFAULT_LOCALE,
    };

    const routeList = Object.values(ROUTES);
    const indexableUrlSet = new Set();
    const excludedUrlSet = new Set();

    for (const route of routeList) {
      const appHtml = render(route);
      const seoMeta = resolveSeoMeta(route, '');
      const withSeo = applySeoToHtml(templateHtml, seoMeta, seoDefaults);
      const finalHtml = withSeo.replace(APP_HTML_PLACEHOLDER, () => appHtml);

      const outputPath = getOutputPathForRoute(route);
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, finalHtml, 'utf8');
      console.log(`[prerender] ${route} -> ${path.relative(ROOT_DIR, outputPath)}`);

      if (seoMeta.robots === 'index, follow' && seoMeta.canonical) {
        indexableUrlSet.add(seoMeta.canonical);
      } else if (seoMeta.canonical) {
        excludedUrlSet.add(seoMeta.canonical);
      }
    }

    // 전용 404.html 생성 (Vercel이 미등록 경로에 HTTP 404 상태코드와 함께 반환)
    const notFoundAppHtml = render('/__not_found__');
    const notFoundWithSeo = applySeoToHtml(
      templateHtml,
      NOT_FOUND_SEO_META,
      seoDefaults
    );
    const notFoundFinalHtml = notFoundWithSeo.replace(
      APP_HTML_PLACEHOLDER,
      () => notFoundAppHtml
    );
    const notFoundOutputPath = path.join(DIST_DIR, '404.html');
    fs.writeFileSync(notFoundOutputPath, notFoundFinalHtml, 'utf8');
    console.log(`[prerender] 404 -> ${path.relative(ROOT_DIR, notFoundOutputPath)}`);

    // seo.ts 및 ROUTES 기반 sitemap.xml 자동 생성
    const indexableUrls = [...indexableUrlSet];
    const sitemapXml = buildSitemapXml(indexableUrls);
    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
    console.log(`[sitemap] Generated dist/sitemap.xml (${indexableUrls.length} URLs)`);

    verifyRobotsAndSitemap({
      siteOrigin: SITE_ORIGIN,
      routeList,
      resolveSeoMeta,
      notFoundMeta: NOT_FOUND_SEO_META,
      indexableUrls,
      excludedUrls: excludedUrlSet,
    });
  } finally {
    fs.rmSync(SSR_OUT_DIR, { recursive: true, force: true });
  }
};

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  prerender().catch((error) => {
    console.error('[prerender] Failed:', error);
    process.exit(1);
  });
}
