import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ROUTES } from '@/constants/routes';
import { CtaCard } from '@/components/common';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * 6. 설레는 여정의 시작 섹션 (Journey CTA Section)
 * - GSAP ScrollTrigger: 이전 섹션(혜택)을 지난 뒤 스크롤 진입 시 메인/서브 타이틀 순차 Fade Up
 *   이어서 좌/우 대형 CTA 카드 슬라이드 인 + 화살표 펄스
 */
export const JourneyCtaSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.journey-title-wrap',
          start: 'top 56%',
          toggleActions: 'play none none reverse',
        },
      });

      tl.fromTo(
        '.journey-main-title',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: 'power2.out' }
      )
        .fromTo(
          '.journey-sub-title',
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: 'power2.out' },
          '-=0.5'
        )
        .fromTo(
          '.cta-store-btn',
          { x: -45, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },
          '-=0.35'
        )
        .fromTo(
          '.cta-franchise-btn',
          { x: 45, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },
          '-=0.8'
        )
        .to(
          '.cta-arrow-icon',
          {
            x: 5,
            duration: 0.35,
            yoyo: true,
            repeat: 3,
            ease: 'power1.inOut',
          },
          '-=0.1'
        );
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="journey-cta-section">
      <div className="journey-title-wrap">
        <h2 className="h1-title journey-main-title">
          설레는 여정의 시작부터 <br className="mobile-only-br" />
          새로운 도약의 순간까지
        </h2>
        <p className="journey-sub-title">
          여행자를 위한 간편한 예약과 예비 파트너를 위한 맞춤 상담을 한곳에서 시작하세요.
        </p>
      </div>

      <div className="journey-cta-wrap">
        <CtaCard
          to={ROUTES.CAMPERS_RESERVATION}
          variant="store"
          iconSrc="/assets/images/melloway-store-icon.png"
          iconAlt="Book now"
          iconClassName="cta-store-icon"
          iconWidth={66}
          iconHeight={56}
          title="Book now"
          subtitle="원하는 지점과 시간을 선택해 예약하기"
        />
        <CtaCard
          to={ROUTES.BUSINESS_INFO}
          variant="franchise"
          iconSrc="/assets/images/melloway-doc-icon.png"
          iconAlt="Franchise"
          iconClassName="cta-doc-icon"
          iconWidth={61}
          iconHeight={61}
          title="Franchise"
          subtitle="멜로웨이 창업 안내 바로가기"
        />
      </div>
    </section>
  );
};
