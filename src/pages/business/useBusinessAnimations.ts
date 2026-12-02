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

      // 2) WHY CHOOSE US 섹션: PC/태블릿(>=769px) Pin 고정 + 가로 슬라이드, 모바일(<=768px) Pin 없이 스크롤 연동 가로 슬라이드만 유지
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
        const whyTitle = whySection.querySelector(
          '.business-why-title'
        ) as HTMLElement | null;
        const whyRevealTargets = whyTitle ? [whyTitle, viewport] : [viewport];

        gsap.fromTo(
          whyRevealTargets,
          { y: 35, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: whySection,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          }
        );

        const whyMm = gsap.matchMedia();

        whyMm.add('(min-width: 769px)', () => {
          const getEndX = () =>
            Math.min(0, viewport.offsetWidth - track.scrollWidth - 48);

          gsap.set(track, { x: 0 });

          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: whySection,
              start: 'top 110px',
              end: () => `+=${Math.max(1300, Math.abs(getEndX()) * 2.4)}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.9,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          scrollTl
            .to({}, { duration: 0.04 })
            .fromTo(
              track,
              { x: 0 },
              {
                x: () => getEndX(),
                ease: 'power1.inOut',
                duration: 1,
              }
            )
            // 가로 슬라이드 완료 후 한 박자 핀 유지 뒤 아래 섹션으로 자연스럽게 이동
            .to({}, { duration: 0.34 });
        });

        whyMm.add('(max-width: 768px)', () => {
          const getEndX = () =>
            Math.min(0, viewport.offsetWidth - track.scrollWidth - 20);

          gsap.fromTo(
            track,
            { x: 0 },
            {
              x: () => getEndX(),
              ease: 'none',
              scrollTrigger: {
                trigger: whySection,
                start: 'top 85%',
                end: 'bottom 15%',
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }

      // 3) 숫자로 보는 MELLOWAY 섹션: Pin 고정 없이 자연스럽게 진입하며 순차 등장 + 자동 카운트업(왼쪽->오른쪽 순차 정지)
      const numbersSection = pageRef.current?.querySelector(
        '.business-numbers-section'
      ) as HTMLElement | null;

      if (numbersSection) {
        const numbersTitle = numbersSection.querySelector(
          '.business-numbers-title'
        ) as HTMLElement | null;

        if (numbersTitle) {
          gsap.fromTo(
            numbersTitle,
            { y: 35, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: numbersSection,
                start: 'top 84%',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        }

        gsap.fromTo(
          '.business-number-item',
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            delay: 0.1,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: numbersSection,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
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
            start: 'top 78%',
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

      // 5) 맞춤형 창업 플랜 섹션:
      //    - 1차(top 65%): 빈 화면에서 타이틀/서브타이틀 먼저 등장 -> 뒤이어 탭 버튼과 닫힌 비교안 카드가 천천히 함께 떠오름
      //    - 2차(top 150px): 조금 더 스크롤 시 좌우 카드가 열리며 중앙 비교 목록(VS) 등장 (기존 비교안 애니메이션 유지)
      const plansSection = pageRef.current?.querySelector(
        '.business-plans-section'
      ) as HTMLElement | null;

      if (plansSection) {
        const plansHeader = plansSection.querySelector(
          '.business-plans-header'
        ) as HTMLElement | null;
        const plansTabs = plansSection.querySelector(
          '.business-plans-tabs'
        ) as HTMLElement | null;
        const compareWrap = plansSection.querySelector(
          '.business-plans-compare-wrap'
        ) as HTMLElement | null;
        const vsCol = plansSection.querySelector(
          '.business-plan-vs-col'
        ) as HTMLElement | null;

        if (plansHeader && plansTabs && compareWrap) {
          const introTl = gsap.timeline({
            scrollTrigger: {
              trigger: plansSection,
              start: 'top 65%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          });

          introTl
            .fromTo(
              plansHeader,
              { y: 44, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }
            )
            .fromTo(
              [plansTabs, compareWrap],
              { y: 40, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 1.05,
                ease: 'power2.out',
              },
              '+=0.08'
            );
        }

        if (compareWrap) {
          const mm = gsap.matchMedia();

          mm.add('(min-width: 1201px)', () => {
            const getHalfGap = () => (vsCol ? vsCol.offsetWidth / 2 : 134);

            const doorTl = gsap.timeline({
              scrollTrigger: {
                trigger: plansSection,
                start: 'top 150px',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            });

            doorTl
              .fromTo(
                [
                  '.business-plans-tabs',
                  '.business-plan-card--melloway',
                  '.business-plan-total-pill--melloway',
                ],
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
              ['.business-plan-rows-box', '.business-plans-total-row'],
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.75,
                stagger: 0.12,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: plansSection,
                  start: 'top 35%',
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
