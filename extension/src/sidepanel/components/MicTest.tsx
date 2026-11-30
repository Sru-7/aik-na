import { useState, useRef, useEffect } from 'react';

export default function MicTest() {
  const [isOpen, setIsOpen] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [deviceLabel, setDeviceLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const startTest = async () => {
    setErrorMsg('');
    setAudioLevel(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const track = stream.getAudioTracks()[0];
      setDeviceLabel(track?.label || 'Default System Microphone');

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setIsTesting(true);

      const checkVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        // Scale 0-255 to percentage 0-100%
        const percent = Math.min(100, Math.round((avg / 80) * 100));
        setAudioLevel(percent);
        animFrameRef.current = requestAnimationFrame(checkVolume);
      };
      checkVolume();
    } catch (err: any) {
      console.error('[MicTest] Error:', err);
      setIsTesting(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMsg('Permission Denied: Please allow microphone access in Chrome settings.');
      } else if (err.name === 'NotFoundError') {
        setErrorMsg('No microphone found: Please plug in a microphone or headset.');
      } else {
        setErrorMsg(`Microphone error: ${err.message || err.name}`);
      }
    }
  };

  const stopTest = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsTesting(false);
    setAudioLevel(0);
  };

  useEffect(() => {
    return () => stopTest();
  }, []);

  return (
    <div className="border border-warm-200 rounded-xl bg-white overflow-hidden text-xs">
      <button
        type="button"
        onClick={() => {
          if (isOpen) stopTest();
          setIsOpen(!isOpen);
        }}
        className="w-full px-3 py-2 flex items-center justify-between text-warm-700 hover:bg-warm-50 font-medium transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <span>🛠️</span>
          <span>Microphone Diagnostic & Hardware Test</span>
        </span>
        <span className="text-warm-400 font-bold">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="p-3 border-t border-warm-100 bg-warm-50/50 space-y-2.5">
          <p className="text-warm-600 leading-relaxed text-[11px]">
            Test if your microphone is transmitting audio to Chrome. Click <strong>Test Microphone</strong> and speak:
          </p>

          {!isTesting ? (
            <button
              type="button"
              onClick={startTest}
              className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <span>🎙️</span>
              <span>Start Live Mic Test</span>
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-warm-700">
                <span className="truncate max-w-[180px] font-medium" title={deviceLabel}>
                  Device: {deviceLabel}
                </span>
                <span className="font-bold text-teal-700">{audioLevel}%</span>
              </div>

              {/* Live Volume Meter Bar */}
              <div className="h-3 w-full bg-warm-200 rounded-full overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-75 ${
                    audioLevel > 15 ? 'bg-teal-500' : audioLevel > 5 ? 'bg-amber-400' : 'bg-warm-400'
                  }`}
                  style={{ width: `${Math.max(4, audioLevel)}%` }}
                />
              </div>

              {audioLevel > 5 ? (
                <p className="text-[11px] text-teal-700 font-semibold flex items-center gap-1">
                  <span>✓</span>
                  <span>Audio detected! Your microphone is transmitting clearly.</span>
                </p>
              ) : (
                <p className="text-[11px] text-warm-500 italic">
                  Say something... (If volume stays at 0%, check Windows mute or volume settings).
                </p>
              )}

              <button
                type="button"
                onClick={stopTest}
                className="w-full py-1.5 bg-warm-200 hover:bg-warm-300 text-warm-800 rounded-lg font-medium transition-colors text-[11px]"
              >
                Stop Test
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px]">
              {errorMsg}
            </div>
          )}

          {/* Quick Chrome Extension permission instruction */}
          <div className="pt-1 text-[11px] text-warm-500 space-y-1">
            <p className="font-semibold text-warm-700">Chrome Permission Shortcut:</p>
            <p>1. In Chrome, go to <code className="bg-warm-100 px-1 py-0.5 rounded text-warm-800">chrome://extensions</code></p>
            <p>2. Click <strong>Details</strong> on AIK NA &gt; <strong>Site settings</strong></p>
            <p>3. Set <strong>Microphone</strong> to <strong>Allow</strong></p>
          </div>
        </div>
      )}
    </div>
  );
}
