import { useEffect } from 'react';

interface SuccessModalProps {
  title: string;
  message: string;
  details?: Record<string, string>;
  onClose: () => void;
  onReset: () => void;
}

export default function SuccessModal({ title, message, details, onClose, onReset }: SuccessModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-title"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-warm-900/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative card max-w-md w-full p-8 text-center animate-bounce-in">
        {/* Success checkmark */}
        <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-teal-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>

        <h2 id="success-title" className="font-display text-2xl font-bold text-warm-900 mb-2">
          {title}
        </h2>
        <p className="text-warm-500 mb-6 leading-relaxed">{message}</p>

        {/* Summary of filled details */}
        {details && Object.keys(details).length > 0 && (
          <div className="bg-teal-50 rounded-xl p-4 mb-6 text-left">
            <p className="text-xs font-semibold text-teal-700 uppercase tracking-wide mb-3">Summary</p>
            <dl className="space-y-1.5">
              {Object.entries(details).filter(([, v]) => v).slice(0, 8).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 text-sm">
                  <dt className="text-warm-500 capitalize">{k.replace(/-/g, ' ')}:</dt>
                  <dd className="text-warm-800 font-medium text-right truncate max-w-[180px]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onReset} className="btn-secondary flex-1">
            Start Over
          </button>
          <button onClick={onClose} className="btn-primary flex-1">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
