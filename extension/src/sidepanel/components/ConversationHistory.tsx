import { useEffect, useRef } from 'react';
import { ConversationTurn } from '../../shared/intentTypes';

interface ConversationHistoryProps {
  turns: ConversationTurn[];
}

export default function ConversationHistory({ turns }: ConversationHistoryProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns.length]);

  if (turns.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="text-4xl mb-3" aria-hidden>🎙️</div>
        <p className="text-sm text-warm-500 leading-relaxed">
          Tap the microphone and start speaking in your language.<br />
          <span className="text-xs text-warm-400">Hindi, English, Marathi, Hinglish…</span>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 py-1" role="log" aria-label="Conversation history" aria-live="polite">
      {turns.map(turn => (
        <div
          key={turn.id}
          className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`
              max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed
              ${turn.role === 'user'
                ? 'bg-teal-600 text-white rounded-br-sm'
                : 'bg-white border border-warm-200 text-warm-800 rounded-bl-sm shadow-sm'
              }
            `}
          >
            {/* Role label */}
            <p className={`text-xs font-semibold mb-0.5 ${turn.role === 'user' ? 'text-teal-200' : 'text-teal-600'}`}>
              {turn.role === 'user' ? 'You' : '🎙️ AIK NA'}
            </p>
            <p>{turn.text}</p>
            {/* Timestamp */}
            <p className={`text-xs mt-1 ${turn.role === 'user' ? 'text-teal-200' : 'text-warm-400'}`}>
              {new Date(turn.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
