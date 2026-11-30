import { useCallback, useRef, useState, useEffect } from 'react';

export interface SpeechSynthesisHook {
  isSpeaking:  boolean;
  isSupported: boolean;
  speak:       (text: string, lang?: string) => void;
  stop:        () => void;
  pause:       () => void;
  resume:      () => void;
  isMuted:     boolean;
  toggleMute:  () => void;
}

export function useSpeechSynthesis(onDone?: () => void): SpeechSynthesisHook {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted,    setIsMuted]    = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const watchdogRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onDoneRef    = useRef(onDone);
  onDoneRef.current  = onDone;

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const cleanupWatchdog = useCallback(() => {
    if (watchdogRef.current) {
      clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }, []);

  const finishSpeaking = useCallback(() => {
    cleanupWatchdog();
    setIsSpeaking(false);
    (window as any).__aikNaActiveUtterance = null;
    utteranceRef.current = null;
    onDoneRef.current?.();
  }, [cleanupWatchdog]);

  const stop = useCallback(() => {
    cleanupWatchdog();
    if (isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch (err) {
        console.warn('[useSpeechSynthesis] cancel error:', err);
      }
    }
    setIsSpeaking(false);
    (window as any).__aikNaActiveUtterance = null;
    utteranceRef.current = null;
  }, [isSupported, cleanupWatchdog]);

  const speak = useCallback((text: string, lang = 'hi-IN') => {
    if (!isSupported || isMuted || !text.trim()) {
      finishSpeaking();
      return;
    }

    // Cancel any existing speech first
    cleanupWatchdog();
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang   = lang;
    utterance.rate   = 0.95;
    utterance.pitch  = 1.0;
    utterance.volume = 1.0;

    // Attach to window to prevent Chrome GC bug during playback
    (window as any).__aikNaActiveUtterance = utterance;
    utteranceRef.current = utterance;

    // Try to find matching voice
    try {
      const voices = window.speechSynthesis.getVoices();
      const match  = voices.find(v => v.lang.startsWith(lang.split('-')[0]));
      if (match) utterance.voice = match;
    } catch {
      // ignore voice lookup failure
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      finishSpeaking();
    };

    utterance.onerror = (e) => {
      console.warn('[useSpeechSynthesis] utterance error:', e);
      finishSpeaking();
    };

    // Chrome Watchdog: Chrome SpeechSynthesis can freeze without firing onend.
    // Estimated playback: ~10 chars per second plus generous safety margin.
    const estimatedDurationMs = Math.max(3000, Math.ceil(text.length * 110) + 2000);
    watchdogRef.current = setTimeout(() => {
      console.warn('[useSpeechSynthesis] Speech watchdog timeout triggered — unlocking state.');
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
      finishSpeaking();
    }, estimatedDurationMs);

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('[useSpeechSynthesis] speak error:', err);
      finishSpeaking();
    }
  }, [isSupported, isMuted, finishSpeaking, cleanupWatchdog]);

  const pause  = useCallback(() => { window.speechSynthesis?.pause(); }, []);
  const resume = useCallback(() => { window.speechSynthesis?.resume(); }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      if (!prev) {
        stop();
      }
      return !prev;
    });
  }, [stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupWatchdog();
      if (isSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [cleanupWatchdog, isSupported]);

  return { isSpeaking, isSupported, speak, stop, pause, resume, isMuted, toggleMute };
}
