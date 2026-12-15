import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import {
  BRANCH_LIST,
  BRANCHES_HEADER_DATA,
  BRANCHES_KV_DATA,
  useBranchesPage,
} from './data/branches';
import './styles/branches.css';

/**
 * [담당 영역: About Us] 전국 지점 안내 페이지
 * - CSS(./branches.css)와 로직/데이터(./branches.ts)를 분리하여 관리합니다.
 */
export const BranchesPage: React.FC = () => {
  const kvRef = useRef<HTMLElement>(null);

  useBranchesPage(kvRef);

  return (
    <div className="about-branches-page">
      <section
        ref={kvRef}
        className="about-branches-kv"
        aria-label="전국 지점 안내 메인 비주얼"
      >
        <img
          src={BRANCHES_KV_DATA.image}
          alt={BRANCHES_KV_DATA.alt}
          className="about-branches-kv-img"
          width={1920}
          height={720}
        />
        <div className="about-branches-kv-overlay" aria-hidden="true" />
        <div className="about-branches-kv-content-wrap">
          <div className="about-branches-kv-content">
            <h1 className="about-branches-kv-title">
              {BRANCHES_KV_DATA.title}
            </h1>
            <p className="about-branches-kv-subtitle">
              {BRANCHES_KV_DATA.subtitle}
            </p>
          </div>
        </div>
      </section>

      <section className="about-branches-content" aria-label="전국 지점 소개">
        <div className="about-branches-header">
          <h2 className="about-branches-title">{BRANCHES_HEADER_DATA.title}</h2>
          <p className="about-branches-subtitle">
            {BRANCHES_HEADER_DATA.subtitle}
          </p>
          <div className="seo-inline-links seo-inline-links--compact">
            <Link to={ROUTES.ABOUT_BRAND} className="seo-inline-link">
              멜로웨이 브랜드 스토리 보기 →
            </Link>
            <Link to={ROUTES.CAMPERS_LIST} className="seo-inline-link">
              캠핑카 라인업 확인하기 →
            </Link>
          </div>
        </div>

        <div className="about-branches-grid">
          {BRANCH_LIST.map((branch) =>
            branch.isComingSoon ? (
              <article key={branch.id} className="about-branches-card">
                <div className="about-branches-coming-soon">
                  <p className="about-branches-coming-soon-text">Coming Soon</p>
                </div>
                {branch.name && (
                  <div className="about-branches-card-info">
                    <h3 className="about-branches-card-name">{branch.name}</h3>
                  </div>
                )}
              </article>
            ) : (
              <article key={branch.id} className="about-branches-card">
                <div className="about-branches-card-media">
                  <img
                    src={branch.image}
                    alt={branch.alt}
                    className="about-branches-card-img"
                    width={464}
                    height={464}
                  />
                </div>

                {branch.name && (
                  <div className="about-branches-card-info">
                    <h3 className="about-branches-card-name">{branch.name}</h3>
                    <dl className="about-branches-card-details">
                      <dt className="about-branches-card-label">주소</dt>
                      <dd className="about-branches-card-value">
                        {branch.address}
                      </dd>
                      <dt className="about-branches-card-label">연락처</dt>
                      <dd className="about-branches-card-value">
                        {branch.phone && (
                          <a
                            href={`tel:${branch.phone.replace(/[^0-9+]/g, '')}`}
                            className="about-branches-phone-link"
                            aria-label={`${branch.name} 전화 걸기 (${branch.phone})`}
                          >
                            {branch.phone}
                          </a>
                        )}
                      </dd>
                      <dt className="about-branches-card-label">운영시간</dt>
                      <dd className="about-branches-card-value">
                        {branch.hours}
                      </dd>
                    </dl>
                    <Link
                      to={`${ROUTES.CAMPERS_RESERVATION}?branch=${encodeURIComponent(branch.name)}`}
                      className="about-branches-reserve-btn"
                    >
                      온라인 예약 →
                    </Link>
                  </div>
                )}
              </article>
            )
          )}
        </div>
      </section>
    </div>
  );
};
