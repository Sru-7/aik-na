import { LANGUAGE_OPTIONS, LanguageCode } from '../../shared/constants';

interface LanguageSelectorProps {
  value:    LanguageCode;
  onChange: (lang: LanguageCode) => void;
}

export default function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="language-selector" className="text-xs font-semibold text-warm-500 uppercase tracking-wider">
        Language
      </label>
      <div className="relative">
        <select
          id="language-selector"
          value={value}
          onChange={e => onChange(e.target.value as LanguageCode)}
          className="
            w-full pl-3 pr-8 py-2 rounded-xl border border-warm-200
            bg-white text-sm text-warm-800 font-medium
            focus:outline-none focus:ring-2 focus:ring-teal-500
            appearance-none cursor-pointer
          "
          aria-label="Select speech recognition language"
        >
          {LANGUAGE_OPTIONS.map(({ code, nativeLabel, label, flag }) => (
            <option key={code} value={code}>
              {flag} {nativeLabel} — {label}
            </option>
          ))}
        </select>
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-warm-400">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>
    </div>
  );
}
