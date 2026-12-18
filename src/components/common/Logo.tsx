import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';

export interface LogoProps {
  className?: string;
  variant?: 'header' | 'footer';
}

/**
 * MELLOWAY 브랜드 로고 공통 컴포넌트
 */
export const Logo: React.FC<LogoProps> = ({
  className = '',
  variant = 'header',
}) => {
  if (variant === 'footer') {
    return (
      <Link
        to={ROUTES.HOME}
        className={`footer-logo-link ${className}`.trim()}
        aria-label="MELLOWAY 홈"
      >
        <img
          src="/assets/images/icon/MELLOWAY-logo2.svg"
          alt="MELLOWAY"
          className="footer-logo"
          width={107}
          height={15}
        />
      </Link>
    );
  }

  return (
    <Link
      to={ROUTES.HOME}
      className={`header-logo-link ${className}`.trim()}
      aria-label="MELLOWAY 홈"
    >
      <img
        src="/assets/images/icon/MELLOWAY-logo2.svg"
        alt="MELLOWAY"
        width={107}
        height={15}
      />
    </Link>
  );
};
