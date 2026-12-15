import React from 'react';
import { ROUTES } from '@/constants/routes';
import { Button } from '@/components/common';

/**
 * 존재하지 않는 URL 접근 시 표시되는 전용 404 안내 페이지
 */
export const NotFoundPage: React.FC = () => {
  return (
    <section className="subpage-container" aria-label="페이지를 찾을 수 없음">
      <div className="subpage-inner">
        <span className="subpage-badge">404 NOT FOUND</span>
        <h1 className="h1-title subpage-title">요청하신 페이지를 찾을 수 없습니다</h1>
        <p className="subpage-desc">
          주소가 변경되었거나 삭제된 페이지일 수 있습니다.
          <br />
          아래 안내를 통해 멜로웨이의 주요 페이지로 이동해 주세요.
        </p>

        <div className="subpage-actions">
          <Button variant="primary" to={ROUTES.HOME}>
            메인 페이지로 이동
          </Button>
          <Button variant="outline" to={ROUTES.CAMPERS_LIST}>
            캠핑카 라인업
          </Button>
          <Button variant="outline" to={ROUTES.ABOUT_BRANCHES}>
            전국 지점 안내
          </Button>
          <Button variant="outline" to={ROUTES.SUPPORT_CONTACT}>
            1:1 문의하기
          </Button>
        </div>
      </div>
    </section>
  );
};
