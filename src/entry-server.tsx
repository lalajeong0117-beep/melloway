import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

export { ROUTES } from '@/constants/routes';
export {
  DEFAULT_LOCALE,
  NOT_FOUND_SEO_META,
  resolveSeoMeta,
  SITE_NAME,
  SITE_ORIGIN,
} from '@/data/seo';

/**
 * 빌드 시점 정적 HTML 생성을 위한 서버 렌더링 진입점
 */
export const render = (url: string): string => {
  return renderToString(
    <React.StrictMode>
      <App location={url} />
    </React.StrictMode>
  );
};
