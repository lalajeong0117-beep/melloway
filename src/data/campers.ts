export interface CamperItem {
  id: string;
  name: string;
  info: string;
  image: string;
  width: number;
  height: number;
}

/**
 * 4종 캠핑카 마스터 데이터
 */
export const CAMPER_LIST: CamperItem[] = [
  {
    id: 'urban-escape',
    name: 'URBAN ESCAPE',
    info: '2인승 · 취침 2인 · 무시동 냉난방',
    image: '/assets/images/Urbanescape-side.png',
    width: 750,
    height: 375,
  },
  {
    id: 'adventure-van',
    name: 'ADVENTURE VAN',
    info: '5인승 · 취침 4인 · 무시동 냉난방',
    image: '/assets/images/Adventure-van-side.png',
    width: 785,
    height: 367,
  },
  {
    id: 'retro-home',
    name: 'RETRO HOME',
    info: '4인승 · 취침 4인 · 무시동 냉난방',
    image: '/assets/images/Retro-home-side.png',
    width: 854,
    height: 391,
  },
  {
    id: 'grand-cruiser',
    name: 'GRAND CRUISER',
    info: '6인승 · 취침 6인 · 무시동 냉난방',
    image: '/assets/images/Grand-cruiser-side.png',
    width: 865,
    height: 403,
  },
];
