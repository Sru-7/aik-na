interface TranscriptDisplayProps {
  interimText: string;
  finalText:   string;
  isListening: boolean;
}

export default function TranscriptDisplay({ interimText, finalText, isListening }: TranscriptDisplayProps) {
  if (!isListening && !interimText && !finalText) return null;

  return (
    <div
      className="bg-warm-50 border border-warm-200 rounded-xl p-3 min-h-[48px]"
      aria-live="polite"
      aria-atomic="false"
      role="status"
    >
      <div className="flex items-start gap-2">
        {isListening && (
          <div className="flex items-end gap-0.5 flex-shrink-0 mt-1">
            {[6, 10, 14, 10, 6].map((h, i) => (
              <span
                key={i}
                className="inline-block w-1 rounded-sm bg-red-500"
                style={{
                  height: h,
                  animation: `waveBar 0.8s ease-in-out ${i * 0.15}s infinite`,
                }}
              />
            ))}
          </div>
        )}
        <div className="flex-1 text-sm leading-relaxed">
          {finalText && <span className="text-warm-800 font-medium">{finalText} </span>}
          {interimText && <span className="text-warm-400 italic">{interimText}</span>}
          {isListening && !finalText && !interimText && (
            <span className="text-warm-400 italic">Listening…</span>
          )}
        </div>
      </div>
    </div>
  );
}
