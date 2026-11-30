import { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  filled?: boolean;
  children: ReactNode;
}

export default function FormField({ id, label, required, error, hint, filled, children }: FormFieldProps) {
  return (
    <div className={`space-y-1 transition-all duration-300 ${filled ? 'opacity-100' : ''}`}>
      <label htmlFor={id} className="form-label flex items-center gap-1">
        {label}
        {required && <span className="text-red-500 font-normal" aria-hidden>*</span>}
        {filled && (
          <span className="ml-auto text-teal-600 text-xs font-normal flex items-center gap-1">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Filled by voice
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-warm-400">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-500 flex items-center gap-1" role="alert">
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
