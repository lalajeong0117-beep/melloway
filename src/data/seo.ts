import { ROUTES } from '@/constants/routes';

export const SITE_ORIGIN = 'https://melloway-theta.vercel.app';
export const SITE_URL = `${SITE_ORIGIN}/`;
export const SITE_NAME = 'MELLOWAY';
export const DEFAULT_LOCALE = 'ko_KR';

export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/images/OG%20Image%20-%201200x630.jpg`;
export const DEFAULT_OG_IMAGE_ALT = '멜로웨이 MELLOWAY 캠핑카 대여·예약과 가맹 창업';
export const DEFAULT_TWITTER_IMAGE = `${SITE_ORIGIN}/assets/images/OG%20Image%20-%201200x600.jpg`;

export type RobotsDirective = 'index, follow' | 'noindex, follow';

export interface PageSeoMeta {
  title: string;
  description: string;
  canonical: string | null;
  robots: RobotsDirective;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth: number;
  ogImageHeight: number;
  ogImageType: string;
  twitterImage: string;
  twitterImageAlt: string;
}

interface SeoPreset {
  title: string;
  description: string;
  canonicalPath: string | null;
  robots?: RobotsDirective;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageType?: string;
  twitterImage?: string;
  twitterImageAlt?: string;
}

interface NoticeSeoEntry {
  id: number;
  title: string;
  description: string;
}

const KV_IMAGE_WIDTH = 1920;
const KV_IMAGE_HEIGHT = 850;
const CAMPER_GALLERY_WIDTH = 1440;
const CAMPER_GALLERY_HEIGHT = 500;

const buildSeoMeta = (preset: SeoPreset): PageSeoMeta => {
  const normalizedPath =
    preset.canonicalPath === null
      ? null
      : preset.canonicalPath === '/'
        ? '/'
        : preset.canonicalPath.startsWith('/')
          ? preset.canonicalPath
          : `/${preset.canonicalPath}`;

  const ogImage = preset.ogImage ?? DEFAULT_OG_IMAGE;
  const ogImageAlt = preset.ogImageAlt ?? preset.title;
  const twitterImage = preset.twitterImage ?? preset.ogImage ?? DEFAULT_TWITTER_IMAGE;
  const twitterImageAlt = preset.twitterImageAlt ?? ogImageAlt;

  return {
    title: preset.title,
    description: preset.description,
    canonical: normalizedPath ? `${SITE_ORIGIN}${normalizedPath}` : null,
    robots: preset.robots ?? 'index, follow',
    ogType: preset.ogType ?? 'website',
    ogImage,
    ogImageAlt,
    ogImageWidth: preset.ogImageWidth ?? 1200,
    ogImageHeight: preset.ogImageHeight ?? 630,
    ogImageType: preset.ogImageType ?? 'image/jpeg',
    twitterImage,
    twitterImageAlt,
  };
};

export const NOT_FOUND_SEO_META: PageSeoMeta = buildSeoMeta({
  title: '페이지를 찾을 수 없습니다 | 멜로웨이 MELLOWAY',
  description:
    '요청하신 페이지를 찾을 수 없습니다. 멜로웨이 메인 페이지 또는 캠핑카 라인업, 지점 안내 페이지로 이동해 주세요.',
  canonicalPath: null,
  robots: 'noindex, follow',
  ogImage: DEFAULT_OG_IMAGE,
  ogImageAlt: DEFAULT_OG_IMAGE_ALT,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterImage: DEFAULT_TWITTER_IMAGE,
  twitterImageAlt: DEFAULT_OG_IMAGE_ALT,
});

export const DEFAULT_SEO_META: PageSeoMeta = buildSeoMeta({
  title: '캠핑카 대여·렌트 | 멜로웨이 MELLOWAY',
  description:
    '가족과 함께 떠나는 캠핑카 여행, 멜로웨이(MELLOWAY)에서 4종 캠핑카 라인업과 전국 지점을 확인하고 실시간 예약부터 가맹 창업 안내까지 만나보세요.',
  canonicalPath: ROUTES.HOME,
  ogImage: DEFAULT_OG_IMAGE,
  ogImageAlt: DEFAULT_OG_IMAGE_ALT,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterImage: DEFAULT_TWITTER_IMAGE,
  twitterImageAlt: DEFAULT_OG_IMAGE_ALT,
});

const STATIC_ROUTE_SEO_MAP: Record<string, SeoPreset> = {
  [ROUTES.HOME]: {
    title: DEFAULT_SEO_META.title,
    description: DEFAULT_SEO_META.description,
    canonicalPath: ROUTES.HOME,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterImage: DEFAULT_TWITTER_IMAGE,
    twitterImageAlt: DEFAULT_OG_IMAGE_ALT,
  },
  [ROUTES.ABOUT_BRAND]: {
    title: '멜로웨이 브랜드 소개 | 캠핑카 여행 브랜드',
    description:
      '자유로운 여행(FREEDOM), 함께하는 성장(TOGETHER), 새로운 가능성(POSSIBILITY)을 추구하는 캠핑카 여행 브랜드 멜로웨이의 철학과 헤리티지를 소개합니다.',
    canonicalPath: ROUTES.ABOUT_BRAND,
    ogImage: `${SITE_ORIGIN}/assets/images/brand-intro-kv.jpg`,
    ogImageAlt: '멜로웨이 브랜드 소개 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.ABOUT_BRANCHES]: {
    title: '캠핑카 대여 지점 안내 | 멜로웨이',
    description:
      '파주, 수원, 춘천, 강릉, 영월, 태안, 대전, 광주, 대구, 부산, 제주 등 전국 11개 멜로웨이 캠핑카 대여 지점의 주소, 연락처, 운영시간을 확인하고 온라인 예약을 진행하세요.',
    canonicalPath: ROUTES.ABOUT_BRANCHES,
    ogImage: `${SITE_ORIGIN}/assets/images/Store_kv.jpg`,
    ogImageAlt: '멜로웨이 전국 지점 안내 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.BUSINESS_INFO]: {
    title: '캠핑카 가맹 창업 안내 | 멜로웨이 파트너스',
    description:
      '본사 투자형 운영 모델과 통합 예약·차량 관리 시스템, A·B·C 맞춤형 창업 플랜까지 멜로웨이 파트너스의 캠핑카 가맹 창업 경쟁력과 지원 체계를 확인하세요.',
    canonicalPath: ROUTES.BUSINESS_INFO,
    ogImage: `${SITE_ORIGIN}/assets/images/partners-main-kv.jpg`,
    ogImageAlt: '멜로웨이 파트너스 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.BUSINESS_INQUIRY]: {
    title: '캠핑카 가맹·제휴 문의 | 멜로웨이',
    description:
      '멜로웨이 캠핑카 가맹 창업, 브랜드 제휴 및 사업 협력에 관한 상담을 신청하고 원하는 일정에 맞춘 본사 방문 또는 비대면 상담을 예약하세요.',
    canonicalPath: ROUTES.BUSINESS_INQUIRY,
    ogImage: `${SITE_ORIGIN}/assets/images/franchise-main-kv.jpg`,
    ogImageAlt: '멜로웨이 가맹 및 제휴 문의 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.CAMPERS_LIST]: {
    title: '캠핑카 종류 및 라인업 | 멜로웨이',
    description:
      '2인승 URBAN ESCAPE, 5인승 ADVENTURE VAN, 4인승 RETRO HOME, 6인승 GRAND CRUISER까지 멜로웨이 캠핑카 4종 라인업과 요금표, 맞춤 캠핑 패키지를 확인하세요.',
    canonicalPath: ROUTES.CAMPERS_LIST,
    ogImage: `${SITE_ORIGIN}/assets/images/campers-kv.jpg`,
    ogImageAlt: '멜로웨이 캠핑카 라인업 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.CAMPERS_MELLOWAY]: {
    title: 'URBAN ESCAPE 캠핑카 상세 정보 | 멜로웨이',
    description:
      '도심과 자연을 가볍게 오가는 2인승 소형 캠핑카 URBAN ESCAPE. 승차 2인·취침 2인, 팝업루프와 어닝 등 주요 제원과 실내 갤러리를 확인하세요.',
    canonicalPath: ROUTES.CAMPERS_MELLOWAY,
    ogImage: `${SITE_ORIGIN}/assets/images/urban-escape-img1.jpg`,
    ogImageAlt: 'URBAN ESCAPE 캠핑카 상세 이미지',
    ogImageWidth: CAMPER_GALLERY_WIDTH,
    ogImageHeight: CAMPER_GALLERY_HEIGHT,
  },
  [ROUTES.CAMPERS_RESERVATION]: {
    title: '캠핑카 실시간 예약 | 멜로웨이',
    description:
      '원하는 지점과 대여 일정, 탑승 인원, 캠핑카 모델을 선택해 멜로웨이 캠핑카 예약을 진행하세요.',
    canonicalPath: ROUTES.CAMPERS_RESERVATION,
    robots: 'noindex, follow',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterImage: DEFAULT_TWITTER_IMAGE,
    twitterImageAlt: DEFAULT_OG_IMAGE_ALT,
  },
  [ROUTES.CAMPERS_RESERVATION_OPTIONS]: {
    title: '예약 패키지·옵션 선택 | 멜로웨이',
    description:
      '캠핑카 예약에 필요한 맞춤 캠핑 패키지 및 추가 대여 옵션을 선택하세요.',
    canonicalPath: ROUTES.CAMPERS_RESERVATION_OPTIONS,
    robots: 'noindex, follow',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterImage: DEFAULT_TWITTER_IMAGE,
    twitterImageAlt: DEFAULT_OG_IMAGE_ALT,
  },
  [ROUTES.CAMPERS_RESERVATION_INFO]: {
    title: '예약자 정보 입력 및 결제 | 멜로웨이',
    description:
      '캠핑카 예약을 위한 예약자 정보, 결제 정보 입력 및 이용 약관 동의를 진행하세요.',
    canonicalPath: ROUTES.CAMPERS_RESERVATION_INFO,
    robots: 'noindex, follow',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterImage: DEFAULT_TWITTER_IMAGE,
    twitterImageAlt: DEFAULT_OG_IMAGE_ALT,
  },
  [ROUTES.CAMPERS_RESERVATION_COMPLETE]: {
    title: '캠핑카 예약 완료 | 멜로웨이',
    description: '멜로웨이 캠핑카 예약이 성공적으로 완료되었습니다.',
    canonicalPath: ROUTES.CAMPERS_RESERVATION_COMPLETE,
    robots: 'noindex, follow',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterImage: DEFAULT_TWITTER_IMAGE,
    twitterImageAlt: DEFAULT_OG_IMAGE_ALT,
  },
  [ROUTES.SUPPORT_NOTICE]: {
    title: '멜로웨이 공지사항 | 캠핑카 대여 안내',
    description:
      '차량 보험, 안전 수칙, 예약 취소·환불 기준, 전국 가맹점 픽업 안내 등 멜로웨이 캠핑카 이용을 위한 공식 공지사항을 확인하세요.',
    canonicalPath: ROUTES.SUPPORT_NOTICE,
    ogImage: `${SITE_ORIGIN}/assets/images/Support_KV.jpg`,
    ogImageAlt: '멜로웨이 공지사항 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.SUPPORT_FAQ]: {
    title: '캠핑카 대여 FAQ | 멜로웨이 자주 묻는 질문',
    description:
      '캠핑카 예약·변경, 운전면허·나이 자격, 보험·자기부담금, 고장·사고 대처, 인수·반납, 부가상품 등 자주 묻는 질문과 답변을 확인하세요.',
    canonicalPath: ROUTES.SUPPORT_FAQ,
    ogImage: `${SITE_ORIGIN}/assets/images/Support_KV.jpg`,
    ogImageAlt: '멜로웨이 자주 묻는 질문 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.SUPPORT_EVENTS]: {
    title: '캠핑카 대여 이벤트 및 혜택 | 멜로웨이',
    description:
      '생일자 10% 할인, 4인 이상 그룹 15% 할인, 도그데이 7% 할인, 반려견 어메니티 증정 등 현재 진행 중인 멜로웨이 시즌 혜택과 프로모션을 만나보세요.',
    canonicalPath: ROUTES.SUPPORT_EVENTS,
    ogImage: `${SITE_ORIGIN}/assets/images/event-kv.jpg`,
    ogImageAlt: '멜로웨이 이벤트 및 혜택 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
  [ROUTES.SUPPORT_CONTACT]: {
    title: '멜로웨이 고객 문의 | 캠핑카 대여 상담',
    description:
      '캠핑카 예약·대여, 차량·옵션, 변경·취소·환불, 지점 이용 및 픽업 관련 궁금한 점을 멜로웨이 1:1 온라인 문의를 통해 간편하게 상담받으세요.',
    canonicalPath: ROUTES.SUPPORT_CONTACT,
    ogImage: `${SITE_ORIGIN}/assets/images/Support_KV.jpg`,
    ogImageAlt: '멜로웨이 1:1 문의하기 메인 비주얼',
    ogImageWidth: KV_IMAGE_WIDTH,
    ogImageHeight: KV_IMAGE_HEIGHT,
  },
};

const CAMPER_DETAIL_SEO_MAP: Record<string, SeoPreset> = {
  'urban-escape': {
    title: 'URBAN ESCAPE 캠핑카 상세 정보 | 멜로웨이',
    description:
      '도심과 자연을 가볍게 오가는 2인승 소형 캠핑카 URBAN ESCAPE. 승차 2인·취침 2인, 팝업루프와 어닝 등 주요 제원과 실내 갤러리를 확인하세요.',
    canonicalPath: `${ROUTES.CAMPERS_MELLOWAY}?car=urban-escape`,
    ogImage: `${SITE_ORIGIN}/assets/images/urban-escape-img1.jpg`,
    ogImageAlt: 'URBAN ESCAPE 캠핑카 상세 이미지',
    ogImageWidth: CAMPER_GALLERY_WIDTH,
    ogImageHeight: CAMPER_GALLERY_HEIGHT,
  },
  'adventure-van': {
    title: 'ADVENTURE VAN 캠핑카 상세 정보 | 멜로웨이',
    description:
      '넉넉한 실내 공간과 주행 안정성을 갖춘 5인승 중형 밴 캠핑카 ADVENTURE VAN. 빌트인 주방, 무시동 히터, 팝업루프 제원과 실내 갤러리를 확인하세요.',
    canonicalPath: `${ROUTES.CAMPERS_MELLOWAY}?car=adventure-van`,
    ogImage: `${SITE_ORIGIN}/assets/images/adventure-van-img1.jpg`,
    ogImageAlt: 'ADVENTURE VAN 캠핑카 상세 이미지',
    ogImageWidth: CAMPER_GALLERY_WIDTH,
    ogImageHeight: CAMPER_GALLERY_HEIGHT,
  },
  'retro-home': {
    title: 'RETRO HOME 캠핑카 상세 정보 | 멜로웨이',
    description:
      '아늑한 레트로 감성과 반려동물 동반 펫 프렌들리 설계를 갖춘 4인승 클래스 C 모터홈 RETRO HOME. 독립 욕실, 풀사이즈 주방, 전동 어닝 제원을 확인하세요.',
    canonicalPath: `${ROUTES.CAMPERS_MELLOWAY}?car=retro-home`,
    ogImage: `${SITE_ORIGIN}/assets/images/retro-home-img1.jpg`,
    ogImageAlt: 'RETRO HOME 캠핑카 상세 이미지',
    ogImageWidth: CAMPER_GALLERY_WIDTH,
    ogImageHeight: CAMPER_GALLERY_HEIGHT,
  },
  'grand-cruiser': {
    title: 'GRAND CRUISER 캠핑카 상세 정보 | 멜로웨이',
    description:
      '독립 후면 침실과 호텔급 편의시설을 갖춘 6인승 플래그십 대형 모터홈 GRAND CRUISER. 풀옵션 주방·욕실과 대가족 여행용 제원 및 갤러리를 확인하세요.',
    canonicalPath: `${ROUTES.CAMPERS_MELLOWAY}?car=grand-cruiser`,
    ogImage: `${SITE_ORIGIN}/assets/images/grand-cruiser-img1.jpg`,
    ogImageAlt: 'GRAND CRUISER 캠핑카 상세 이미지',
    ogImageWidth: CAMPER_GALLERY_WIDTH,
    ogImageHeight: CAMPER_GALLERY_HEIGHT,
  },
};

const NOTICE_DETAIL_SEO_LIST: readonly NoticeSeoEntry[] = [
  {
    id: 10,
    title: '차량 보험 적용 범위 및 사고 발생 시 대처 안내',
    description:
      '멜로웨이 캠핑카 이용 전 보험 적용 범위, 자기부담금, 보상 제외 사항과 사고 발생 시 안전 확보 및 보험 접수 대처 절차를 안내합니다.',
  },
  {
    id: 9,
    title: '안전한 캠핑 여행을 위한 차량 사용·안전 수칙 안내',
    description:
      '출발 전 차량 높이와 폭 확인, 주행 중 안전벨트 착용, 조리·전기·가스 설비 안전 사용 등 안전한 캠핑카 여행을 위한 수칙을 안내합니다.',
  },
  {
    id: 8,
    title: '캠핑카 예약 변경 및 취소·환불 기준 안내',
    description:
      '이용 날짜·차종·대여 기간 변경 절차와 예약 취소 시점별 위약금 및 환불 기준을 안내합니다.',
  },
  {
    id: 7,
    title: '캠핑카 기본 제공 물품 및 추가 대여 옵션 안내',
    description:
      '차종과 지점별 기본 제공 침구류·조리도구 확인 방법 및 추가 대여 물품 예약 이용 기준을 안내합니다.',
  },
  {
    id: 6,
    title: '전국 가맹점 운영시간 및 차량 픽업 장소 안내',
    description:
      '지점별 운영시간, 차량 인수·반납 가능 시간, 픽업 장소 확인 및 도착 지연 시 사전 연락 기준을 안내합니다.',
  },
  {
    id: 5,
    title: '반려동물 동반 탑승 규정 및 전용 케어 서비스 안내',
    description:
      '펫 프렌들리 패키지·반려동물 클리닝 케어 사전 선택 필수 규정 및 실내 위생·방수 커버 이용 기준을 안내합니다.',
  },
  {
    id: 4,
    title: '운전면허 자격 요건 및 추가 운전자 등록 기준 안내',
    description:
      '대여자 만 26세 이상·운전 경력 1년 이상 자격 요건, 차종별 면허 구분 및 추가 운전자 사전 무료 등록 기준을 안내합니다.',
  },
  {
    id: 3,
    title: '동절기 캠핑카 동파 예방 및 무시동 히터 사용 안내',
    description:
      '영하권 동절기 배관·청수·오수 탱크 동파 예방 방법과 무시동 히터 가동, 환기 및 일산화탄소 경보기 점검 수칙을 안내합니다.',
  },
  {
    id: 2,
    title: '캠핑카 대여·반납 절차 및 이용 안내',
    description:
      '픽업 15분 전 도착, 운전면허 확인 및 차량 외관·장비 점검부터 반납 시 최종 확인 절차까지 대여·반납 과정을 안내합니다.',
  },
  {
    id: 1,
    title: '차량 반납 시 연료 충전 및 실내 정리 기준 안내',
    description:
      '캠핑카 반납 시 연료 Full 충전 기준과 분리배출, 기본 제공 식기류·조리 도구 정리 기준을 안내합니다.',
  },
];

const NOTICE_DETAIL_SEO_MAP = new Map<number, NoticeSeoEntry>(
  NOTICE_DETAIL_SEO_LIST.map((entry) => [entry.id, entry])
);

export const VALID_CAMPER_IDS = new Set<string>(Object.keys(CAMPER_DETAIL_SEO_MAP));
export const VALID_NOTICE_IDS = new Set<number>(NOTICE_DETAIL_SEO_MAP.keys());

export const normalizePathname = (pathname: string): string => {
  if (!pathname || pathname === '/') return '/';
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed || '/';
};

/**
 * 현재 라우트 경로와 쿼리 파라미터를 기반으로 페이지별 SEO 메타데이터를 반환합니다.
 * - 순수 함수로 작성되어 클라이언트 SPA와 향후 빌드 시 Pre-rendering에서 공통으로 재사용할 수 있습니다.
 */
export const resolveSeoMeta = (pathname: string, search = ''): PageSeoMeta => {
  const normalizedPath = normalizePathname(pathname);
  const params = new URLSearchParams(search);

  if (normalizedPath === ROUTES.CAMPERS_MELLOWAY) {
    const carParam = params.get('car');
    if (carParam !== null) {
      const camperPreset = CAMPER_DETAIL_SEO_MAP[carParam];
      if (camperPreset) {
        // 정적 호스팅 환경에서는 쿼리별 개별 HTML 제공 전(6단계 클린 URL 전환 전)까지
        // 초기 HTML과의 불일치를 막기 위해 일시적으로 noindex, follow를 적용합니다.
        return buildSeoMeta({
          ...camperPreset,
          robots: 'noindex, follow',
        });
      }

      return buildSeoMeta({
        title: '캠핑카 상세 정보 | 멜로웨이',
        description:
          '요청하신 캠핑카 정보를 찾을 수 없습니다. 멜로웨이 공식 캠핑카 라인업을 확인해 주세요.',
        canonicalPath: ROUTES.CAMPERS_MELLOWAY,
        robots: 'noindex, follow',
        ogImage: `${SITE_ORIGIN}/assets/images/campers-kv.jpg`,
        ogImageAlt: '멜로웨이 캠핑카 라인업 메인 비주얼',
        ogImageWidth: KV_IMAGE_WIDTH,
        ogImageHeight: KV_IMAGE_HEIGHT,
      });
    }
  }

  if (normalizedPath === ROUTES.SUPPORT_NOTICE) {
    const idParam = params.get('id');
    if (idParam !== null) {
      const parsedId = Number(idParam);
      const noticeEntry =
        Number.isInteger(parsedId) && parsedId > 0
          ? NOTICE_DETAIL_SEO_MAP.get(parsedId)
          : undefined;

      if (noticeEntry) {
        // 정적 호스팅 환경에서는 쿼리별 개별 HTML 제공 전(6단계 클린 URL 전환 전)까지
        // 초기 HTML과의 불일치를 막기 위해 일시적으로 noindex, follow를 적용합니다.
        return buildSeoMeta({
          title: `${noticeEntry.title} | 멜로웨이 공지사항`,
          description: noticeEntry.description,
          canonicalPath: `${ROUTES.SUPPORT_NOTICE}?id=${noticeEntry.id}`,
          robots: 'noindex, follow',
          ogType: 'article',
          ogImage: `${SITE_ORIGIN}/assets/images/Support_KV.jpg`,
          ogImageAlt: `${noticeEntry.title} - 멜로웨이 공지사항`,
          ogImageWidth: KV_IMAGE_WIDTH,
          ogImageHeight: KV_IMAGE_HEIGHT,
        });
      }

      return buildSeoMeta({
        title: '존재하지 않는 공지사항 | 멜로웨이',
        description:
          '요청하신 공지사항을 찾을 수 없습니다. 멜로웨이 공지사항 목록에서 최신 공식 안내를 확인하세요.',
        canonicalPath: ROUTES.SUPPORT_NOTICE,
        robots: 'noindex, follow',
        ogImage: `${SITE_ORIGIN}/assets/images/Support_KV.jpg`,
        ogImageAlt: '멜로웨이 공지사항 메인 비주얼',
        ogImageWidth: KV_IMAGE_WIDTH,
        ogImageHeight: KV_IMAGE_HEIGHT,
      });
    }
  }

  const preset = STATIC_ROUTE_SEO_MAP[normalizedPath];
  if (preset) {
    return buildSeoMeta(preset);
  }

  return NOT_FOUND_SEO_META;
};
