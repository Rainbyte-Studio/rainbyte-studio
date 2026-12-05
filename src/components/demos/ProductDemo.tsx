import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  Check,
  FileText,
  FolderKanban,
  Heart,
  Inbox,
  LayoutGrid,
  MapPin,
  Mountain,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { Language } from '../../types/portfolio';
import './productDemo.css';
import { DemoPlaybackButton, useDemosPaused } from './demoPlayback';

/**
 * Code-driven, looping product previews for Rainbyte Studio's in-house
 * products. They are illustrative interface sketches with example data,
 * not screenshots or recordings, and are labelled as such.
 */

export type ProductDemoKey = 'yillee' | 'heyroq' | 'alongby';

const DEMO_KEYS: ProductDemoKey[] = ['yillee', 'heyroq', 'alongby'];

export const hasProductDemo = (key?: string): key is ProductDemoKey =>
  Boolean(key && (DEMO_KEYS as string[]).includes(key));

// Fixed design canvas, scaled to fit whatever container it is placed in.
const CANVAS_W = 520;
const CANVAS_H = 340;

const EXAMPLE_LABEL: Record<Language, string> = {
  en: 'Example data',
  el: 'Ενδεικτικά δεδομένα',
};

const ARIA_LABEL: Record<ProductDemoKey, Record<Language, string>> = {
  yillee: {
    en: 'Animated preview of Yillee: a renewal is marked as renewed in the studio CRM. Example data.',
    el: 'Κινούμενη προεπισκόπηση του Yillee: μια ανανέωση καταχωρείται στο CRM του studio. Ενδεικτικά δεδομένα.',
  },
  heyroq: {
    en: 'Animated preview of Heyroq: community pins appear on a map and a place is liked. Example data.',
    el: 'Κινούμενη προεπισκόπηση του Heyroq: pins της κοινότητας εμφανίζονται στον χάρτη και ένας τόπος παίρνει like. Ενδεικτικά δεδομένα.',
  },
  alongby: {
    en: 'Animated preview of Alongby: a project brief leads to a short list of quotes and a milestone plan. Example data.',
    el: 'Κινούμενη προεπισκόπηση του Alongby: ένα brief έργου οδηγεί σε σύντομη λίστα προσφορών και πλάνο ορόσημων. Ενδεικτικά δεδομένα.',
  },
};

/* -------------------------------------------------------------------------- */
/* Timeline                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Steps through phases on a timer. Holds `staticPhase` when motion is
 * reduced, and pauses (keeps the current phase) while `active` is false.
 */
function useDemoTimeline(
  durations: number[],
  active: boolean,
  reduced: boolean,
  staticPhase: number,
  onCycle?: () => void
): number {
  const [phase, setPhase] = useState(reduced ? staticPhase : 0);
  const onCycleRef = useRef(onCycle);
  onCycleRef.current = onCycle;

  useEffect(() => {
    if (reduced) setPhase(staticPhase);
  }, [reduced, staticPhase]);

  useEffect(() => {
    if (reduced || !active) return undefined;
    const timer = window.setTimeout(() => {
      setPhase((current) => {
        const next = (current + 1) % durations.length;
        if (next === 0) onCycleRef.current?.();
        return next;
      });
    }, durations[phase]);
    return () => window.clearTimeout(timer);
  }, [phase, active, reduced, durations]);

  return reduced ? staticPhase : phase;
}

const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]';

/* -------------------------------------------------------------------------- */
/* Yillee                                                                     */
/* -------------------------------------------------------------------------- */

const YILLEE_STEPS = [700, 1500, 900, 450, 2700, 1100];

const YILLEE_COPY = {
  en: {
    nav: ['Overview', 'Leads', 'Quotes', 'Projects', 'Renewals'],
    title: 'Renewals',
    subtitle: 'Next 30 days',
    kpis: ['Active clients', 'Due this month', 'Open quotes'],
    rows: [
      { name: 'Studio website', service: 'Hosting · yearly' },
      { name: 'Online shop', service: 'Domain · .gr' },
      { name: 'Clinic site', service: 'Maintenance plan' },
    ],
    due: 'Due in 7 days',
    renewed: 'Renewed',
    invoice: 'Invoice sent',
    scheduled: 'Scheduled',
    toast: 'Renewal recorded',
  },
  el: {
    nav: ['Επισκόπηση', 'Leads', 'Προσφορές', 'Έργα', 'Ανανεώσεις'],
    title: 'Ανανεώσεις',
    subtitle: 'Επόμενες 30 ημέρες',
    kpis: ['Ενεργοί πελάτες', 'Λήγουν τον μήνα', 'Ανοιχτές προσφορές'],
    rows: [
      { name: 'Ιστοσελίδα studio', service: 'Hosting · ετήσιο' },
      { name: 'Ηλεκτρονικό κατάστημα', service: 'Domain · .gr' },
      { name: 'Ιστοσελίδα ιατρείου', service: 'Πρόγραμμα συντήρησης' },
    ],
    due: 'Λήγει σε 7 ημέρες',
    renewed: 'Ανανεώθηκε',
    invoice: 'Τιμολόγιο εστάλη',
    scheduled: 'Προγραμματισμένο',
    toast: 'Η ανανέωση καταχωρήθηκε',
  },
} as const;

const YilleeDemo: React.FC<{ phase: number; language: Language }> = ({
  phase,
  language,
}) => {
  const t = YILLEE_COPY[language];
  const navIcons = [LayoutGrid, Inbox, FileText, FolderKanban, RefreshCw];
  const rowsIn = phase >= 1;
  const cursorOnRow = phase >= 2;
  const pressed = phase === 3;
  const renewed = phase >= 4;
  const toast = phase === 4;
  const kpiValues = ['24', renewed ? '2' : '3', '5'];

  return (
    <div className="absolute inset-0 flex flex-col">
      <WindowBar label="Yillee" accent="var(--pd-yillee)" />
      <div className="flex flex-1 min-h-0">
        <aside className="w-[134px] shrink-0 border-r border-[var(--pd-line)] bg-[var(--pd-win-2)] px-2.5 py-3 space-y-1">
          {t.nav.map((item, idx) => {
            const Icon = navIcons[idx];
            const isActive = idx === 4;
            return (
              <div
                key={item}
                className={`flex items-center gap-2 h-7 px-2 rounded-lg text-[10.5px] font-semibold ${
                  isActive
                    ? 'bg-[var(--pd-yillee)] text-[var(--pd-yillee-fg)]'
                    : 'text-[var(--pd-muted)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                <span className="truncate">{item}</span>
              </div>
            );
          })}
        </aside>

        <main className="relative flex-1 min-w-0 p-4">
          <div className="flex items-baseline justify-between mb-3">
            <div className="text-[17px] font-semibold text-[var(--pd-text)] pd-display">
              {t.title}
            </div>
            <div className="text-[10px] text-[var(--pd-muted)]">{t.subtitle}</div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3">
            {t.kpis.map((kpi, idx) => (
              <div
                key={kpi}
                className="rounded-xl border border-[var(--pd-line)] bg-[var(--pd-win)] px-2.5 py-2"
              >
                <div className="text-[9.5px] text-[var(--pd-muted)] truncate">{kpi}</div>
                <div
                  className={`text-[18px] leading-tight font-semibold tabular-nums transition-colors duration-500 ${
                    idx === 1 && renewed
                      ? 'text-[var(--pd-yillee)]'
                      : 'text-[var(--pd-text)]'
                  }`}
                >
                  {kpiValues[idx]}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            {t.rows.map((row, idx) => {
              const highlight = idx === 0 && (pressed || toast);
              return (
                <div
                  key={row.name}
                  style={{ transitionDelay: rowsIn ? `${idx * 120}ms` : '0ms' }}
                  className={`flex items-center gap-2.5 h-[42px] px-2.5 rounded-xl border transition-all duration-500 ${EASE} ${
                    rowsIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                  } ${
                    highlight
                      ? 'border-[var(--pd-yillee)] bg-[var(--pd-yillee-soft)]'
                      : 'border-[var(--pd-line)] bg-[var(--pd-win)]'
                  } ${pressed && idx === 0 ? 'scale-[0.985]' : ''}`}
                >
                  <div className="w-7 h-7 rounded-lg bg-[var(--pd-yillee-soft)] text-[var(--pd-yillee)] flex items-center justify-center shrink-0">
                    <RefreshCw className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-semibold text-[var(--pd-text)] truncate">
                      {row.name}
                    </div>
                    <div className="text-[9.5px] text-[var(--pd-muted)] truncate">
                      {row.service}
                    </div>
                  </div>
                  {idx === 0 ? (
                    <span className="relative inline-flex">
                      <StatusPill
                        tone="warning"
                        className={`transition-opacity duration-300 ${renewed ? 'opacity-0' : 'opacity-100'}`}
                      >
                        {t.due}
                      </StatusPill>
                      <StatusPill
                        tone="success"
                        className={`absolute right-0 top-0 transition-all duration-300 ${
                          renewed ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                        {t.renewed}
                      </StatusPill>
                    </span>
                  ) : (
                    <StatusPill tone={idx === 1 ? 'info' : 'neutral'}>
                      {idx === 1 ? t.invoice : t.scheduled}
                    </StatusPill>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pointer */}
          <div
            aria-hidden="true"
            className={`absolute w-4 h-4 transition-all duration-700 ${EASE} ${
              cursorOnRow && phase < 5 ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              left: cursorOnRow ? 'calc(100% - 64px)' : 'calc(100% - 30px)',
              top: cursorOnRow ? 150 : 250,
            }}
          >
            <span
              className={`absolute inset-0 rounded-full bg-[var(--pd-yillee)] transition-transform duration-300 ${
                pressed ? 'scale-150 opacity-30' : 'scale-0 opacity-0'
              }`}
            />
            <svg viewBox="0 0 16 16" className="relative w-4 h-4 drop-shadow">
              <path
                d="M2 1.5 L13 8 L8 9 L6 14 Z"
                fill="var(--pd-text)"
                stroke="var(--pd-win)"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Toast */}
          <div
            className={`absolute left-1/2 bottom-3 -translate-x-1/2 flex items-center gap-2 px-3 h-8 rounded-full bg-[var(--pd-text)] text-[var(--pd-win)] text-[11px] font-semibold shadow-lg whitespace-nowrap transition-all duration-500 ${EASE} ${
              toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-[var(--pd-success)] text-white flex items-center justify-center">
              <Check className="w-2.5 h-2.5" strokeWidth={3} />
            </span>
            {t.toast}
          </div>
        </main>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Heyroq                                                                     */
/* -------------------------------------------------------------------------- */

const HEYROQ_STEPS = [600, 1500, 700, 1200, 2700, 900];

const HEYROQ_COPY = {
  en: {
    search: 'Search places and people',
    chips: ['All', 'Nature', 'Food', 'Hidden gems'],
    title: 'Hidden viewpoint',
    meta: 'Nature · 1.2 km',
    note: 'Best at sunset. Quiet, even in summer.',
  },
  el: {
    search: 'Αναζήτηση τόπων και ανθρώπων',
    chips: ['Όλα', 'Φύση', 'Φαγητό', 'Κρυμμένα'],
    title: 'Κρυφό σημείο θέας',
    meta: 'Φύση · 1,2 χλμ.',
    note: 'Ιδανικό στο ηλιοβασίλεμα. Ήσυχο, ακόμη και το καλοκαίρι.',
  },
} as const;

const HEYROQ_PINS = [
  { x: 118, y: 150, selected: false },
  { x: 214, y: 214, selected: false },
  { x: 300, y: 128, selected: true },
  { x: 396, y: 196, selected: false },
  { x: 452, y: 112, selected: false },
];

const HeyroqDemo: React.FC<{ phase: number; language: Language }> = ({
  phase,
  language,
}) => {
  const t = HEYROQ_COPY[language];
  const pinsIn = phase >= 1 && phase <= 5;
  const selected = phase >= 2 && phase <= 4;
  const cardUp = phase === 3 || phase === 4;
  const liked = phase === 4;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[var(--pd-map-land)]">
      {/* Map artwork */}
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M360 0 C 380 60, 470 70, 520 52 L520 0 Z"
          fill="var(--pd-map-water)"
        />
        <path
          d="M0 262 C 70 236, 130 286, 210 270 C 280 256, 330 300, 390 340 L0 340 Z"
          fill="var(--pd-map-water)"
        />
        <ellipse cx="170" cy="96" rx="62" ry="34" fill="var(--pd-map-park)" />
        <ellipse cx="420" cy="252" rx="48" ry="26" fill="var(--pd-map-park)" />
        <g
          stroke="var(--pd-map-road)"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M-10 190 C 120 170, 260 200, 530 150" strokeWidth="9" />
          <path d="M250 -10 C 240 90, 280 200, 250 350" strokeWidth="7" />
          <path d="M60 -10 L 110 350" strokeWidth="4" />
          <path d="M-10 70 L 530 96" strokeWidth="4" />
          <path d="M360 120 L 520 300" strokeWidth="4" />
          <path d="M140 230 L 330 330" strokeWidth="3" />
        </g>
      </svg>

      {/* Top overlay: wordmark, search, chips */}
      <div className="absolute top-3 left-3 right-3 flex items-center gap-2">
        <div className="h-8 px-3 rounded-full pd-glass flex items-center text-[13px] font-bold tracking-tight text-[var(--pd-heyroq)] pd-display">
          heyroq
        </div>
        <div className="h-8 flex-1 min-w-0 px-3 rounded-full pd-glass flex items-center gap-2 text-[11px] text-[var(--pd-muted)]">
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{t.search}</span>
        </div>
      </div>
      <div className="absolute top-[52px] left-3 flex gap-1.5">
        {t.chips.map((chip, idx) => (
          <span
            key={chip}
            className={`h-6 px-2.5 rounded-full text-[10px] font-semibold flex items-center transition-colors duration-500 ${
              (selected ? idx === 1 : idx === 0)
                ? 'bg-[var(--pd-heyroq-text)] text-white'
                : 'pd-glass text-[var(--pd-text)]'
            }`}
          >
            {chip}
          </span>
        ))}
      </div>

      {/* Current location */}
      <div className="absolute" style={{ left: 246, top: 238 }} aria-hidden="true">
        <span className="absolute -inset-2 rounded-full bg-[#0A84FF]/25 animate-ping motion-reduce:animate-none" />
        <span className="relative block w-3 h-3 rounded-full bg-[#0A84FF] ring-2 ring-white" />
      </div>

      {/* Cluster */}
      <div
        className={`absolute w-9 h-9 -ml-[18px] -mt-[18px] rounded-full bg-[var(--pd-heyroq)] text-white text-[12px] font-bold flex items-center justify-center ring-4 ring-[var(--pd-heyroq-soft)] transition-all duration-500 ${EASE} ${
          pinsIn ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
        }`}
        style={{ left: 74, top: 236, transitionDelay: pinsIn ? '650ms' : '0ms' }}
      >
        12
      </div>

      {/* Pins */}
      {HEYROQ_PINS.map((pin, idx) => {
        const isSel = pin.selected && selected;
        return (
          <div
            key={idx}
            className={`absolute transition-all duration-500 ${EASE}`}
            style={{
              left: pin.x,
              top: pin.y,
              transform: `translate(-50%, -100%) translateY(${pinsIn ? 0 : -18}px) scale(${
                isSel ? 1.35 : pinsIn ? 1 : 0.6
              })`,
              transformOrigin: '50% 100%',
              opacity: pinsIn ? 1 : 0,
              transitionDelay: pinsIn && phase === 1 ? `${idx * 130}ms` : '0ms',
              zIndex: isSel ? 2 : 1,
            }}
          >
            <MapPin
              className={`w-7 h-7 drop-shadow-md ${
                isSel ? 'text-[var(--pd-heyroq)]' : 'text-[var(--pd-heyroq)]'
              }`}
              fill="currentColor"
              stroke="white"
              strokeWidth={1.6}
            />
            {isSel && (
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1 w-6 h-2 rounded-full bg-[var(--pd-heyroq)]/30 blur-[2px]" />
            )}
          </div>
        );
      })}

      {/* Place card */}
      <div
        className={`absolute left-3 right-3 bottom-3 rounded-2xl pd-glass-strong p-2.5 flex gap-3 shadow-xl transition-all duration-600 ${EASE} ${
          cardUp ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[120%]'
        }`}
      >
        <div className="w-[88px] h-[72px] rounded-xl shrink-0 bg-gradient-to-br from-[#FFB36B] via-[#E87924] to-[#8C3A12] flex items-end justify-start p-1.5">
          <Mountain className="w-5 h-5 text-white/90" strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <div className="text-[13.5px] font-semibold text-[var(--pd-text)] truncate pd-display">
            {t.title}
          </div>
          <div className="text-[10px] font-semibold text-[var(--pd-heyroq-text)] mb-1">
            {t.meta}
          </div>
          <div className="text-[10.5px] text-[var(--pd-muted)] leading-snug line-clamp-2">
            {t.note}
          </div>
        </div>
        <div className="flex flex-col items-center justify-center gap-0.5 pr-1">
          <span
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
              liked
                ? 'bg-[var(--pd-heyroq)] text-white scale-110'
                : 'bg-[var(--pd-heyroq-soft)] text-[var(--pd-heyroq-text)] scale-100'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={liked ? 'currentColor' : 'none'}
              strokeWidth={2.2}
            />
          </span>
          <span className="text-[10px] font-semibold tabular-nums text-[var(--pd-muted)]">
            {liked ? 129 : 128}
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Alongby                                                                    */
/* -------------------------------------------------------------------------- */

const ALONGBY_STEPS = [1500, 1300, 1400, 1300, 2700, 700];

const ALONGBY_COPY = {
  en: {
    briefLabel: 'Project brief',
    briefTitle: 'Website for a family bakery',
    pills: ['Websites', 'Business website'],
    question: 'Do you need online orders, or a menu and opening hours only?',
    budget: 'Budget',
    budgetValue: '€1,500 – €2,500',
    reviewing: 'Reviewing your brief',
    shortlist: 'Your short list',
    quotes: [
      { initials: 'MK', role: 'Web designer', price: '€2,100', weeks: '5 wks' },
      { initials: 'DP', role: 'Full-stack developer', price: '€2,350', weeks: '6 wks' },
      { initials: 'AL', role: 'Web & brand studio', price: '€1,950', weeks: '6 wks' },
    ],
    chosen: 'Chosen',
    progress: 'Project progress',
    steps: ['Proposal accepted', 'Contract signed', 'Phase 1 · Design', 'Phase 2 · Build'],
  },
  el: {
    briefLabel: 'Brief έργου',
    briefTitle: 'Ιστοσελίδα για οικογενειακό αρτοποιείο',
    pills: ['Ιστοσελίδες', 'Επαγγελματική ιστοσελίδα'],
    question: 'Χρειάζεστε online παραγγελίες ή μόνο μενού και ωράριο;',
    budget: 'Προϋπολογισμός',
    budgetValue: '1.500 € – 2.500 €',
    reviewing: 'Εξετάζουμε το brief σας',
    shortlist: 'Η σύντομη λίστα σας',
    quotes: [
      { initials: 'MK', role: 'Web designer', price: '2.100 €', weeks: '5 εβδ.' },
      { initials: 'DP', role: 'Full-stack developer', price: '2.350 €', weeks: '6 εβδ.' },
      { initials: 'AL', role: 'Web & brand studio', price: '1.950 €', weeks: '6 εβδ.' },
    ],
    chosen: 'Επιλέχθηκε',
    progress: 'Πρόοδος έργου',
    steps: ['Η πρόταση έγινε δεκτή', 'Η σύμβαση υπογράφηκε', 'Φάση 1 · Σχεδιασμός', 'Φάση 2 · Ανάπτυξη'],
  },
} as const;

const AlongbyDemo: React.FC<{ phase: number; language: Language }> = ({
  phase,
  language,
}) => {
  const t = ALONGBY_COPY[language];
  const typed = phase >= 0;
  const detailsIn = phase >= 1;
  const showReview = phase <= 1;
  const showShortlist = phase === 2 || phase === 3;
  const chosen = phase === 3;
  const showProgress = phase >= 4;
  const progressFill = phase === 4 || phase === 5;

  return (
    <div className="absolute inset-0 flex flex-col">
      <WindowBar label="alongby" accent="var(--pd-alongby)" lowercase />
      <div className="flex-1 min-h-0 grid grid-cols-[1fr_1.08fr] gap-3 p-3.5">
        {/* Brief */}
        <div className="rounded-2xl border border-[var(--pd-line)] bg-[var(--pd-win)] p-3.5 flex flex-col min-w-0">
          <div className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-muted)] mb-2">
            {t.briefLabel}
          </div>
          <div className="relative text-[14px] leading-snug font-semibold text-[var(--pd-text)] mb-3 pd-display min-h-[38px]">
            <span
              key={`typed-${phase === 0}`}
              className={`block ${phase === 0 ? 'pd-type-reveal' : ''}`}
            >
              {typed ? t.briefTitle : ''}
            </span>
          </div>
          <div
            className={`flex flex-wrap gap-1.5 mb-3 transition-all duration-500 ${EASE} ${
              detailsIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
            }`}
          >
            {t.pills.map((pill) => (
              <span
                key={pill}
                className="h-6 px-2.5 rounded-full border border-[var(--pd-line-strong)] text-[10px] font-semibold text-[var(--pd-text)] flex items-center"
              >
                {pill}
              </span>
            ))}
          </div>
          <div
            className={`rounded-xl bg-[var(--pd-win-2)] p-2.5 mb-3 transition-all duration-500 delay-150 ${EASE} ${
              detailsIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
            }`}
          >
            <p className="text-[10px] leading-snug text-[var(--pd-muted)]">{t.question}</p>
          </div>
          <div
            className={`mt-auto flex items-center justify-between border-t border-[var(--pd-line)] pt-2.5 transition-opacity duration-500 delay-300 ${
              detailsIn ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="text-[10px] text-[var(--pd-muted)]">{t.budget}</span>
            <span className="text-[11px] font-semibold tabular-nums text-[var(--pd-text)]">
              {t.budgetValue}
            </span>
          </div>
        </div>

        {/* Right panel: review → short list → progress */}
        <div className="relative min-w-0">
          {/* Reviewing */}
          <Panel visible={showReview}>
            <div className="h-full rounded-2xl border border-dashed border-[var(--pd-line-strong)] flex flex-col items-center justify-center gap-2.5 text-[11px] text-[var(--pd-muted)]">
              <span className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="w-1.5 h-1.5 rounded-full bg-[var(--pd-alongby)] animate-pulse motion-reduce:animate-none"
                    style={{ animationDelay: `${dot * 180}ms` }}
                  />
                ))}
              </span>
              {t.reviewing}
            </div>
          </Panel>

          {/* Short list */}
          <Panel visible={showShortlist}>
            <div className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-muted)] mb-2 px-0.5">
              {t.shortlist}
            </div>
            <div className="space-y-2">
              {t.quotes.map((quote, idx) => {
                const isChosen = chosen && idx === 1;
                return (
                  <div
                    key={quote.initials}
                    style={{
                      transitionDelay: showShortlist && phase === 2 ? `${idx * 140}ms` : '0ms',
                    }}
                    className={`flex items-center gap-2.5 h-[52px] px-2.5 rounded-xl border transition-all duration-500 ${EASE} ${
                      showShortlist ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-3'
                    } ${
                      isChosen
                        ? 'border-[var(--pd-alongby)] bg-[var(--pd-win)] shadow-md scale-[1.02]'
                        : 'border-[var(--pd-line)] bg-[var(--pd-win)]'
                    }`}
                  >
                    <span className="w-8 h-8 rounded-full bg-[var(--pd-win-2)] border border-[var(--pd-line)] text-[10px] font-bold text-[var(--pd-text)] flex items-center justify-center shrink-0">
                      {quote.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-[var(--pd-text)] truncate">
                        {quote.role}
                      </div>
                      <div className="text-[9.5px] text-[var(--pd-muted)] tabular-nums">
                        {quote.weeks}
                      </div>
                    </div>
                    {isChosen ? (
                      <span className="h-6 px-2 rounded-full bg-[var(--pd-alongby)] text-[var(--pd-alongby-fg)] text-[9.5px] font-semibold flex items-center gap-1">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                        {t.chosen}
                      </span>
                    ) : (
                      <span className="text-[12px] font-semibold tabular-nums text-[var(--pd-text)]">
                        {quote.price}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </Panel>

          {/* Progress */}
          <Panel visible={showProgress}>
            <div className="h-full rounded-2xl border border-[var(--pd-line)] bg-[var(--pd-win)] p-3.5">
              <div className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-muted)] mb-3">
                {t.progress}
              </div>
              <ol className="space-y-2.5">
                {t.steps.map((step, idx) => {
                  const done = idx < 2;
                  const current = idx === 2;
                  return (
                    <li key={step} className="flex items-center gap-2.5">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          done
                            ? 'bg-[var(--pd-alongby)] border-[var(--pd-alongby)] text-[var(--pd-alongby-fg)]'
                            : current
                            ? 'border-[var(--pd-alongby)]'
                            : 'border-[var(--pd-line-strong)]'
                        }`}
                      >
                        {done && <Check className="w-3 h-3" strokeWidth={3} />}
                        {current && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--pd-alongby)]" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-[11px] truncate ${
                            idx > 2
                              ? 'text-[var(--pd-muted)]'
                              : 'text-[var(--pd-text)] font-semibold'
                          }`}
                        >
                          {step}
                        </div>
                        {current && (
                          <div className="mt-1.5 h-1.5 rounded-full bg-[var(--pd-win-2)] overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-[var(--pd-alongby)] transition-[width] duration-[2200ms] ease-out ${
                                progressFill ? 'w-[62%]' : 'w-[8%]'
                              }`}
                            />
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Shared pieces                                                              */
/* -------------------------------------------------------------------------- */

const WindowBar: React.FC<{ label: string; accent: string; lowercase?: boolean }> = ({
  label,
  accent,
  lowercase,
}) => (
  <div className="h-[34px] shrink-0 flex items-center gap-3 px-3.5 border-b border-[var(--pd-line)] bg-[var(--pd-win)]">
    <span className="flex gap-1.5" aria-hidden="true">
      <span className="w-2.5 h-2.5 rounded-full bg-[var(--pd-line-strong)]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[var(--pd-line-strong)]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[var(--pd-line-strong)]" />
    </span>
    <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--pd-text)] pd-display">
      <span className="w-2 h-2 rounded-full" style={{ background: accent }} />
      <span className={lowercase ? 'lowercase' : ''}>{label}</span>
    </span>
  </div>
);

const StatusPill: React.FC<{
  tone: 'warning' | 'success' | 'info' | 'neutral';
  className?: string;
  children: React.ReactNode;
}> = ({ tone, className = '', children }) => (
  <span
    className={`h-[22px] px-2 rounded-full text-[9.5px] font-semibold whitespace-nowrap inline-flex items-center gap-1 pd-pill-${tone} ${className}`}
  >
    {children}
  </span>
);

const Panel: React.FC<{ visible: boolean; children: React.ReactNode }> = ({
  visible,
  children,
}) => (
  <div
    className={`absolute inset-0 transition-all duration-500 ${EASE} ${
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
    }`}
  >
    {children}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Public component                                                           */
/* -------------------------------------------------------------------------- */

interface ProductDemoProps {
  productKey: ProductDemoKey;
  variant?: 'card' | 'modal' | 'hero';
  className?: string;
  /** Called each time the demo completes a full loop. */
  onCycle?: () => void;
  /** Render the in-frame pause/play control (off when a parent provides one). */
  showControl?: boolean;
}

const STEPS: Record<ProductDemoKey, number[]> = {
  yillee: YILLEE_STEPS,
  heyroq: HEYROQ_STEPS,
  alongby: ALONGBY_STEPS,
};

// The most informative frame, shown when motion is reduced.
const STATIC_PHASE: Record<ProductDemoKey, number> = {
  yillee: 4,
  heyroq: 4,
  alongby: 3,
};

export const ProductDemo: React.FC<ProductDemoProps> = ({
  productKey,
  variant = 'card',
  className = '',
  onCycle,
  showControl = true,
}) => {
  const { language } = useLanguage();
  const reduced = Boolean(useReducedMotion());
  const paused = useDemosPaused();
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  // Fit the fixed canvas into the container.
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const padding = variant === 'card' ? 0.9 : 0.88;
    const update = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      setScale(Math.min(width / CANVAS_W, height / CANVAS_H) * padding);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(host);
    return () => observer.disconnect();
  }, [variant]);

  // Only animate while on screen and while the tab is visible.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setPageVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const phase = useDemoTimeline(
    STEPS[productKey],
    visible && pageVisible && !paused,
    reduced,
    STATIC_PHASE[productKey],
    onCycle
  );

  const DemoBody =
    productKey === 'yillee' ? YilleeDemo : productKey === 'heyroq' ? HeyroqDemo : AlongbyDemo;

  return (
    <div className={`relative w-full h-full ${className}`}>
    <div
      ref={hostRef}
      role="img"
      aria-label={ARIA_LABEL[productKey][language]}
      className={`pd-root pd-${productKey} ${paused ? 'pd-paused' : ''} text-left relative w-full h-full overflow-hidden select-none`}
    >
      <div aria-hidden="true" className="pd-backdrop absolute inset-0" />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2"
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `translate(-50%, -50%) scale(${scale})`,
          opacity: scale ? 1 : 0,
        }}
      >
        <div className="pd-window absolute inset-0 rounded-[20px] overflow-hidden">
          <DemoBody phase={phase} language={language} />
        </div>
        <span className="absolute -bottom-[22px] right-1 text-[10px] font-medium text-[var(--pd-caption)]">
          {EXAMPLE_LABEL[language]}
        </span>
      </div>
    </div>
    {showControl && !reduced && (
      <DemoPlaybackButton className="absolute left-3 bottom-3 z-10" />
    )}
    </div>
  );
};
