import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import checkCircleIcon from '../../../assets/images/icon/check-circle.png';
import closeBtnIcon from '../../../assets/images/icon/close-btn.svg';
import { ReservationHeader } from './ReservationHeader';
import {
  CAR_INFO_MAP,
  ReservationReceipt,
  ReservationReceiptState,
} from './ReservationReceipt';
import './CamperReservationPage.css';
import './CamperReservationOptionsPage.css';
import './CamperReservationInfoPage.css';

const INFO_NOTICES: readonly string[] = [
  '예약 확인 및 안내를 위해 정확한 정보를 입력해주시기 바랍니다.',
  '입력하신 정보는 체크인 시 본인 확인에 사용됩니다.',
];

const PAYMENT_NOTICES: readonly string[] = [
  '결제는 안전한 결제 시스템을 통해 처리됩니다.',
  '예약 확정 시 결제 금액이 승인되며, 조건에 따라 일부 또는 전액 선결제가 진행될 수 있습니다.',
];

const FINAL_INFO_NOTICES: readonly string[] = [
  '차량 픽업 시 운전면허증(만 26세 이상, 운전 경력 1년 이상) 확인이 필요합니다.',
  '전 차량 금연이며, 실내 흡연 및 화기 사용 시 특수 클리닝 비용이 부과됩니다.',
  '반려동물 동반 시 전용 패키지 또는 펫 옵션 선택이 필수이며, 미선택 시 탑승이 제한됩니다.',
  '차량별 최대 탑승 정원 초과 시 안전상의 이유로 대여가 제한될 수 있습니다.',
  '추가 요청 사항 및 옵션 변경은 픽업 전 사전 문의 시에만 반영 가능합니다.',
];

const CANCELLATION_NOTICES: readonly string[] = [
  '픽업 48시간 전까지 100% 무료 취소 및 전액 환불이 가능합니다.',
  '픽업 24시간~48시간 전 취소 시 총 결제 금액의 30% 수수료가 부과됩니다.',
  '성수기 및 프로모션 특가 상품은 별도의 취소 규정이 적용됩니다.',
  '픽업 24시간 이내 취소 및 노쇼(No-show) 발생 시 환불이 불가합니다.',
];

type ConsentDetailKey = 'privacy' | 'cancellation';

interface ConsentModalSection {
  title: string;
  subtitle?: string;
  bodyLines?: readonly string[];
}

interface ConsentModalDocument {
  title: string;
  subtitle: string;
  sections: readonly ConsentModalSection[];
}

const CONSENT_MODAL_CONTENT: Record<ConsentDetailKey, ConsentModalDocument> = {
  privacy: {
    title: '개인정보처리방침',
    subtitle:
      "주식회사 MELLOWAY(이하 '회사')는 「개인정보 보호법」 제30조에 따라 정보주체의 개인정보를 보호하고 관련 고충을 신속하고 원활하게 처리하기 위하여 다음과 같이 개인정보처리방침을 수립·공개합니다.",
    sections: [
      {
        title: '1. 수집하는 개인정보 항목',
        subtitle:
          '회사는 서비스 이용 및 상담을 위해 아래와 같은 개인정보를 수집할 수 있습니다.',
        bodyLines: [
          '· 이름',
          '· 연락처',
          '· 이메일 주소',
          '· 운전면허 정보(캠핑카 예약 시)',
          '· 희망 지점 및 문의 내용',
          '· 접속 로그, 위치 및 쿠키 정보(AI 정박지 추천 시)',
        ],
      },
      {
        title: '2. 개인정보 수집 및 이용 목적',
        subtitle: '회사는 수집한 개인정보를 다음 목적을 위해 활용합니다.',
        bodyLines: [
          '· 캠핑카 및 장비 패키지 예약·대여 관리',
          '· 가맹 창업 문의 상담 및 안내',
          '· 고객 문의 응대 및 고충 정리',
          '· 공지사항 전달 및 서비스 운영·개선',
        ],
      },
      {
        title: '3. 개인정보 보유 및 이용 기간',
        subtitle:
          '원칙적으로 개인정보 수집 및 이용 목적이 달성된 후에는 해당 정보를 지체 없이 파기합니다. 단, 관계 법령에 따라 보존할 필요가 있는 경우 일정 기간 보관합니다.',
        bodyLines: [
          '· 계약 및 대금결제 기록 : 5년',
          '· 소비자 불만 및 분쟁처리 기록 : 3년',
          '· 가맹 상담 문의 기록 : 1년',
        ],
      },
      {
        title: '4. 개인정보의 제3자 제공',
        subtitle:
          '회사는 원활한 캠핑카 대여 및 보험 처리를 위해 필요한 최소한의 범위 내에서 제휴 손해보험사 및 MELLOWAY 전국 가맹지점에 예약자 정보를 제공할 수 있으며, 그 외의 경우 이용자의 동의 없이 외부에 제공하지 않습니다.',
      },
      {
        title: '5. 이용자의 권리 행사 방법',
        subtitle:
          '이용자는 언제든지 자신의 개인정보를 조회하거나 수정·삭제를 요청할 수 있으며, 아래 개인정보 보호담당자를 통해 문의하실 수 있습니다.',
        bodyLines: [
          '담당부서 : MELLOWAY 고객지원팀',
          '이메일 : support@melloway.com',
          '연락처 : 1588-0000',
        ],
      },
    ],
  },
  cancellation: {
    title: '예약 변경 및 취소 규정',
    subtitle:
      "주식회사 MELLOWAY(이하 '회사')는 투명하고 공정한 캠핑카 및 장비 대여 서비스 운영을 위해 「전자상거래법」 및 관계 법령에 따라 다음과 같이 예약 변경 및 취소·환불 규정을 수립·안내합니다.",
    sections: [
      {
        title: '1. 예약 변경 안내',
        subtitle:
          '예약 일정, 차종, 캠핑 장비 패키지 및 픽업·반납 지점 변경은 이용 시작일 3일 전까지 고객센터 또는 마이페이지를 통해 가능합니다.',
        bodyLines: [
          '· 이용일 3일 전까지 변경 시: 별도 수수료 없이 1회 무료 변경 가능 (단, 성수기·주말 차액 발생 시 추가 결제 필요)',
          '· 이용일 2일 전 ~ 당일 변경 시: 차량 배차 및 장비 세팅 완료로 인해 일정·지점 변경 불가 (취소 후 재예약 진행)',
        ],
      },
      {
        title: '2. 예약 취소 및 환불 규정',
        subtitle:
          '예약 취소 시점에 따라 아래의 위약금(취소 수수료)이 부과되며, 차액을 환불해 드립니다.',
        bodyLines: [
          '· 이용일 7일 전까지 취소: 결제 금액의 100% 환불 (수수료 없음)',
          '· 이용일 6일 ~ 4일 전 취소: 결제 금액의 80% 환불 (위약금 20%)',
          '· 이용일 3일 ~ 2일 전 취소: 결제 금액의 50% 환불 (위약금 50%)',
          '· 이용일 1일 전 취소: 결제 금액의 20% 환불 (위약금 80%)',
          '· 이용 당일 취소 및 노쇼(No-Show): 환불 불가',
        ],
      },
      {
        title: '3. 천재지변 및 불가항력 사유',
        subtitle:
          '기상청의 태풍·폭설·호우 경보 발령 등 천재지변으로 인해 정상적인 차량 운행 및 캠핑이 불가능하다고 회사가 판단하는 경우, 증빙 확인 후 수수료 없이 전액 환불 또는 일정 연기가 가능합니다. (단순 우천 및 개인 변심은 일반 취소 규정이 적용됩니다.)',
      },
      {
        title: '4. 현장 인수 거부 및 이용 제한',
        subtitle:
          '차량 인수 현장에서 아래 사유가 발생할 경우 당일 취소로 간주되어 대여가 제한되며, 결제 금액은 환불되지 않습니다.',
        bodyLines: [
          '· 실물 운전면허증 미지참 또는 면허 유효기간 만료·정지 상태인 경우',
          '· 만 26세 미만 및 운전 경력 1년 미만 등 대여 자격 기준에 미달하는 경우',
          '· 음주 상태이거나 예약자 본인이 아닌 대리인이 인수를 시도하는 경우',
        ],
      },
      {
        title: '5. 조기 반납 및 연장 안내',
        bodyLines: [
          '· 고객 사정으로 예정된 반납 시간보다 조기 반납하는 경우, 미사용 잔여 시간에 대한 요금은 환불되지 않습니다.',
          '· 대여 기간 연장을 희망하실 경우 반납 예정 시간 최소 6시간 전까지 지점에 사전 승인 및 추가 결제를 완료해야 하며, 사전 협의 없는 지연 반납 시 시간당 초과 요금 및 페널티가 부과됩니다.',
        ],
      },
    ],
  },
};

interface NoticeListProps {
  items: readonly string[];
  ariaLabel: string;
  className?: string;
}

const NoticeList: React.FC<NoticeListProps> = ({
  items,
  ariaLabel,
  className = '',
}) => (
  <ul
    className={`camper-options-notices${className ? ` ${className}` : ''}`}
    aria-label={ariaLabel}
  >
    {items.map((notice) => (
      <li key={notice} className="camper-options-notice-item">
        <img
          src="/assets/images/icon/circle.svg"
          alt=""
          className="camper-options-notice-icon"
          width={5}
          height={5}
          aria-hidden="true"
        />
        <span className="camper-options-notice-text">{notice}</span>
      </li>
    ))}
  </ul>
);

/**
 * [담당 영역: Campers] 캠핑카 예약 3단계 - 정보 입력 페이지
 * - 상단 공통 Header는 MainLayout에서 렌더링됩니다.
 */
export const CamperReservationInfoPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const receiptState = (location.state as ReservationReceiptState | null) ?? null;

  const [lastName, setLastName] = useState<string>('');
  const [firstName, setFirstName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');

  const [cardOwner, setCardOwner] = useState<string>('');
  const [cardNumbers, setCardNumbers] = useState<[string, string, string, string]>([
    '',
    '',
    '',
    '',
  ]);
  const [expiryMonth, setExpiryMonth] = useState<string>('');
  const [expiryYear, setExpiryYear] = useState<string>('');
  const [agreedPrivacy, setAgreedPrivacy] = useState<boolean>(false);
  const [agreedCancellation, setAgreedCancellation] = useState<boolean>(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState<boolean>(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [activeConsentModal, setActiveConsentModal] =
    useState<ConsentDetailKey | null>(null);

  useEffect(() => {
    setAgreedPrivacy(false);
    setAgreedCancellation(false);
    setHasAttemptedSubmit(false);
  }, [location.key]);

  useEffect(() => {
    if (!isConfirmModalOpen && !activeConsentModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsConfirmModalOpen(false);
        setActiveConsentModal(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConfirmModalOpen, activeConsentModal]);

  const lastNameRef = useRef<HTMLInputElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const cardOwnerRef = useRef<HTMLInputElement>(null);
  const cardInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const expiryMonthRef = useRef<HTMLInputElement>(null);
  const expiryYearRef = useRef<HTMLInputElement>(null);
  const consentGroupRef = useRef<HTMLDivElement>(null);
  const privacyConsentBtnRef = useRef<HTMLButtonElement>(null);
  const cancellationConsentBtnRef = useRef<HTMLButtonElement>(null);

  const isAllAgreed = agreedPrivacy && agreedCancellation;

  const isLastNameEmpty = !lastName.trim();
  const isFirstNameEmpty = !firstName.trim();
  const isEmailEmpty = !email.trim();
  const isPhoneEmpty = !phone.trim();
  const isCardOwnerEmpty = !cardOwner.trim();
  const firstIncompleteCardIdx = cardNumbers.findIndex((seg) => seg.length < 4);
  const isExpiryMonthInvalid = expiryMonth.length < 2;
  const isExpiryYearInvalid = expiryYear.length < 2;

  const hasCustomerError =
    hasAttemptedSubmit &&
    (isLastNameEmpty || isFirstNameEmpty || isEmailEmpty || isPhoneEmpty);
  const hasPaymentError =
    hasAttemptedSubmit &&
    (isCardOwnerEmpty ||
      firstIncompleteCardIdx !== -1 ||
      isExpiryMonthInvalid ||
      isExpiryYearInvalid);
  const hasConsentError = hasAttemptedSubmit && !isAllAgreed;

  const handleToggleAllAgree = () => {
    const next = !isAllAgreed;
    setAgreedPrivacy(next);
    setAgreedCancellation(next);
  };

  const focusWithScroll = (el: HTMLElement | null, scrollTarget?: HTMLElement | null) => {
    (scrollTarget ?? el)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
    el?.focus({ preventScroll: true });
  };

  const handleConfirmReservation = () => {
    setHasAttemptedSubmit(true);

    if (isLastNameEmpty) {
      focusWithScroll(lastNameRef.current);
      return;
    }
    if (isFirstNameEmpty) {
      focusWithScroll(firstNameRef.current);
      return;
    }
    if (isEmailEmpty) {
      focusWithScroll(emailRef.current);
      return;
    }
    if (isPhoneEmpty) {
      focusWithScroll(phoneRef.current);
      return;
    }
    if (isCardOwnerEmpty) {
      focusWithScroll(cardOwnerRef.current);
      return;
    }
    if (firstIncompleteCardIdx !== -1) {
      focusWithScroll(cardInputRefs.current[firstIncompleteCardIdx] ?? null);
      return;
    }
    if (isExpiryMonthInvalid) {
      focusWithScroll(expiryMonthRef.current);
      return;
    }
    if (isExpiryYearInvalid) {
      focusWithScroll(expiryYearRef.current);
      return;
    }
    if (!isAllAgreed) {
      const targetBtn = !agreedPrivacy
        ? privacyConsentBtnRef.current
        : cancellationConsentBtnRef.current;
      focusWithScroll(targetBtn, consentGroupRef.current);
      return;
    }

    setIsConfirmModalOpen(true);
  };

  const handleCardNumberChange = (index: number, rawValue: string) => {
    const digits = rawValue.replace(/[^0-9]/g, '').slice(0, 4);
    setCardNumbers((prev) => {
      const next: [string, string, string, string] = [...prev] as [
        string,
        string,
        string,
        string,
      ];
      next[index] = digits;
      return next;
    });
    if (digits.length === 4 && index < 3) {
      cardInputRefs.current[index + 1]?.focus();
    }
  };

  const handleExpiryMonthChange = (rawValue: string) => {
    const digits = rawValue.replace(/[^0-9]/g, '').slice(0, 2);
    setExpiryMonth(digits);
    if (digits.length === 2) {
      expiryYearRef.current?.focus();
    }
  };

  const carId = receiptState?.carId ?? searchParams.get('car') ?? 'urban-escape';
  const fallbackCar = CAR_INFO_MAP[carId] ?? CAR_INFO_MAP['urban-escape'];

  const startDateText = receiptState?.startDate ?? searchParams.get('start') ?? '2026.11.25';
  const endDateText =
    receiptState?.endDate ??
    searchParams.get('end') ??
    searchParams.get('start') ??
    '2026.12.26';
  const carName = receiptState?.carName ?? fallbackCar.name;
  const basePrice = receiptState?.basePrice ?? fallbackCar.basePrice;
  const passengers = receiptState?.passengers ?? searchParams.get('passengers') ?? '2';
  const branch = receiptState?.branch ?? searchParams.get('branch') ?? '파주점';
  const selectedOptions = receiptState?.selectedOptions ?? [];
  const optionsTotal =
    receiptState?.optionsTotal ??
    selectedOptions.reduce((sum, item) => sum + item.unitPrice * item.count, 0);
  const subtotalAmount = basePrice + optionsTotal;
  const taxAmount = receiptState?.taxAmount ?? Math.round(subtotalAmount * 0.1);
  const totalAmount = receiptState?.totalAmount ?? subtotalAmount + taxAmount;

  return (
    <div className="camper-reservation-page camper-reservation-info-page">
      <section className="camper-reservation-section" aria-label="정보 입력">
        <ReservationHeader currentStep={3} />
        <div
          className="camper-reservation-divider camper-reservation-info-divider"
          aria-hidden="true"
        />

        <div className="camper-options-layout">
          <div className="camper-options-main camper-info-main">
            <h2 className="h2-title camper-info-heading">고객 정보</h2>

            <div className="camper-info-fields">
              <div className="camper-info-field-row">
                <label htmlFor="reservation-last-name" className="camper-info-field-label">
                  *성함
                </label>
                <div className="camper-info-name-group">
                  <input
                    ref={lastNameRef}
                    id="reservation-last-name"
                    type="text"
                    className={`camper-info-input camper-info-input--half${
                      hasAttemptedSubmit && isLastNameEmpty ? ' is-error' : ''
                    }`}
                    placeholder="성"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="family-name"
                    required
                  />
                  <input
                    ref={firstNameRef}
                    id="reservation-first-name"
                    type="text"
                    className={`camper-info-input camper-info-input--half${
                      hasAttemptedSubmit && isFirstNameEmpty ? ' is-error' : ''
                    }`}
                    placeholder="이름"
                    aria-label="이름"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    required
                  />
                </div>
              </div>

              <div className="camper-info-field-row">
                <label htmlFor="reservation-email" className="camper-info-field-label">
                  *이메일
                </label>
                <input
                  ref={emailRef}
                  id="reservation-email"
                  type="email"
                  className={`camper-info-input camper-info-input--full${
                    hasAttemptedSubmit && isEmailEmpty ? ' is-error' : ''
                  }`}
                  placeholder="이메일 주소"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="camper-info-field-row">
                <label htmlFor="reservation-phone" className="camper-info-field-label">
                  *전화번호
                </label>
                <input
                  ref={phoneRef}
                  id="reservation-phone"
                  type="tel"
                  inputMode="numeric"
                  className={`camper-info-input camper-info-input--full${
                    hasAttemptedSubmit && isPhoneEmpty ? ' is-error' : ''
                  }`}
                  placeholder="-를 빼고 입력해주세요."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  autoComplete="tel-national"
                  required
                />
              </div>
            </div>

            {hasCustomerError && (
              <p className="camper-info-field-error" role="alert">
                고객 정보의 모든 필수 항목을 입력해 주세요.
              </p>
            )}

            <NoticeList
              items={INFO_NOTICES}
              ariaLabel="입력 유의 사항"
              className="camper-info-notices"
            />

            <div className="camper-info-section-divider" aria-hidden="true" />

            <h2 className="h2-title camper-info-heading">결제 정보</h2>

            <div className="camper-info-fields">
              <div className="camper-info-field-row">
                <label htmlFor="reservation-card-owner" className="camper-info-field-label">
                  *소유자 명
                </label>
                <input
                  ref={cardOwnerRef}
                  id="reservation-card-owner"
                  type="text"
                  className={`camper-info-input camper-info-input--half${
                    hasAttemptedSubmit && isCardOwnerEmpty ? ' is-error' : ''
                  }`}
                  placeholder="이름"
                  value={cardOwner}
                  onChange={(e) => setCardOwner(e.target.value)}
                  autoComplete="cc-name"
                  required
                />
              </div>

              <div className="camper-info-field-row">
                <label htmlFor="reservation-card-0" className="camper-info-field-label">
                  *카드 번호
                </label>
                <div className="camper-info-card-group">
                  {cardNumbers.map((segment, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        cardInputRefs.current[index] = el;
                      }}
                      id={`reservation-card-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      className={`camper-info-input camper-info-input--card${
                        hasAttemptedSubmit && segment.length < 4 ? ' is-error' : ''
                      }`}
                      placeholder="0000"
                      aria-label={`카드 번호 ${index + 1}번째 4자리`}
                      value={segment}
                      onChange={(e) => handleCardNumberChange(index, e.target.value)}
                      required
                    />
                  ))}
                </div>
              </div>

              <div className="camper-info-field-row">
                <label htmlFor="reservation-expiry-mm" className="camper-info-field-label">
                  *유효 기간
                </label>
                <div className="camper-info-expiry-group">
                  <input
                    ref={expiryMonthRef}
                    id="reservation-expiry-mm"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    className={`camper-info-input camper-info-input--card${
                      hasAttemptedSubmit && isExpiryMonthInvalid ? ' is-error' : ''
                    }`}
                    placeholder="MM"
                    aria-label="유효 기간 월(MM)"
                    value={expiryMonth}
                    onChange={(e) => handleExpiryMonthChange(e.target.value)}
                    autoComplete="cc-exp-month"
                    required
                  />
                  <span className="camper-info-slash" aria-hidden="true">
                    /
                  </span>
                  <input
                    ref={expiryYearRef}
                    id="reservation-expiry-yy"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    className={`camper-info-input camper-info-input--card${
                      hasAttemptedSubmit && isExpiryYearInvalid ? ' is-error' : ''
                    }`}
                    placeholder="YY"
                    aria-label="유효 기간 연도(YY)"
                    value={expiryYear}
                    onChange={(e) =>
                      setExpiryYear(e.target.value.replace(/[^0-9]/g, '').slice(0, 2))
                    }
                    autoComplete="cc-exp-year"
                    required
                  />
                </div>
              </div>
            </div>

            {hasPaymentError && (
              <p className="camper-info-field-error" role="alert">
                결제 정보의 모든 필수 항목을 정확히 입력해 주세요.
              </p>
            )}

            <NoticeList
              items={PAYMENT_NOTICES}
              ariaLabel="결제 유의 사항"
              className="camper-info-notices"
            />

            <div className="camper-info-section-divider" aria-hidden="true" />

            <h2 className="h2-title camper-info-heading">유의사항</h2>

            <NoticeList
              items={FINAL_INFO_NOTICES}
              ariaLabel="대여 유의사항"
              className="camper-info-notices"
            />

            <div className="camper-info-section-divider" aria-hidden="true" />

            <h2 className="h2-title camper-info-heading">취소 안내</h2>

            <NoticeList
              items={CANCELLATION_NOTICES}
              ariaLabel="취소 안내"
              className="camper-info-notices"
            />

            <div className="camper-info-section-divider" aria-hidden="true" />

            <h2 className="h2-title camper-info-heading">개인정보 수집 및 활용 동의</h2>

            <div
              ref={consentGroupRef}
              className="camper-info-consents"
              role="group"
              aria-label="약관 동의"
            >
              {[
                {
                  id: 'agree-all',
                  label: '전체 동의',
                  checked: isAllAgreed,
                  isAll: true,
                  ref: undefined,
                  onToggle: handleToggleAllAgree,
                },
                {
                  id: 'agree-privacy',
                  detailKey: 'privacy' as ConsentDetailKey,
                  label: '(필수) 개인정보 수집항목 및 이용 동의',
                  checked: agreedPrivacy,
                  isAll: false,
                  ref: privacyConsentBtnRef,
                  onToggle: () => setAgreedPrivacy((prev) => !prev),
                },
                {
                  id: 'agree-cancellation',
                  detailKey: 'cancellation' as ConsentDetailKey,
                  label: '(필수) 예약 변경 및 취소 규정 동의',
                  checked: agreedCancellation,
                  isAll: false,
                  ref: cancellationConsentBtnRef,
                  onToggle: () => setAgreedCancellation((prev) => !prev),
                },
              ].map((item) => {
                const showErrorBorder = hasConsentError && !item.isAll && !item.checked;
                return (
                  <div key={item.id} className="camper-info-consent-row">
                    <button
                      ref={item.ref}
                      type="button"
                      role="checkbox"
                      aria-checked={item.checked}
                      className={`camper-info-consent-btn${item.isAll ? ' is-all' : ''}`}
                      onClick={item.onToggle}
                    >
                      <span
                        className={`camper-info-radio-box${item.checked ? ' is-checked' : ''}${
                          showErrorBorder ? ' is-error' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <img
                          src={checkCircleIcon}
                          alt=""
                          className="camper-info-radio-icon"
                          width={16}
                          height={16}
                        />
                        {item.checked && <span className="camper-info-radio-dot" />}
                      </span>
                      <span className="camper-info-consent-text">{item.label}</span>
                    </button>

                    {!item.isAll && 'detailKey' in item && item.detailKey && (
                      <button
                        type="button"
                        className="camper-info-consent-detail-btn"
                        aria-label={`${item.label} 자세히 보기`}
                        onClick={() => setActiveConsentModal(item.detailKey)}
                      >
                        자세히
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {hasConsentError && (
              <p className="camper-info-consent-error" role="alert">
                필수 개인정보 수집 및 활용 동의 항목을 모두 선택해 주세요.
              </p>
            )}
          </div>

          <ReservationReceipt
            startDateText={startDateText}
            endDateText={endDateText}
            carName={carName}
            passengers={passengers}
            branch={branch}
            basePrice={basePrice}
            selectedOptions={selectedOptions}
            taxAmount={taxAmount}
            totalAmount={totalAmount}
            actionButton={
              <button
                type="button"
                className="camper-receipt-reserve-btn"
                onClick={handleConfirmReservation}
              >
                예약 확정
              </button>
            }
          />
        </div>
      </section>

      {isConfirmModalOpen && (
        <div
          className="camper-confirm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="예약 확정 재확인"
          onClick={() => setIsConfirmModalOpen(false)}
        >
          <div
            className="camper-confirm-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="camper-confirm-modal-title">예약을 확정하시겠습니까?</h2>
            <div className="camper-confirm-modal-actions">
              <button
                type="button"
                className="camper-confirm-modal-btn camper-confirm-modal-btn--cancel"
                onClick={() => setIsConfirmModalOpen(false)}
              >
                취소
              </button>
              <button
                type="button"
                className="camper-confirm-modal-btn camper-confirm-modal-btn--confirm"
                onClick={() => {
                  setIsConfirmModalOpen(false);
                  navigate(ROUTES.CAMPERS_RESERVATION_COMPLETE);
                }}
              >
                확정
              </button>
            </div>
          </div>
        </div>
      )}

      {activeConsentModal && (
        <div
          className="camper-consent-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={CONSENT_MODAL_CONTENT[activeConsentModal].title}
          onClick={() => setActiveConsentModal(null)}
        >
          <div
            className="camper-consent-modal-wrap"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="camper-consent-modal-close-btn"
              aria-label="약관 전문 팝업 닫기"
              onClick={() => setActiveConsentModal(null)}
            >
              <img
                src={closeBtnIcon}
                alt=""
                className="camper-consent-modal-close-icon"
                width={20}
                height={20}
                aria-hidden="true"
              />
            </button>

            <div className="camper-consent-modal-card">
              <div className="camper-consent-modal-content">
                <div className="camper-consent-modal-textbox">
                  <h2 className="camper-consent-modal-title">
                    {CONSENT_MODAL_CONTENT[activeConsentModal].title}
                  </h2>
                  <p className="camper-consent-modal-subtitle">
                    {CONSENT_MODAL_CONTENT[activeConsentModal].subtitle}
                  </p>
                </div>

                {CONSENT_MODAL_CONTENT[activeConsentModal].sections.map((section) => (
                  <div key={section.title} className="camper-consent-modal-textbox">
                    <h3 className="camper-consent-modal-title">{section.title}</h3>
                    {section.subtitle && (
                      <p className="camper-consent-modal-subtitle">{section.subtitle}</p>
                    )}
                    {section.bodyLines && section.bodyLines.length > 0 && (
                      <div className="camper-consent-modal-body-list">
                        {section.bodyLines.map((line) => (
                          <p key={line} className="camper-consent-modal-body">
                            {line}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
