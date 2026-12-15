import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CAMPER_LIST, CamperItem } from '@/data/campers';
import { ROUTES } from '@/constants/routes';
import { Button } from '@/components/common';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface SlideItem {
  key: string;
  carIndex: number;
  camper: CamperItem;
}

/**
 * 2. 캠핑카 쇼케이스 섹션 (Camper Section)
 * - 4종 캠핑카 센터형 무한 루프 캐러셀 (양옆 클론 포함 8슬라이드)
 * - 좌우 버튼 / 포인터 드래그 / 리사이즈 대응
 */
const PIN_STEP_PROGRESS = [0.05, 0.38, 0.72, 1] as const;

const getCarIndexFromProgress = (progress: number): number => {
  if (progress < 0.3) return 0;
  if (progress < 0.62) return 1;
  if (progress < 0.9) return 2;
  return 3;
};

export const CamperSection: React.FC = () => {
  const panelWrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);

  const [currentIndex, setCurrentIndex] = useState<number>(2);
  const currentIndexRef = useRef<number>(2);
  const isAnimatingRef = useRef<boolean>(false);

  // 8개 슬라이드 구성: [clone(2), clone(3), real(0), real(1), real(2), real(3), clone(0), clone(1)]
  const slides: SlideItem[] = useMemo(() => {
    const order = [2, 3, 0, 1, 2, 3, 0, 1];
    return order.map((carIndex, idx) => ({
      key: `slide-${idx}-${CAMPER_LIST[carIndex].id}`,
      carIndex,
      camper: CAMPER_LIST[carIndex],
    }));
  }, []);

  const activeCar = useMemo(() => {
    const realIndex = ((currentIndex - 2) % 4 + 4) % 4;
    return CAMPER_LIST[realIndex];
  }, [currentIndex]);

  const getTargetX = useCallback((idx: number): number => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return 0;

    const slideEl = track.children[idx] as HTMLElement | undefined;
    if (!slideEl) return 0;

    const viewportCenter = viewport.offsetWidth / 2;
    const slideCenter = slideEl.offsetLeft + slideEl.offsetWidth / 2;
    return viewportCenter - slideCenter;
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number, immediate = false) => {
      const track = trackRef.current;
      if (!track) return;

      if (isAnimatingRef.current && !immediate) {
        if (nextIndex === currentIndexRef.current) return;
        gsap.killTweensOf(track);
      }

      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex);

      const targetX = getTargetX(nextIndex);

      if (immediate) {
        gsap.killTweensOf(track);
        gsap.set(track, { x: targetX });
        isAnimatingRef.current = false;
        return;
      }

      isAnimatingRef.current = true;
      gsap.to(track, {
        x: targetX,
        duration: 0.65,
        ease: 'power3.out',
        onComplete: () => {
          let snappedIndex = nextIndex;
          if (nextIndex >= 6) {
            snappedIndex = nextIndex - 4;
          } else if (nextIndex <= 1) {
            snappedIndex = nextIndex + 4;
          }

          if (snappedIndex !== nextIndex) {
            currentIndexRef.current = snappedIndex;
            setCurrentIndex(snappedIndex);
            gsap.set(track, { x: getTargetX(snappedIndex) });
          }
          isAnimatingRef.current = false;
        },
      });
    },
    [getTargetX]
  );

  const smoothScrollTo = useCallback((targetY: number) => {
    scrollTweenRef.current?.kill();
    isProgrammaticScrollRef.current = true;
    const scrollProxy = { y: window.scrollY };
    scrollTweenRef.current = gsap.to(scrollProxy, {
      y: targetY,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        window.scrollTo(0, scrollProxy.y);
      },
      onComplete: () => {
        isProgrammaticScrollRef.current = false;
        scrollTweenRef.current = null;
      },
      onInterrupt: () => {
        isProgrammaticScrollRef.current = false;
        scrollTweenRef.current = null;
      },
    });
  }, []);

  const syncScrollToCarIndex = useCallback(
    (carIndex: number) => {
      const st = pinTriggerRef.current;
      if (!st) return;

      const isMobile = window.matchMedia('(max-width: 768px)').matches;
      if (isMobile) {
        if (carIndex === 3 && window.scrollY <= st.end + 50) {
          // 모바일에서 GRAND CRUISER 도달 시 핀 해제 지점으로 이동
          smoothScrollTo(st.end);
        } else if (
          carIndex !== 3 &&
          window.scrollY >= st.start - 50 &&
          window.scrollY <= st.end + 50
        ) {
          // 모바일에서 GRAND CRUISER 외 차량(URBAN ESCAPE 복귀 등)일 때 핀 유지
          if (window.scrollY < st.start || window.scrollY >= st.end) {
            smoothScrollTo(st.start + 10);
          }
        }
        return;
      }

      // 아직 섹션에 진입하지 않았거나 핀 구간 내에 있을 때만 스크롤 위치 동기화
      if (window.scrollY <= st.end + 50) {
        const ratio = PIN_STEP_PROGRESS[carIndex] ?? 0;
        const targetY = st.start + (st.end - st.start) * ratio;
        smoothScrollTo(targetY);
      }
    },
    [smoothScrollTo]
  );

  const handleNextClick = useCallback(() => {
    const nextIndex = currentIndexRef.current + 1;
    const nextRealIndex = ((nextIndex - 2) % 4 + 4) % 4;
    goToSlide(nextIndex);
    syncScrollToCarIndex(nextRealIndex);
  }, [goToSlide, syncScrollToCarIndex]);

  const handlePrevClick = useCallback(() => {
    const prevIndex = currentIndexRef.current - 1;
    const prevRealIndex = ((prevIndex - 2) % 4 + 4) % 4;
    goToSlide(prevIndex);
    syncScrollToCarIndex(prevRealIndex);
  }, [goToSlide, syncScrollToCarIndex]);

  // 초기 위치 잡기 및 리사이즈 대응
  useEffect(() => {
    const handleResize = () => {
      goToSlide(currentIndexRef.current, true);
    };

    // 이미지/폰트 레이아웃 확정 후 초기 중앙 정렬
    const timer = setTimeout(() => {
      goToSlide(currentIndexRef.current, true);
    }, 50);

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [goToSlide]);

  // 드래그 / 스와이프 핸들링
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    let startX = 0;
    let isDragging = false;

    const onPointerDown = (e: PointerEvent) => {
      if (isAnimatingRef.current) return;
      isDragging = true;
      startX = e.clientX;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      const diff = e.clientX - startX;
      if (Math.abs(diff) > 50) {
        if (diff < 0) {
          handleNextClick();
        } else {
          handlePrevClick();
        }
      }
    };

    viewport.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      viewport.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [handleNextClick, handlePrevClick]);

  // ScrollTrigger 섹션 핀 고정 + 타이틀 및 정보 등장 애니메이션
  useGSAP(
    () => {
      if (panelWrapRef.current) {
        pinTriggerRef.current = ScrollTrigger.create({
          trigger: panelWrapRef.current,
          start: 'top top',
          end: '+=1200',
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (isProgrammaticScrollRef.current) return;
            // 모바일(<=768px)에서는 스크롤이 아닌 직접 스와이프/버튼으로만 차량 전환
            if (window.matchMedia('(max-width: 768px)').matches) return;
            const targetCarIndex = getCarIndexFromProgress(self.progress);
            const currentRealIndex = ((currentIndexRef.current - 2) % 4 + 4) % 4;
            if (targetCarIndex !== currentRealIndex) {
              goToSlide(targetCarIndex + 2);
            }
          },
        });
      }

      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      gsap.fromTo(
        '.camper-section .section-title',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.main-sec02-content',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          delay: 0.2,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.main-sec02-content',
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    },
    { scope: panelWrapRef }
  );

  return (
    <div ref={panelWrapRef} className="camper-panel-wrap">
      <section ref={sectionRef} className="camper-section">
        <h2 className="h1-title section-title">어디로든 떠날 준비가 되었다면</h2>

        <div className="van-showcase">
          <Button
            variant="slide-nav"
            className="prev-btn"
            ariaLabel="이전 캠핑카"
            onClick={handlePrevClick}
          >
            <img
              src="/assets/images/icon/left-white-icon.svg"
              alt="이전"
              width={29}
              height={50}
            />
          </Button>

          <div ref={viewportRef} className="van-carousel-viewport">
            <div ref={trackRef} className="van-carousel-track">
              {slides.map((slide, idx) => (
                <div
                  key={slide.key}
                  className={`camper-slide ${idx === currentIndex ? 'is-active' : ''}`}
                  data-car-index={slide.carIndex}
                >
                  <img
                    src={slide.camper.image}
                    alt={slide.camper.name}
                    className="camper-slide-img"
                    width={slide.camper.width}
                    height={slide.camper.height}
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          </div>

          <Button
            variant="slide-nav"
            className="next-btn"
            ariaLabel="다음 캠핑카"
            onClick={handleNextClick}
          >
            <img
              src="/assets/images/icon/right-white-icon.svg"
              alt="다음"
              width={29}
              height={50}
            />
          </Button>
        </div>

        {/* 메인 & 서브 콘텐츠 및 더보기 버튼 */}
        <div className="main-sec02-content">
          <div className="main-sec02-car-name">
            <h3 className="main-car-title">{activeCar.name}</h3>
            <p className="sub-car-info">{activeCar.info}</p>
          </div>
          <Button variant="more" to={`${ROUTES.CAMPERS_MELLOWAY}?car=${activeCar.id}`}>
            더보기
          </Button>
        </div>
      </section>
    </div>
  );
};
