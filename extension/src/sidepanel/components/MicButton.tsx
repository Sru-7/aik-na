import { MicState } from '../../shared/constants';

interface MicButtonProps {
  state:    MicState;
  onClick:  () => void;
  disabled?: boolean;
}

const STATE_CONFIG: Record<MicState, { bg: string; ring: string; icon: JSX.Element; label: string; animate: boolean }> = {
  idle: {
    bg: 'bg-teal-600 hover:bg-teal-700 active:scale-95',
    ring: 'ring-teal-200',
    label: 'Start listening',
    animate: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" x2="12" y1="19" y2="22" />
      </svg>
    ),
  },
  listening: {
    bg: 'bg-red-500 hover:bg-red-600',
    ring: 'ring-red-200',
    label: 'Stop listening',
    animate: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" x2="12" y1="19" y2="22" />
        <circle cx="12" cy="12" r="2" fill="white" stroke="none" />
      </svg>
    ),
  },
  processing: {
    bg: 'bg-amber-500',
    ring: 'ring-amber-200',
    label: 'Processing…',
    animate: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-8 h-8 animate-spin">
        <circle cx="12" cy="12" r="10" strokeOpacity={0.3} />
        <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
      </svg>
    ),
  },
  speaking: {
    bg: 'bg-teal-700',
    ring: 'ring-teal-300',
    label: 'AIK NA is speaking…',
    animate: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
    ),
  },
  waiting: {
    bg: 'bg-purple-600',
    ring: 'ring-purple-200',
    label: 'Awaiting confirmation',
    animate: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  error: {
    bg: 'bg-red-600 hover:bg-red-700',
    ring: 'ring-red-200',
    label: 'Error — click to retry',
    animate: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" x2="9" y1="9" y2="15" />
        <line x1="9" x2="15" y1="9" y2="15" />
      </svg>
    ),
  },
};

const STATE_LABELS: Record<MicState, string> = {
  idle:       'Tap to speak',
  listening:  '● Listening…',
  processing: '⟳ Processing…',
  speaking:   '♪ Speaking…',
  waiting:    '? Confirm?',
  error:      '✕ Error — retry',
};

export default function MicButton({ state, onClick, disabled }: MicButtonProps) {
  const cfg = STATE_CONFIG[state];
  const isActive = state === 'listening' || state === 'processing' || state === 'speaking';

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Pulse rings */}
      <div className="relative flex items-center justify-center">
        {cfg.animate && (
          <>
            <div className={`absolute w-24 h-24 rounded-full ${cfg.ring} ring-4 opacity-30 pulse-ring`} style={{ animationDuration: '1.5s' }} />
            <div className={`absolute w-20 h-20 rounded-full ${cfg.ring} ring-2 opacity-50 pulse-ring`} style={{ animationDuration: '1.5s', animationDelay: '0.3s' }} />
          </>
        )}
        <button
          onClick={onClick}
          disabled={disabled}
          aria-label={cfg.label}
          aria-pressed={isActive}
          className={`
            relative z-10 w-16 h-16 rounded-full text-white
            flex items-center justify-center
            shadow-lg transition-all duration-200
            focus:outline-none focus:ring-4 focus:ring-offset-2
            disabled:opacity-60 disabled:cursor-not-allowed
            ${cfg.bg}
          `}
        >
          {cfg.icon}
        </button>
      </div>

      {/* State label */}
      <span
        className={`text-xs font-semibold tracking-wide px-3 py-1 rounded-full ${
          state === 'listening'  ? 'bg-red-100 text-red-700'   :
          state === 'speaking'   ? 'bg-teal-100 text-teal-700' :
          state === 'processing' ? 'bg-amber-100 text-amber-700' :
          state === 'waiting'    ? 'bg-purple-100 text-purple-700' :
          state === 'error'      ? 'bg-red-100 text-red-700'   :
          'bg-warm-100 text-warm-600'
        }`}
      >
        {STATE_LABELS[state]}
      </span>
    </div>
  );
}
