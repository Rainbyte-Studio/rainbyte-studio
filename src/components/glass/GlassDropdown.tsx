import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
}

interface GlassDropdownProps {
  id?: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

export const GlassDropdown: React.FC<GlassDropdownProps> = ({
  id,
  options,
  value,
  onChange,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openedViaKeyboardRef = useRef(false);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && openedViaKeyboardRef.current) {
      const selectedIdx = Math.max(
        0,
        options.findIndex((opt) => opt.value === value)
      );
      const timer = window.setTimeout(() => {
        optionRefs.current[selectedIdx]?.focus();
      }, 15);
      return () => window.clearTimeout(timer);
    }
  }, [open, options, value]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openedViaKeyboardRef.current = true;
      setOpen(true);
    }
  };

  const handleOptionKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const count = options.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      optionRefs.current[(index + 1) % count]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      optionRefs.current[(index - 1 + count) % count]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      optionRefs.current[count - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(e) => {
          openedViaKeyboardRef.current = e.detail === 0;
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleTriggerKeyDown}
        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#1A1B1E] border border-black/[0.08] dark:border-white/[0.12] text-sm text-[#17181B] dark:text-[#F5F5F7] flex items-center justify-between gap-2 transition-all hover:border-[#0066DD]/40 dark:hover:border-[#64AAFF]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] cursor-pointer"
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#5A5D65] dark:text-[#A1A4AE] transition-transform duration-200 shrink-0 ${
            open ? 'rotate-180 text-[#0066DD] dark:text-[#64AAFF]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-40 mt-2 w-full py-1.5 rounded-2xl liquid-glass-overlay max-h-60 overflow-auto focus:outline-none"
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="none">
                <button
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                  className={`w-full px-4 py-2.5 text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                    isSelected
                      ? 'bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16] text-[#0066DD] dark:text-[#64AAFF] font-semibold'
                      : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#0066DD] dark:text-[#64AAFF] shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
