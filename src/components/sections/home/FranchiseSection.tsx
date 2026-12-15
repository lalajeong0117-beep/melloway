import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useGSAP } from '@gsap/react';
import { ROUTES } from '@/constants/routes';
import { Button, RoadBadge } from '@/components/common';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
}

const FRANCHISE_ROAD_PATH = [
  { x: 61, y: 72 },
  { x: 61, y: 135 },
  { x: 70, y: 185 },
  { x: 110, y: 222 },
  { x: 175, y: 237 },
  { x: 280, y: 239 },
  { x: 385, y: 242 },
  { x: 438, y: 262 },
  { x: 460, y: 305 },
  { x: 446, y: 350 },
  { x: 398, y: 382 },
  { x: 342, y: 400 },
  { x: 308, y: 420 },
];

const CAR_DRIVE_DURATION = 6.2;
const CAR_ROTATION_OFFSET = -15.69;

/**
 * 3. 소자본 창업 안내 배너 섹션 (Franchise Section)
 * - 도로는 정지 상태 유지
 * - 도로 양옆 배지: 스크롤 시 오른쪽 배지 먼저 Fade Up -> 이후 왼쪽 배지 순차 Fade Up
 * - 가맹 절차 버튼: 정지 상태 유지 (호버 시 #2B8CE6 / #FFF 색상 전환)
 * - 캠핑카 아이콘: 스크롤 진입 시 도로 위쪽에서 시작해 도로 곡선과 방향을 따라 아래쪽까지 1회 천천히 이동 후 정지
 */
export const FranchiseSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        gsap.set('.campingcar-icon', {
          x: 308,
          y: 420,
          xPercent: -50,
          yPercent: -50,
          rotation: 120,
        });
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        // 1) 도로 양옆 배지 순차 Fade Up (오른쪽 먼저 -> 왼쪽 다음)
        const badgeTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            toggleActions: 'play none none reverse',
          },
        });

        badgeTl
          .fromTo(
            '.road-badge.badge-right',
            { y: 35, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, ease: 'power2.out' }
          )
          .fromTo(
            '.road-badge.badge-left',
            { y: 35, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, ease: 'power2.out' },
            '>-0.15'
          );

        // 2) 도로 위 캠핑카: 스크롤 시 위에서 아래로 도로 방향(autoRotate)을 따라 1회 천천히 주행 후 정지
        gsap.set('.campingcar-icon', {
          x: 61,
          y: 72,
          xPercent: -50,
          yPercent: -50,
          rotation: 90 + CAR_ROTATION_OFFSET,
        });

        gsap.to('.campingcar-icon', {
          motionPath: {
            path: FRANCHISE_ROAD_PATH,
            curviness: 1.25,
            autoRotate: CAR_ROTATION_OFFSET,
          },
          duration: CAR_DRIVE_DURATION,
          ease: 'power1.inOut',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="franchise-section">
      <div className="franchise-content">
        <div className="franchise-title-wrap">
          <h2 className="h1-title franchise-title">
            가볍게 시작하는 소자본 창업,
            <br />
            수익의 길은 더 넓어집니다
          </h2>
          <p className="franchise-desc">
            적은 초기 비용으로 기대 이상의 수익을 만드세요. <br />
            우리와 함께라면, 당신의 첫 창업도 든든합니다.
          </p>
        </div>
        <Button variant="franchise" to={ROUTES.BUSINESS_INFO}>
          가맹 절차 한눈에 보기 &rarr;
        </Button>
      </div>

      <div className="franchise-image-wrap">
        <img
          src="/assets/images/road-3d-icon.png"
          className="road-icon"
          alt="로드 3D 그래픽"
          width={499}
          height={485}
        />
        <img
          src="/assets/images/campingcar-3d-icon.png"
          className="campingcar-icon"
          alt="캠핑카 3D 아이콘"
          width={163}
          height={136}
        />

        <RoadBadge position="right" text="본사 통합 마케팅·예약 지원" aosAnimation="" />
        <RoadBadge position="left" text="저비용 고효율 수익 구조" aosAnimation="" />
      </div>
    </section>
  );
};
