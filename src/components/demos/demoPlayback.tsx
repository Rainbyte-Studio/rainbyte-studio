import React, { useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Site-wide play/pause state for the animated product demos (WCAG 2.2.2:
 * moving content lasting more than five seconds must be pausable). One
 * control pauses every demo and the home showcase rotation, and the choice
 * is remembered for the visitor.
 */

const STORAGE_KEY = 'rainbyte-demo-motion';

const readInitial = (): boolean => {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY) === 'paused';
  } catch {
    return false;
  }
};

let paused = readInitial();
const listeners = new Set<() => void>();

export const setDemosPaused = (next: boolean) => {
  paused = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? 'paused' : 'playing');
  } catch {
    // Storage may be unavailable (private mode); keep the in-memory value.
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useDemosPaused = (): boolean =>
  useSyncExternalStore(subscribe, () => paused, () => false);

const LABELS = {
  en: { pause: 'Pause animations', play: 'Play animations' },
  el: { pause: 'Παύση κινούμενων εικόνων', play: 'Αναπαραγωγή κινούμενων εικόνων' },
} as const;

interface DemoPlaybackButtonProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const DemoPlaybackButton: React.FC<DemoPlaybackButtonProps> = ({
  className = '',
  size = 'sm',
}) => {
  const { language } = useLanguage();
  const isPaused = useDemosPaused();
  const label = isPaused ? LABELS[language].play : LABELS[language].pause;
  const Icon = isPaused ? Play : Pause;
  const dimension = size === 'md' ? 'w-9 h-9' : 'w-8 h-8';

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isPaused}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        setDemosPaused(!isPaused);
      }}
      onKeyDown={(event) => event.stopPropagation()}
      className={`${dimension} rounded-full liquid-glass-pill flex items-center justify-center text-[#17181B] dark:text-[#F5F5F7] cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066DD] dark:focus-visible:ring-[#64AAFF] ${className}`}
    >
      <Icon className="w-3.5 h-3.5" fill="currentColor" strokeWidth={0} />
    </button>
  );
};
