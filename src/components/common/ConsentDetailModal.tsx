import React, { useEffect } from 'react';
import closeBtnIcon from '../../../assets/images/icon/close-btn.svg';
import type { ConsentModalDocument } from '@/data/policies';

export interface ConsentDetailModalProps {
  document: ConsentModalDocument | null;
  onClose: () => void;
}

/**
 * 예약·문의 공용 약관 전문 모달 컴포넌트
 */
export const ConsentDetailModal: React.FC<ConsentDetailModalProps> = ({
  document,
  onClose,
}) => {
  useEffect(() => {
    if (!document) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [document, onClose]);

  if (!document) return null;

  return (
    <div
      className="camper-consent-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={document.title}
      onClick={onClose}
    >
      <div
        className="camper-consent-modal-wrap"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="camper-consent-modal-close-btn"
          aria-label="약관 전문 팝업 닫기"
          onClick={onClose}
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
              <h2 className="camper-consent-modal-title">{document.title}</h2>
              <p className="camper-consent-modal-subtitle">{document.subtitle}</p>
            </div>

            {document.sections.map((section) => (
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
  );
};
