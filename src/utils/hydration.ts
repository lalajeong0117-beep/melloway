import { ROUTES } from '@/constants/routes';
import {
  normalizePathname,
  VALID_CAMPER_IDS,
  VALID_NOTICE_IDS,
} from '@/data/seo';

const DEFAULT_CAMPER_ID = 'urban-escape';
const RESERVATION_STATE_QUERY_KEYS = [
  'car',
  'branch',
  'start',
  'end',
  'passengers',
] as const;

const VALID_BRANCH_NAMES = new Set<string>([
  '파주점',
  '수원점',
  '춘천점',
  '강릉점',
  '영월점',
  '태안점',
  '대전점',
  '광주점',
  '대구점',
  '부산점',
  '제주점',
]);

/**
 * 사전 렌더링된 정적 HTML(#root)에 대해 hydrateRoot를 실행할지,
 * 초기 DOM이 쿼리 파라미터로 달라져 createRoot로 마운트할지 판별합니다.
 * - UTM 등 단순 추적 파라미터만 포함된 경우에는 기존 정적 HTML을 유지하고 hydrateRoot를 실행합니다.
 */
export const shouldHydratePrerenderedRoot = (
  pathname: string,
  search: string,
  hasServerHtml: boolean
): boolean => {
  if (!hasServerHtml) return false;
  if (!search) return true;

  const normalizedPath = normalizePathname(pathname);
  const params = new URLSearchParams(search);

  if (normalizedPath === ROUTES.CAMPERS_MELLOWAY) {
    const carParam = params.get('car');
    if (
      carParam &&
      VALID_CAMPER_IDS.has(carParam) &&
      carParam !== DEFAULT_CAMPER_ID
    ) {
      return false;
    }
    return true;
  }

  if (normalizedPath === ROUTES.SUPPORT_NOTICE) {
    const idParam = params.get('id');
    if (idParam !== null) {
      const parsedId = Number(idParam);
      if (Number.isInteger(parsedId) && VALID_NOTICE_IDS.has(parsedId)) {
        return false;
      }
    }
    return true;
  }

  if (normalizedPath === ROUTES.CAMPERS_RESERVATION) {
    const branchParam = params.get('branch');
    if (branchParam && VALID_BRANCH_NAMES.has(branchParam)) {
      return false;
    }
    return true;
  }

  if (
    normalizedPath === ROUTES.CAMPERS_RESERVATION_OPTIONS ||
    normalizedPath === ROUTES.CAMPERS_RESERVATION_INFO
  ) {
    return !RESERVATION_STATE_QUERY_KEYS.some((key) => params.has(key));
  }

  return true;
};
