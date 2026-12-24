import React, { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';

// Shows on each fresh page load/refresh, but stays dismissed while navigating within the app
let dismissedThisPageLoad = false;

export default function AccreditationPopup() {
  const [isOpen, setIsOpen] = useState(() => !dismissedThisPageLoad);

  const handleClose = useCallback(() => {
    dismissedThisPageLoad = true;
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print animate-fadeIn"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="ANGRAU ICAR A Grade Accreditation Announcement"
    >
      <div
        className="relative bg-white rounded-xl sm:rounded-2xl p-1.5 sm:p-2 shadow-2xl max-w-[min(92vw,600px)] max-h-[92dvh] flex items-center justify-center animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close accreditation popup"
          className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-red-50 text-red-600 border border-slate-200 shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <X className="w-5 h-5" strokeWidth={2.75} />
        </button>

        <img
          src="/images/icar_accreditation_a_grade_popup.webp"
          alt="Acharya N.G. Ranga Agricultural University, Lam, Guntur — ICAR-NAEAB Accreditation 'A' Grade (Accredited upto May 2031)"
          width="1000"
          height="1000"
          className="block w-auto h-auto max-w-full max-h-[calc(92dvh-1rem)] object-contain rounded-lg select-none"
          decoding="async"
        />
      </div>
    </div>
  );
}
