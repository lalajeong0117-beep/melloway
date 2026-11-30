import { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

/**
 * Business(파트너스 안내) 페이지 전용 GSAP 인터랙션 모듈
 * - 메인 KV 인트로 애니메이션
 * - WHY CHOOSE US 섹션: 전체 ScrollTrigger 고정(pin) 후 스크롤에 따라 5개 카드가 하나씩 넘겨지며, 5번째 카드 노출 완료 시 핀 해제
 */
export const useBusinessAnimations = (pageRef: RefObject<HTMLDivElement | null>) => {
  useGSAP(
    () => {
      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      // 1) 메인 KV 인트로 애니메이션
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '.business-kv-img',
        { scale: 1.06 },
        { scale: 1, duration: 1.4, ease: 'power2.out' }
      )
        .fromTo(
          '.business-kv-main-title',
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9 },
          '-=1.0'
        )
        .fromTo(
          '.business-kv-sub-title',
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9 },
          '-=0.65'
        );

      // 0) 가맹·제휴 문의 페이지 협업 브랜드 박스: 스크롤 시 메인 KV 아래에서 서랍처럼 내려오는 리빌
      const inquiryKvSection = pageRef.current?.querySelector(
        '.inquiry-kv-section'
      ) as HTMLElement | null;
      const collabSection = pageRef.current?.querySelector(
        '.inquiry-collab-section'
      ) as HTMLElement | null;

      if (inquiryKvSection && collabSection) {
        gsap.fromTo(
          collabSection,
          { yPercent: -100 },
          {
            yPercent: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: inquiryKvSection,
              start: 'top top',
              end: '+=280',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 0-1) 가맹·제휴 문의 페이지 HOW IT WORKS 섹션: 타이틀 + 4개 카드 순차 등장
      const howSection = pageRef.current?.querySelector(
        '.inquiry-how-section'
      ) as HTMLElement | null;

      if (howSection) {
        gsap.fromTo(
          '.inquiry-how-header',
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: howSection,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        gsap.fromTo(
          '.inquiry-how-card',
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.inquiry-how-grid',
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        gsap.fromTo(
          '.inquiry-how-img-wrap',
          { clipPath: 'inset(12% 0% 12% 0% round 15px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 15px)',
            duration: 0.85,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.inquiry-how-grid',
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        gsap.fromTo(
          '.inquiry-how-img',
          { scale: 1.1 },
          {
            scale: 1,
            duration: 1.0,
            stagger: 0.12,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '.inquiry-how-grid',
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 0-2) 가맹·제휴 문의 페이지 폼 섹션 등장
      const inquiryFormSection = pageRef.current?.querySelector(
        '.inquiry-form-section'
      ) as HTMLElement | null;

      if (inquiryFormSection) {
        gsap.fromTo(
          '.inquiry-form-title',
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: inquiryFormSection,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 2) WHY CHOOSE US 섹션: PC/태블릿(>=769px) Pin 슬라이드, 모바일(<=768px) 2열 그리드 순차 등장
      const whySection = pageRef.current?.querySelector(
        '.business-why-section'
      ) as HTMLElement | null;
      const viewport = pageRef.current?.querySelector(
        '.business-why-marquee-viewport'
      ) as HTMLElement | null;
      const track = pageRef.current?.querySelector(
        '.business-why-marquee-track'
      ) as HTMLElement | null;
      const cards = pageRef.current?.querySelectorAll('.business-why-card');

      if (whySection && viewport && track && cards && cards.length > 0) {
        const whyMm = gsap.matchMedia();

        whyMm.add('(min-width: 769px)', () => {
          const getEndX = () =>
            Math.min(0, viewport.offsetWidth - track.scrollWidth - 48);

          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: whySection,
              start: 'top 110px',
              end: () => `+=${Math.max(900, Math.abs(getEndX()) * 1.8)}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          scrollTl.fromTo(
            track,
            { x: 0 },
            {
              x: () => getEndX(),
              ease: 'none',
              duration: 1,
            }
          );
        });

        whyMm.add('(max-width: 768px)', () => {
          gsap.set(track, { x: 0 });
          gsap.fromTo(
            cards,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: whySection,
                start: 'top 82%',
                once: true,
              },
            }
          );
        });
      }

      // 3) 숫자로 보는 MELLOWAY 섹션: 섹션이 화면에 완전히 도달 시 Pin 고정 + 자동 카운트업(왼쪽->오른쪽 순차 정지) 후 핀 해제
      const numbersSection = pageRef.current?.querySelector(
        '.business-numbers-section'
      ) as HTMLElement | null;

      if (numbersSection) {
        gsap.fromTo(
          '.business-number-item',
          { y: 35, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: numbersSection,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        const numberValueEls = gsap.utils.toArray<HTMLElement>(
          '.business-number-value',
          numbersSection
        );

        if (numberValueEls.length > 0) {
          const parsedTargets = numberValueEls.map((el) => {
            const rawText = (
              el.getAttribute('data-target-value') ||
              el.textContent ||
              ''
            ).trim();
            const match = rawText.match(/^(\d+)(.*)$/);
            const targetNum = match ? parseInt(match[1], 10) : 0;
            const suffix = match ? match[2] || '' : '';
            el.textContent = `0${suffix}`;
            return { el, targetNum, suffix };
          });

          let activeCountTl: gsap.core.Timeline | null = null;

          const playCountUp = () => {
            if (activeCountTl) activeCountTl.kill();
            activeCountTl = gsap.timeline();

            parsedTargets.forEach(({ el, targetNum, suffix }, idx) => {
              const counter = { val: 0 };
              el.textContent = `0${suffix}`;

              activeCountTl!.fromTo(
                counter,
                { val: 0 },
                {
                  val: targetNum,
                  duration: 0.85 + idx * 0.25,
                  ease: 'expo.out',
                  onUpdate: () => {
                    el.textContent = `${Math.round(counter.val)}${suffix}`;
                  },
                  onComplete: () => {
                    el.textContent = `${targetNum}${suffix}`;
                  },
                },
                0
              );
            });
          };

          const resetCountUp = () => {
            if (activeCountTl) {
              activeCountTl.kill();
              activeCountTl = null;
            }
            parsedTargets.forEach(({ el, suffix }) => {
              el.textContent = `0${suffix}`;
            });
          };

          ScrollTrigger.create({
            trigger: numbersSection,
            start: 'center center',
            end: '+=650',
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: playCountUp,
            onLeaveBack: resetCountUp,
          });
        }
      }

      // 4) How MELLOWAY Begins 섹션: 섹션 도달 전까지 전체 비노출, 도달 시 순차 등장
      const beginsSection = pageRef.current?.querySelector(
        '.business-begins-section'
      ) as HTMLElement | null;

      if (beginsSection) {
        const beginsTitleWrap = beginsSection.querySelector(
          '.business-begins-title-wrap'
        ) as HTMLElement | null;
        const beginsSteps = gsap.utils.toArray<HTMLElement>(
          '.business-begins-step',
          beginsSection
        );

        if (beginsTitleWrap && beginsSteps.length > 0) {
          gsap.set(beginsTitleWrap, { y: 35, opacity: 0 });
          gsap.set(beginsSteps, { y: 30, opacity: 0 });

          const beginsTl = gsap.timeline({ paused: true });

          beginsTl
            .to(beginsTitleWrap, {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power2.out',
            })
            .to(
              beginsSteps,
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.1,
                ease: 'power2.out',
              },
              '-=0.35'
            );

          ScrollTrigger.create({
            trigger: beginsSection,
            start: 'top 22%',
            invalidateOnRefresh: true,
            onEnter: () => beginsTl.play(),
            onLeaveBack: () => beginsTl.reverse(),
          });
        }
      }

      // 5) 맞춤형 창업 플랜 섹션: 타이틀 그룹 등장
      const plansSection = pageRef.current?.querySelector(
        '.business-plans-section'
      ) as HTMLElement | null;

      if (plansSection) {
        gsap.fromTo(
          ['.business-plans-header', '.business-plans-tabs'],
          { y: 35, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: plansSection,
              start: 'top 120px',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          }
        );

        const compareWrap = plansSection.querySelector(
          '.business-plans-compare-wrap'
        ) as HTMLElement | null;
        const vsCol = plansSection.querySelector(
          '.business-plan-vs-col'
        ) as HTMLElement | null;

        if (compareWrap) {
          const mm = gsap.matchMedia();

          mm.add('(min-width: 1201px)', () => {
            const getHalfGap = () => (vsCol ? vsCol.offsetWidth / 2 : 134);

            const doorTl = gsap.timeline({
              scrollTrigger: {
                trigger: plansSection,
                start: 'top 120px',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            });

            doorTl
              .fromTo(
                ['.business-plan-card--melloway', '.business-plan-total-pill--melloway'],
                { x: () => getHalfGap() },
                {
                  x: 0,
                  duration: 0.95,
                  ease: 'power3.out',
                },
                0
              )
              .fromTo(
                ['.business-plan-card--competitor', '.business-plan-total-pill--competitor'],
                { x: () => -getHalfGap() },
                {
                  x: 0,
                  duration: 0.95,
                  ease: 'power3.out',
                },
                0
              )
              .fromTo(
                ['.business-plan-vs-col', '.business-plan-total-label'],
                { opacity: 0, scale: 0.92 },
                {
                  opacity: 1,
                  scale: 1,
                  duration: 0.7,
                  ease: 'power2.out',
                },
                0.22
              );
          });

          mm.add('(max-width: 1200px)', () => {
            gsap.fromTo(
              ['.business-plan-card', '.business-plan-total-pill'],
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.75,
                stagger: 0.12,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: plansSection,
                  start: 'top 120px',
                  toggleActions: 'play none none reverse',
                  invalidateOnRefresh: true,
                },
              }
            );
          });
        }
      }

      // 모든 핀(pin) 및 폰트/이미지 레이아웃 반영을 위해 ScrollTrigger 좌표 재계산
      ScrollTrigger.refresh();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          ScrollTrigger.refresh();
        });
      }
    },
    { scope: pageRef }
  );
};
