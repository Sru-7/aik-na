import { useState, useEffect, useRef, useCallback } from 'react';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { useConversation } from './hooks/useConversation';
import MicButton from './components/MicButton';
import LanguageSelector from './components/LanguageSelector';
import TranscriptDisplay from './components/TranscriptDisplay';
import ConversationHistory from './components/ConversationHistory';
import TaskProgress from './components/TaskProgress';
import MicTest from './components/MicTest';
import { LanguageCode, DEFAULT_LANGUAGE, MicState, FIELD_DISPLAY_NAMES } from '../shared/constants';
import { IntentResult } from '../shared/intentTypes';

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [micState, setMicState] = useState<MicState>('idle');
  const [textInput, setTextInput] = useState('');
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Speech synthesis for spoken responses
  const { speak, stop: stopSpeaking, pause: pauseSpeaking, resume: resumeSpeaking, isSpeaking, isMuted, toggleMute } =
    useSpeechSynthesis(() => {
      setMicState('idle');
    });

  // Action dispatcher to content script in the active tab with guaranteed safety timeout
  const handleAction = useCallback(async (intent: IntentResult): Promise<{ success: boolean; message?: string; data?: unknown }> => {
    return new Promise((resolve) => {
      let settled = false;
      const watchdog = setTimeout(() => {
        if (!settled) {
          settled = true;
          console.warn('[AIK NA] Content action timed out after 2500ms for intent:', intent.intent);
          resolve({ success: false, message: 'Action timed out' });
        }
      }, 2500);

      try {
        chrome.runtime.sendMessage(
          { type: 'EXECUTE_ACTION', intent },
          (response) => {
            if (settled) return;
            settled = true;
            clearTimeout(watchdog);
            if (chrome.runtime.lastError) {
              resolve({ success: false, message: chrome.runtime.lastError.message });
            } else {
              resolve(response ?? { success: true });
            }
          }
        );
      } catch (err) {
        if (!settled) {
          settled = true;
          clearTimeout(watchdog);
          resolve({ success: false, message: String(err) });
        }
      }
    });
  }, []);

  // Conversation manager
  const { turns, context, processUserInput, greet, reset, undo, confirm, repeat } = useConversation(
    language,
    (response) => {
      setMicState('speaking');
      speak(response, language === 'auto' || language === 'hinglish' ? 'hi-IN' : language);
    },
    handleAction
  );

  // Speech recognition
  const {
    transcript,
    interimText,
    isListening,
    error: speechError,
    statusText,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition(
    language,
    async (finalText) => {
      if (!finalText.trim()) {
        setMicState('idle');
        return;
      }
      setMicState('processing');
      try {
        await processUserInput(finalText);
      } catch (err) {
        console.error('[AIK NA] Error processing voice input:', err);
      } finally {
        resetTranscript();
        setMicState(prev => (prev === 'processing' ? 'idle' : prev));
      }
    },
    (state) => {
      setMicState(state);
    }
  );

  // Greet user once on initial mount
  const hasGreeted = useRef(false);
  useEffect(() => {
    if (!hasGreeted.current) {
      hasGreeted.current = true;
      greet();
    }
  }, [greet]);

  // Handle mic button click (always acts as interrupt or toggle)
  const handleMicClick = () => {
    if (isSpeaking) {
      stopSpeaking();
      setMicState('idle');
      return;
    }
    if (isListening) {
      stopListening();
      setMicState('idle');
      return;
    }
    if (micState === 'processing') {
      stopSpeaking();
      setMicState('idle');
      return;
    }
    stopSpeaking();
    startListening();
  };

  // Handle text input submission (Text Fallback)
  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const input = textInput.trim();
    setTextInput('');
    setMicState('processing');
    try {
      await processUserInput(input);
    } catch (err) {
      console.error('[AIK NA] Error processing text input:', err);
    } finally {
      setMicState(prev => (prev === 'processing' ? 'idle' : prev));
    }
  };

  // Per-field undo from TaskProgress
  const handleUndoField = async (field: string) => {
    await handleAction({
      intent: 'FILL_FIELD',
      field,
      value: '',
      responseText: '',
      language,
      confidence: 1,
    });
    const label = FIELD_DISPLAY_NAMES[field] ?? field;
    setStatusMessage(`Cleared ${label}`);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  // Sync mic state with confirmation
  useEffect(() => {
    if (context.awaitingConfirmation) {
      setMicState('waiting');
    } else if (micState === 'waiting') {
      setMicState('idle');
    }
  }, [context.awaitingConfirmation, micState]);

  return (
    <div
      className={`min-h-screen flex flex-col bg-warm-50 text-warm-900 transition-colors ${
        highContrast ? 'high-contrast' : ''
      } ${largeText ? 'text-base' : 'text-sm'}`}
    >
      {/* ── Header with Branding & Accessibility Controls ── */}
      <header className="p-4 bg-white border-b border-warm-200 shadow-sm sticky top-0 z-20">
        <div className="flex items-center justify-between gap-2">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-md">
              <span className="flex items-end gap-0.5 h-4" aria-hidden>
                {[6, 12, 16, 12, 6].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 bg-white rounded-full transition-all"
                    style={{
                      height: isListening ? undefined : h,
                      animation: isListening ? `waveBar 0.8s ease-in-out ${i * 0.15}s infinite` : 'none',
                    }}
                  />
                ))}
              </span>
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-teal-900 leading-tight">AIK NA</h1>
              <p className="text-[11px] text-warm-500 font-medium">Your voice. Your language.</p>
            </div>
          </div>

          {/* Quick Accessibility Toggles */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => toggleMute()}
              title={isMuted ? 'Unmute voice' : 'Mute voice'}
              aria-label={isMuted ? 'Unmute spoken responses' : 'Mute spoken responses'}
              className={`p-1.5 rounded-lg border text-xs font-semibold ${
                isMuted ? 'bg-red-50 text-red-700 border-red-200' : 'bg-warm-100 text-warm-600 border-warm-200 hover:bg-warm-200'
              }`}
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
            <button
              onClick={() => setHighContrast(!highContrast)}
              title="Toggle High Contrast"
              aria-pressed={highContrast}
              className={`p-1.5 rounded-lg border text-xs font-semibold ${
                highContrast ? 'bg-warm-900 text-white border-warm-900' : 'bg-warm-100 text-warm-600 border-warm-200 hover:bg-warm-200'
              }`}
            >
              🌓
            </button>
            <button
              onClick={() => setLargeText(!largeText)}
              title="Toggle Large Text"
              aria-pressed={largeText}
              className={`p-1.5 rounded-lg border text-xs font-semibold ${
                largeText ? 'bg-teal-600 text-white border-teal-600' : 'bg-warm-100 text-warm-600 border-warm-200 hover:bg-warm-200'
              }`}
            >
              A+
            </button>
          </div>
        </div>

        {/* Language Selector */}
        <div className="mt-3">
          <LanguageSelector value={language} onChange={setLanguage} />
        </div>
      </header>

      {/* ── Main Scrollable Content ── */}
      <main className="flex-1 p-4 flex flex-col gap-3 overflow-y-auto">
        {/* Status Toast */}
        {statusMessage && (
          <div className="p-2.5 rounded-xl bg-teal-100 text-teal-800 text-xs font-medium text-center animate-fade-in">
            {statusMessage}
          </div>
        )}

        {/* Speech Error Banner */}
        {speechError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-bounce-in">
            <span className="text-base" aria-hidden>⚠️</span>
            <div className="flex-1">
              <p className="font-semibold">Microphone Notice</p>
              <p className="text-warm-700 mt-0.5">{speechError}</p>
            </div>
          </div>
        )}

        {/* Live Mic Diagnostic Tool */}
        <MicTest />

        {/* Task Progress (filled fields summary) */}
        <TaskProgress filledFields={context.filledFields} onUndoField={handleUndoField} />

        {/* Live Transcription Display */}
        <TranscriptDisplay interimText={interimText} finalText={transcript} isListening={isListening} />

        {/* Confirmation Interface (Sensitive Actions Gate) */}
        {context.awaitingConfirmation && (
          <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-md animate-bounce-in">
            <div className="flex items-center gap-2 text-amber-800 font-bold mb-1.5">
              <span className="text-xl" aria-hidden>⚠️</span>
              <h3>Confirmation Required</h3>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed mb-3">
              {context.pendingAction?.responseText || 'Please confirm before submitting this action.'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => confirm(true)}
                className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1"
              >
                ✓ Yes, Proceed
              </button>
              <button
                type="button"
                onClick={() => confirm(false)}
                className="flex-1 py-2.5 bg-warm-200 hover:bg-warm-300 text-warm-800 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1"
              >
                ✕ Cancel
              </button>
            </div>
          </div>
        )}

        {/* Conversation History */}
        <div className="flex-1 min-h-[160px] max-h-[320px] overflow-y-auto rounded-2xl p-2 bg-warm-100/60 border border-warm-200">
          <ConversationHistory turns={turns} />
        </div>
      </main>

      {/* ── Fixed Control Bar (Microphone, Toolbar & Text Fallback) ── */}
      <footer className="p-4 bg-white border-t border-warm-200 shadow-lg space-y-3">
        {/* Large Central Microphone */}
        <div className="flex flex-col items-center gap-1.5">
          <MicButton state={micState} onClick={handleMicClick} />
          {statusText && (
            <p className="text-[11px] text-warm-600 font-medium text-center truncate max-w-[280px]">
              {statusText}
            </p>
          )}
        </div>

        {/* Controls Toolbar: Undo, Repeat, Stop / Pause */}
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={context.undoStack.length === 0}
            title="Undo last filled field"
            className="px-3 py-1.5 rounded-xl border border-warm-200 bg-warm-50 text-warm-700 text-xs font-semibold hover:bg-warm-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-all"
          >
            ↩️ Undo
          </button>
          <button
            type="button"
            onClick={repeat}
            title="Repeat last response aloud"
            className="px-3 py-1.5 rounded-xl border border-warm-200 bg-warm-50 text-warm-700 text-xs font-semibold hover:bg-warm-100 flex items-center gap-1 transition-all"
          >
            🔁 Repeat
          </button>
          {isSpeaking ? (
            <button
              type="button"
              onClick={stopSpeaking}
              title="Stop speaking"
              className="px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 flex items-center gap-1 transition-all"
            >
              ⏹️ Stop
            </button>
          ) : isListening ? (
            <button
              type="button"
              onClick={stopListening}
              title="Pause listening"
              className="px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100 flex items-center gap-1 transition-all"
            >
              ⏸️ Pause
            </button>
          ) : null}
          <button
            type="button"
            onClick={reset}
            title="Reset conversation"
            className="px-3 py-1.5 rounded-xl border border-warm-200 bg-warm-50 text-warm-600 text-xs hover:bg-warm-100 flex items-center gap-1 transition-all"
          >
            🔄 Reset
          </button>
        </div>

        {/* Text Input Fallback */}
        <form onSubmit={handleTextSubmit} className="flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type your command in Hindi/English..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-warm-200 text-xs text-warm-800 placeholder:text-warm-400 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-warm-50"
            aria-label="Text command fallback input"
          />
          <button
            type="submit"
            disabled={!textInput.trim()}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            aria-label="Send text command"
          >
            Send
          </button>
        </form>
      </footer>
    </div>
  );
}
