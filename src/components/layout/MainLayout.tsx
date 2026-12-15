import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AOS from 'aos';
import { DEFAULT_SEO_META, resolveSeoMeta } from '@/data/seo';
import { applySeoMetaToHead } from '@/utils/seoMeta';
import { Header } from './Header';
import { Footer } from './Footer';

/**
 * 페이지 공통 레이아웃 래퍼
 * - 라우트 및 쿼리 변경 시 SEO 메타태그를 동기화하고 스크롤·AOS를 초기화합니다.
 */
export const MainLayout: React.FC = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const meta = resolveSeoMeta(pathname, search);
    applySeoMetaToHead(meta);
  }, [pathname, search]);

  useEffect(() => {
    return () => {
      applySeoMetaToHead(DEFAULT_SEO_META);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      AOS.refresh();
    }, 100);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <div className="app-wrapper">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
