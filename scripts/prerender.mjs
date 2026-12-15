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

    for (const route of routeList) {
      const appHtml = render(route);
      const seoMeta = resolveSeoMeta(route, '');
      const withSeo = applySeoToHtml(templateHtml, seoMeta, seoDefaults);
      const finalHtml = withSeo.replace(APP_HTML_PLACEHOLDER, () => appHtml);

      const outputPath = getOutputPathForRoute(route);
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, finalHtml, 'utf8');
      console.log(`[prerender] ${route} -> ${path.relative(ROOT_DIR, outputPath)}`);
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
