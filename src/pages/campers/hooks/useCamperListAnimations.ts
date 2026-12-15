import { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * 차량 라인업 페이지(CamperListPage) 전용 GSAP 애니메이션 훅
 * - 1) 상단 KV 타이틀 인트로 등장
 * - 2) 스크롤 진입 시 차량 라인업 타이틀 & 4종 카드 순차 리빌
 */
export const useCamperListAnimations = (
  scopeRef: RefObject<HTMLDivElement | null>
): void => {
  useGSAP(
    () => {
      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      // 1. KV 인트로 등장 애니메이션 (파트너스 안내 페이지와 동일)
      const kvTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      kvTl
        .fromTo(
          '.camper-list-kv-img',
          { scale: 1.06 },
          { scale: 1, duration: 1.1, ease: 'power2.out' }
        )
        .fromTo(
          '.camper-list-kv-title',
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72 },
          '-=0.8'
        )
        .fromTo(
          '.camper-list-kv-subtitle',
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72 },
          '-=0.52'
        );

      // 2. 차량 라인업 섹션 타이틀 등장
      gsap.fromTo(
        '.camper-lineup-title',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.camper-lineup-section',
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // 3. 차량 라인업 4종 카드 스크롤 순차 등장
      const isSingleColumn = window.innerWidth <= 768;
      const cards = gsap.utils.toArray<HTMLElement>('.camper-lineup-card');

      cards.forEach((card, idx) => {
        const head = card.querySelector('.camper-lineup-card-head');
        const imageWrap = card.querySelector('.camper-lineup-card-image-wrap');
        const actions = card.querySelector('.camper-lineup-card-actions');
        const colDelay = isSingleColumn ? 0 : (idx % 2) * 0.14;

        const cardTl = gsap.timeline({
          delay: colDelay,
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        });

        cardTl.fromTo(
          card,
          { y: 44, scale: 0.97, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'power3.out' }
        );

        if (head) {
          cardTl.fromTo(
            head,
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: 'power2.out' },
            '-=0.52'
          );
        }

        if (imageWrap) {
          cardTl.fromTo(
            imageWrap,
            { x: -32, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.68, ease: 'power2.out' },
            '-=0.44'
          );
        }

        if (actions) {
          cardTl.fromTo(
            actions,
            { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: 'power2.out',
              clearProps: 'transform',
            },
            '-=0.38'
          );
        }
      });

      // 4. 차량 가격표 섹션 등장 애니메이션
      const priceTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.camper-price-table',
          start: 'top 86%',
          toggleActions: 'play none none reverse',
        },
      });

      if (!isSingleColumn) {
        priceTl
          .fromTo(
            '.camper-price-labels .camper-price-badge',
            { x: -24, scale: 0.92, opacity: 0 },
            {
              x: 0,
              scale: 1,
              opacity: 1,
              duration: 0.58,
              stagger: 0.11,
              ease: 'power3.out',
            }
          )
          .fromTo(
            '.camper-price-divider',
            { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
            {
              clipPath: 'inset(0 0% 0 0)',
              opacity: 1,
              duration: 0.72,
              ease: 'power2.inOut',
            },
            '-=0.42'
          );
      }

      priceTl.fromTo(
        '.camper-price-col',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.1,
          ease: 'power3.out',
        },
        isSingleColumn ? 0 : '-=0.52'
      );

      ScrollTrigger.refresh();
    },
    { scope: scopeRef }
  );
};
