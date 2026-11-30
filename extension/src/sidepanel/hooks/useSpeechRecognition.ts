import { useCallback, useRef, useState, useEffect } from 'react';
import { MicState } from '../../shared/constants';

export interface SpeechRecognitionHook {
  transcript:    string;
  interimText:   string;
  isListening:   boolean;
  isSupported:   boolean;
  error:         string | null;
  statusText:    string;
  startListening: () => void;
  stopListening:  () => void;
  resetTranscript:() => void;
}

export function useSpeechRecognition(
  language: string,
  onResult: (finalText: string) => void,
  onMicStateChange: (state: MicState) => void
): SpeechRecognitionHook {
  const [transcript,  setTranscript]  = useState('');
  const [interimText, setInterimText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error,       setError]       = useState<string | null>(null);
  const [statusText,  setStatusText]  = useState<string>('Ready');

  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef<string>('');
  const latestInterimRef = useRef<string>('');
  const silenceTimerRef = useRef<any>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    clearSilenceTimer();
    setTranscript('');
    setInterimText('');
    finalTranscriptRef.current = '';
    latestInterimRef.current = '';
    setStatusText('Ready');
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser. Please use Google Chrome.');
      onMicStateChange('error');
      return;
    }

    setError(null);
    setTranscript('');
    setInterimText('');
    finalTranscriptRef.current = '';
    latestInterimRef.current = '';
    clearSilenceTimer();
    setStatusText('Starting microphone...');

    // Abort previous instance if active
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
    }

    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    const recognition = new SR();

    // Map language setting
    // en-IN recognizes Indian English & Hinglish accents reliably in Chrome
    let effectiveLang = language;
    if (language === 'auto' || language === 'hinglish') {
      effectiveLang = 'en-IN';
    }

    recognition.lang            = effectiveLang;
    recognition.interimResults  = true;
    recognition.continuous      = true;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setIsListening(true);
      onMicStateChange('listening');
      setStatusText(`● Listening in ${effectiveLang}... Speak now`);
    };

    // Audio and speech detection callbacks
    recognition.onaudiostart = () => {
      setStatusText('🎙️ Microphone active... Speak loud and clear');
    };

    recognition.onsoundstart = () => {
      setStatusText('🔊 Sound detected...');
    };

    recognition.onspeechstart = () => {
      setStatusText('🗣️ Speech detected... transcribing');
    };

    recognition.onspeechend = () => {
      setStatusText('⏳ Speech ended, finalizing...');
    };

    recognition.onresult = (event: any) => {
      clearSilenceTimer();
      let accumulatedFinal = '';
      let currentInterim = '';

      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          accumulatedFinal += res[0].transcript + ' ';
        } else {
          currentInterim += res[0].transcript;
        }
      }

      finalTranscriptRef.current = accumulatedFinal.trim();
      latestInterimRef.current = currentInterim.trim();

      setTranscript(finalTranscriptRef.current);
      setInterimText(currentInterim);

      const combinedText = (finalTranscriptRef.current + ' ' + currentInterim).trim();
      if (combinedText) {
        setStatusText(`📝 Heard: "${combinedText}"`);
        // If user pauses for 1.6 seconds, automatically finalize and submit
        silenceTimerRef.current = setTimeout(() => {
          stopListening();
        }, 1600);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      clearSilenceTimer();

      // Crucial: Use final transcript or fallback to the latest interim text if stopped before finalization
      const fullText = (finalTranscriptRef.current || latestInterimRef.current).trim();

      setInterimText('');

      if (fullText) {
        setTranscript(fullText);
        setStatusText(`✓ Finished: "${fullText}"`);
        onMicStateChange('processing');
        onResult(fullText);
      } else {
        setStatusText('Idle (tap mic to speak)');
        onMicStateChange('idle');
      }
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      setInterimText('');
      clearSilenceTimer();
      console.warn('[AIK NA] SpeechRecognition error:', event.error);

      switch (event.error) {
        case 'not-allowed':
          setError('Microphone access denied. In Chrome, please allow microphone access for AIK NA.');
          setStatusText('✕ Mic blocked');
          onMicStateChange('error');
          break;
        case 'no-speech':
          setError('No words recognized. Try selecting "English (India)" or speaking closer to the mic.');
          setStatusText('No speech heard');
          onMicStateChange('idle');
          break;
        case 'audio-capture':
          setError('Could not capture audio. Verify your microphone in Windows sound settings.');
          setStatusText('✕ Audio capture error');
          onMicStateChange('error');
          break;
        case 'network':
          setError('Network issue with speech recognition. Check your internet connection.');
          setStatusText('✕ Network error');
          onMicStateChange('error');
          break;
        case 'language-not-supported':
          setError(`Language "${language}" not supported by your browser voice engine. Switching to English (India) is recommended.`);
          setStatusText('✕ Language error');
          onMicStateChange('idle');
          break;
        default:
          setError(`Notice: ${event.error}. You can also type commands below!`);
          setStatusText(`Notice: ${event.error}`);
          onMicStateChange('idle');
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (err: any) {
      console.error('[AIK NA] Failed to start recognition:', err);
      setError('Could not start microphone. Click the mic button again.');
      setStatusText('✕ Start error');
      onMicStateChange('idle');
    }
  }, [language, isSupported, onResult, onMicStateChange, stopListening]);

  useEffect(() => {
    return () => {
      clearSilenceTimer();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, []);

  return {
    transcript,
    interimText,
    isListening,
    isSupported,
    error,
    statusText,
    startListening,
    stopListening,
    resetTranscript,
  };
}
