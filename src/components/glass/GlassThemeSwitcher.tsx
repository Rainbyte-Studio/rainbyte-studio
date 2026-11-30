import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme, ThemeMode } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SITE_CONTENT } from '../../data/content';

interface GlassThemeSwitcherProps {
  variant?: 'compact' | 'segmented';
  embedded?: boolean;
}

export const GlassThemeSwitcher: React.FC<GlassThemeSwitcherProps> = ({
  variant = 'compact',
  embedded = false,
}) => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { language } = useLanguage();
  const navCopy = SITE_CONTENT[language].nav;
  const themeCopy = navCopy.themeModes;
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuPortalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openedViaKeyboardRef = useRef(false);

  const modes: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: themeCopy.light, icon: <Sun className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'dark', label: themeCopy.dark, icon: <Moon className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'system', label: themeCopy.system, icon: <Monitor className="w-3.5 h-3.5 shrink-0" /> },
  ];

  const updateMenuPosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setMenuPosition({
      top: Math.round(rect.bottom + 10),
      right: Math.max(12, Math.round(window.innerWidth - rect.right)),
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    updateMenuPosition();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = dropdownRef.current?.contains(target);
      const inMenu = menuPortalRef.current?.contains(target);
      if (!inTrigger && !inMenu) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('resize', updateMenuPosition, { passive: true });
    window.addEventListener('scroll', updateMenuPosition, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (open && openedViaKeyboardRef.current) {
      const activeIdx = Math.max(
        0,
        modes.findIndex((m) => m.id === theme)
      );
      const timer = window.setTimeout(() => {
        itemRefs.current[activeIdx]?.focus();
      }, 15);
      return () => window.clearTimeout(timer);
    }
  }, [open, theme]);

  if (variant === 'segmented') {
    return (
      <div
        role="group"
        aria-label={navCopy.appearance}
        className={`inline-flex flex-wrap items-center justify-center p-1 rounded-2xl sm:rounded-full gap-0.5 max-w-full ${
          embedded
            ? 'bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.10]'
            : 'liquid-glass'
        }`}
      >
        {modes.map((m) => {
          const active = theme === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setTheme(m.id)}
              aria-pressed={active}
              className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                active
                  ? 'bg-[#0066DD] text-white dark:bg-[#0A84FF] dark:text-[#101113] font-semibold shadow-xs'
                  : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7]'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openedViaKeyboardRef.current = true;
      setOpen(true);
    }
  };

  const handleMenuItemKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const count = modes.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      itemRefs.current[(index + 1) % count]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      itemRefs.current[(index - 1 + count) % count]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      itemRefs.current[count - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  const dropdownMenu =
    open && menuPosition ? (
      <div
        ref={menuPortalRef}
        role="menu"
        aria-label={navCopy.appearance}
        style={{
          top: `${menuPosition.top}px`,
          right: `${menuPosition.right}px`,
        }}
        className="fixed min-w-[148px] max-w-[calc(100vw-2rem)] p-1.5 rounded-2xl liquid-glass-overlay z-[60] flex flex-col gap-0.5"
      >
        {modes.map((m, idx) => {
          const active = theme === m.id;
          return (
            <button
              key={m.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              onClick={() => {
                setTheme(m.id);
                setOpen(false);
                triggerRef.current?.focus();
              }}
              onKeyDown={(e) => handleMenuItemKeyDown(e, idx)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${
                active
                  ? 'bg-[#0066DD]/[0.09] dark:bg-[#0A84FF]/[0.16] text-[#0066DD] dark:text-[#64AAFF] font-semibold'
                  : 'text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-2">
                {m.icon}
                <span>{m.label}</span>
              </span>
              {active && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#0066DD] dark:bg-[#64AAFF] shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    ) : null;

  return (
    <div ref={dropdownRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={(e) => {
          openedViaKeyboardRef.current = e.detail === 0;
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleTriggerKeyDown}
        aria-label={`${navCopy.appearance}: ${themeCopy[theme]}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5D65] dark:text-[#A1A4AE] hover:text-[#17181B] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF]"
      >
        {theme === 'system' ? (
          <Monitor className="w-4 h-4" />
        ) : resolvedTheme === 'dark' ? (
          <Moon className="w-4 h-4" />
        ) : (
          <Sun className="w-4 h-4" />
        )}
      </button>

      {dropdownMenu && typeof document !== 'undefined'
        ? createPortal(dropdownMenu, document.body)
        : null}
    </div>
  );
};
