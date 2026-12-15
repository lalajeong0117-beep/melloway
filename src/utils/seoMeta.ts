import {
  DEFAULT_LOCALE,
  PageSeoMeta,
  SITE_NAME,
  SITE_ORIGIN,
} from '@/data/seo';

const upsertSingleMetaTag = (
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) => {
  const selector = `meta[${attrName}="${attrValue}"]`;
  const existingNodes = Array.from(
    document.head.querySelectorAll<HTMLMetaElement>(selector)
  );

  let target = existingNodes[0];
  if (!target) {
    target = document.createElement('meta');
    target.setAttribute(attrName, attrValue);
    document.head.appendChild(target);
  } else if (existingNodes.length > 1) {
    existingNodes.slice(1).forEach((node) => node.remove());
  }

  target.setAttribute('content', content);
};

const upsertCanonicalLink = (href: string | null) => {
  const existingNodes = Array.from(
    document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')
  );

  if (!href) {
    existingNodes.forEach((node) => node.remove());
    return;
  }

  let target = existingNodes[0];
  if (!target) {
    target = document.createElement('link');
    target.setAttribute('rel', 'canonical');
    document.head.appendChild(target);
  } else if (existingNodes.length > 1) {
    existingNodes.slice(1).forEach((node) => node.remove());
  }

  target.setAttribute('href', href);
};

/**
 * 현재 페이지의 SEO 메타데이터를 document.head에 중복 없이 동기화합니다.
 */
export const applySeoMetaToHead = (meta: PageSeoMeta) => {
  if (typeof document === 'undefined') return;

  if (document.title !== meta.title) {
    document.title = meta.title;
  }

  const resolvedUrl = meta.canonical ?? SITE_ORIGIN;

  upsertSingleMetaTag('name', 'description', meta.description);
  upsertSingleMetaTag('name', 'robots', meta.robots);
  upsertCanonicalLink(meta.canonical);

  // Open Graph
  upsertSingleMetaTag('property', 'og:type', meta.ogType);
  upsertSingleMetaTag('property', 'og:locale', DEFAULT_LOCALE);
  upsertSingleMetaTag('property', 'og:site_name', SITE_NAME);
  upsertSingleMetaTag('property', 'og:url', resolvedUrl);
  upsertSingleMetaTag('property', 'og:title', meta.title);
  upsertSingleMetaTag('property', 'og:description', meta.description);
  upsertSingleMetaTag('property', 'og:image', meta.ogImage);
  upsertSingleMetaTag('property', 'og:image:secure_url', meta.ogImage);
  upsertSingleMetaTag('property', 'og:image:type', meta.ogImageType);
  upsertSingleMetaTag('property', 'og:image:width', String(meta.ogImageWidth));
  upsertSingleMetaTag('property', 'og:image:height', String(meta.ogImageHeight));
  upsertSingleMetaTag('property', 'og:image:alt', meta.ogImageAlt);

  // Twitter Card
  upsertSingleMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertSingleMetaTag(
    'name',
    'twitter:domain',
    SITE_ORIGIN.replace(/^https?:\/\//, '')
  );
  upsertSingleMetaTag('name', 'twitter:url', resolvedUrl);
  upsertSingleMetaTag('name', 'twitter:title', meta.title);
  upsertSingleMetaTag('name', 'twitter:description', meta.description);
  upsertSingleMetaTag('name', 'twitter:image', meta.twitterImage);
  upsertSingleMetaTag('name', 'twitter:image:alt', meta.twitterImageAlt);
};
