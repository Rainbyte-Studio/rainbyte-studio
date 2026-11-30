import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface GlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  variant?: 'media' | 'panel';
  children: React.ReactNode;
}

export const GlassModal: React.FC<GlassModalProps> = ({
  isOpen,
  onClose,
  title,
  ariaLabel,
  variant = 'media',
  children,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    // Focus close button or modal container on open
    const focusTimer = window.setTimeout(() => {
      if (closeButtonRef.current) {
        closeButtonRef.current.focus();
      } else if (dialogRef.current) {
        dialogRef.current.focus();
      }
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  const isPanel = variant === 'panel';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel || title || 'Modal dialog'}
          tabIndex={-1}
          className={`fixed inset-0 z-[70] flex flex-col items-center justify-center p-3 sm:p-6 md:p-8 cursor-pointer overflow-y-auto ${
            isPanel
              ? 'bg-black/60 dark:bg-black/75'
              : 'bg-black/75 dark:bg-black/85'
          }`}
        >
          {!isPanel && (
            <div className="fixed top-4 left-4 right-4 sm:top-5 sm:left-6 sm:right-6 z-[75] flex items-center justify-between gap-3 pointer-events-none">
              <div className="min-w-0">
                {title && (
                  <span className="inline-block max-w-[calc(100vw-5.5rem)] truncate px-4 py-2 rounded-full liquid-glass-overlay type-meta-category text-[#17181B] dark:text-[#F5F5F7] pointer-events-auto">
                    {title}
                  </span>
                )}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-11 h-11 shrink-0 rounded-full liquid-glass-overlay flex items-center justify-center text-[#17181B] dark:text-[#F5F5F7] hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors cursor-pointer pointer-events-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { scale: 0.97, y: 10, opacity: 0 }
            }
            animate={
              shouldReduceMotion ? { opacity: 1 } : { scale: 1, y: 0, opacity: 1 }
            }
            exit={
              shouldReduceMotion ? { opacity: 0 } : { scale: 0.97, y: 8, opacity: 0 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.22,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className={
              isPanel
                ? 'relative max-w-4xl w-full max-h-[88vh] sm:max-h-[90vh] my-auto overflow-hidden flex flex-col rounded-3xl liquid-glass-overlay cursor-default text-[#17181B] dark:text-[#F5F5F7]'
                : 'relative max-w-6xl w-full max-h-[82vh] sm:max-h-[86vh] mt-10 sm:mt-8 overflow-hidden rounded-2xl border border-white/20 shadow-2xl cursor-default bg-[#101113] flex items-center justify-center'
            }
          >
            {isPanel && (
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-30 w-11 h-11 rounded-full bg-white/95 dark:bg-[#18191C]/95 border border-black/[0.09] dark:border-white/[0.12] shadow-md flex items-center justify-center text-[#17181B] dark:text-[#F5F5F7] hover:text-[#0066DD] dark:hover:text-[#64AAFF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            {isPanel ? (
              <div className="overflow-y-auto flex-1 min-h-0">{children}</div>
            ) : (
              children
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
