import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  HeroSection,
  CamperSection,
  FranchiseSection,
  WhyMellowaySection,
  BenefitSection,
  JourneyCtaSection,
  EarthSection,
} from '@/components/sections/home';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * MELLOWAY 메인 랜딩 페이지
 * - 각 섹션은 `src/components/sections/home/`에서 독립 관리됩니다.
 */
export const HomePage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const heroSection = document.querySelector('.hero-section') as HTMLElement | null;
      const camperWrap = document.querySelector('.camper-panel-wrap') as HTMLElement | null;
      const vanShowcase = document.querySelector('.van-showcase') as HTMLElement | null;
      if (!heroSection || !camperWrap) return;

      // 상단 라운드 코너가 화면 위로 완전히 올라간 뒤 히어로 섹션 숨김 처리
      // (camper-panel-wrap과 franchise-section이 빈틈없이 밀착되어 스크롤되도록 pinSpacing 분리 방지)
      ScrollTrigger.create({
        trigger: vanShowcase ?? camperWrap,
        start: 'top top',
        end: 'bottom top',
        onEnter: () => {
          heroSection.style.visibility = 'hidden';
        },
        onLeaveBack: () => {
          heroSection.style.visibility = 'visible';
        },
      });

      ScrollTrigger.refresh();
    },
    { scope: pageRef }
  );

  return (
    <div ref={pageRef} className="home-page">
      <HeroSection />
      <div className="home-content-layer">
        <CamperSection />
        <FranchiseSection />
        <WhyMellowaySection />
        <BenefitSection />
        <JourneyCtaSection />
        <EarthSection />
      </div>
    </div>
  );
};
