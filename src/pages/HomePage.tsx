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

gsap.registerPlugin(ScrollTrigger);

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

      // 1) 아래 캠핑카 쇼케이스 섹션이 상단에 도달하면 한 번 핀 고정 후 다음 스크롤에서 해제
      ScrollTrigger.create({
        trigger: camperWrap,
        start: 'top top',
        end: '+=500',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        refreshPriority: 1,
      });

      // 2) 상단 라운드 코너가 화면 위로 완전히 올라간 뒤 히어로 섹션 숨김 처리
      ScrollTrigger.create({
        trigger: vanShowcase ?? camperWrap,
        pinnedContainer: vanShowcase ? camperWrap : undefined,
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
      <CamperSection />
      <FranchiseSection />
      <WhyMellowaySection />
      <BenefitSection />
      <JourneyCtaSection />
      <EarthSection />
    </div>
  );
};
