import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import heroKv01 from '../../../../assets/images/hero-main-kv01.jpg';
import heroKv02 from '../../../../assets/images/hero-main-kv02.jpg';
import heroKv03 from '../../../../assets/images/hero-main-kv03.jpg';

interface HeroSlideData {
  id: string;
  image: string;
  titleLines: string[];
  subtitleLines: string[];
}

const HERO_SLIDES: HeroSlideData[] = [
  {
    id: 'kv-01',
    image: heroKv01,
    titleLines: ['길 위에서 시작되는', '우리 가족의 특별한 여행'],
    subtitleLines: [
      '누구나 꿈꾸는 자유로운 캠핑카 라이프, 멜로웨이와 함께라면,',
      '평범한 일상도 사랑하는 가족과 함께하는 특별한 모험과',
      '소중한 추억이 됩니다.',
    ],
  },
  {
    id: 'kv-02',
    image: heroKv02,
    titleLines: ['자연 속에서 누리는', '가장 여유로운 휴식'],
    subtitleLines: [
      '사랑하는 사람들과 함께, 자연이 주는 온전한 평온함을',
      '만끽해보세요. 멜로웨이가 선사하는 특별한 캠핑 라이프가',
      '당신의 일상을 더욱 풍요롭게 만듭니다.',
    ],
  },
  {
    id: 'kv-03',
    image: heroKv03,
    titleLines: ['집보다 더 아늑한', '길 위의 우리 집, MELLOWAY'],
    subtitleLines: [
      '지친 일상에서 벗어나 사랑하는 가족, 반려동물과',
      '함께하는 소중한 시간. 자연을 품은 아늑한 공간에서',
      '우리만의 특별한 추억을 만들어보세요.',
    ],
  },
];

const HERO_SLIDE_INTERVAL_MS = 4000;
const HERO_DISSOLVE_SECONDS = 1.2;

/**
 * 1. 히어로 섹션 (Hero Section)
 * - Sticky 배경 레이어 (Layered Panel Reveal)
 * - 3종 KV 무한 루프 디졸브 전환 및 초기 인트로 타이틀 GSAP 애니메이션 포함
 */
export const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(
    () => {
      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '.navi',
        { y: -30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, delay: 0.1 }
      )
        .fromTo(
          '.hero-slide:first-child .hero-kv-main-title .main-title',
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.0 },
          '-=0.5'
        )
        .fromTo(
          '.hero-slide:first-child .hero-kv-main-title .sub-title',
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9 },
          '-=0.6'
        );
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const slides = slideRefs.current.filter(
      (el): el is HTMLDivElement => el !== null
    );
    if (slides.length < 2) return;

    let currentIdx = 0;

    const hideSlideText = (slideEl: HTMLDivElement) => {
      const mainTitle = slideEl.querySelector('.hero-kv-main-title .main-title');
      const subTitle = slideEl.querySelector('.hero-kv-main-title .sub-title');
      if (!mainTitle || !subTitle) return;

      gsap.killTweensOf([mainTitle, subTitle]);
      gsap.set(mainTitle, { y: 40, opacity: 0 });
      gsap.set(subTitle, { y: 30, opacity: 0 });
    };

    const animateSlideText = (slideEl: HTMLDivElement) => {
      const mainTitle = slideEl.querySelector('.hero-kv-main-title .main-title');
      const subTitle = slideEl.querySelector('.hero-kv-main-title .sub-title');
      if (!mainTitle || !subTitle) return;

      gsap.killTweensOf([mainTitle, subTitle]);
      gsap.fromTo(
        mainTitle,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, ease: 'power3.out' }
      );
      gsap.fromTo(
        subTitle,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, delay: 0.3, ease: 'power3.out' }
      );
    };

    // 초기 상태: 첫 번째 슬라이드만 최상단에 노출
    slides.forEach((slide, idx) => {
      gsap.set(slide, {
        autoAlpha: idx === 0 ? 1 : 0,
        zIndex: idx === 0 ? 2 : 1,
      });
    });

    const timer = window.setInterval(() => {
      const prevEl = slides[currentIdx];
      const nextIdx = (currentIdx + 1) % slides.length;
      const nextEl = slides[nextIdx];

      gsap.killTweensOf([prevEl, nextEl]);
      hideSlideText(nextEl);

      // 이전 슬라이드를 아래에 고정한 채 다음 슬라이드를 위로 부드럽게 디졸브
      gsap.set(prevEl, { autoAlpha: 1, zIndex: 2 });
      gsap.set(nextEl, { autoAlpha: 0, zIndex: 3 });

      gsap.to(nextEl, {
        autoAlpha: 1,
        duration: HERO_DISSOLVE_SECONDS,
        ease: 'power2.inOut',
        onComplete: () => {
          gsap.set(prevEl, { autoAlpha: 0, zIndex: 1 });
          gsap.set(nextEl, { zIndex: 2 });
          animateSlideText(nextEl);
        },
      });

      currentIdx = nextIdx;
    }, HERO_SLIDE_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      gsap.killTweensOf(slides);
      slides.forEach((slide) => {
        const texts = slide.querySelectorAll('.hero-kv-main-title .main-title, .hero-kv-main-title .sub-title');
        gsap.killTweensOf(texts);
      });
    };
  }, []);

  return (
    <section ref={sectionRef} className="hero-section">
      <div className="hero-slider-viewport">
        {HERO_SLIDES.map((slide, index) => {
          const HeadingTag = index === 0 ? 'h1' : 'p';
          return (
            <div
              key={slide.id}
              ref={(el) => {
                slideRefs.current[index] = el;
              }}
              className="hero-slide"
            >
              <div
                className={`hero-slide-bg hero-slide-bg--${slide.id}`}
                style={{ backgroundImage: `url(${slide.image})` }}
              />
              <div className="hero-kv-main-title">
                <HeadingTag className="main-title">
                  {slide.titleLines.map((line, lineIdx) => (
                    <React.Fragment key={line}>
                      {lineIdx > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}
                </HeadingTag>
                <p className="sub-title">
                  {slide.subtitleLines.map((line, lineIdx) => (
                    <React.Fragment key={line}>
                      {lineIdx > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
