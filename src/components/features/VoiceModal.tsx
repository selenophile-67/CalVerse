import React, { useState } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { useCalc } from '../../context/CalcContext';
import { evaluateExpression } from '../../core/mathEngine';

function spokenToMath(transcript: string): string {
  return transcript
    .toLowerCase()
    .replace(/what is|calculate|compute|equals|please/g, '')
    .replace(/square root of\s*(\d+(\.\d+)?)/g, 'sqrt($1)')
    .replace(/cube root of\s*(\d+(\.\d+)?)/g, 'cbrt($1)')
    .replace(/sine of\s*(\d+(\.\d+)?)\s*(degrees)?/g, 'sin($1)')
    .replace(/cosine of\s*(\d+(\.\d+)?)\s*(degrees)?/g, 'cos($1)')
    .replace(/tangent of\s*(\d+(\.\d+)?)\s*(degrees)?/g, 'tan($1)')
    .replace(/multiplied by|times/g, '*')
    .replace(/divided by|over/g, '/')
    .replace(/plus/g, '+')
    .replace(/minus/g, '-')
    .replace(/squared/g, '^2')
    .replace(/cubed/g, '^3')
    .replace(/to the power of/g, '^')
    .replace(/factorial/g, '!')
    .replace(/pi/g, 'pi')
    .replace(/\?/g, '')
    .trim();
}

export const VoiceModal: React.FC = () => {
  const { voiceOpen, setVoiceOpen, settings, addHistory, sendToActive, setActiveMode } = useCalc();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [expr, setExpr] = useState('');
  const [status, setStatus] = useState('Click the microphone or type a spoken phrase.');

  if (!voiceOpen) return null;

  const evalRes = expr ? evaluateExpression(expr, { angleMode: settings.angleMode, precision: settings.precision }) : null;

  const startListening = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setStatus('Speech recognition is unavailable in this browser. Type your phrase below.');
      return;
    }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    setListening(true);
    setStatus('Listening...');
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setTranscript(text);
      setExpr(spokenToMath(text));
      setStatus('Recognized expression ready.');
    };
    rec.onerror = () => {
      setStatus('Microphone permission denied or no speech detected.');
      setListening(false);
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const speakResult = () => {
    if (!evalRes?.ok || !('speechSynthesis' in window)) return;
    const utter = new SpeechSynthesisUtterance(`${expr} equals ${evalRes.formatted}`);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <div className="cv-surface rounded-2xl w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Voice Calculator</h2>
          <button type="button" onClick={() => setVoiceOpen(false)} className="p-1 rounded hover:bg-[var(--cv-surface-muted)]" aria-label="Close"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex flex-col items-center gap-3 py-2">
          <button
            type="button"
            onClick={startListening}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-transform ${
              listening ? 'bg-red-600 text-white scale-105' : 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)]'
            }`}
            aria-label="Start voice input"
          >
            {listening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>
          <p className="text-xs text-[var(--cv-text-subtle)] text-center">{status}</p>
        </div>

        <label className="block text-xs space-y-1">
          <span>Recognized phrase (or type manually)</span>
          <input
            value={transcript}
            onChange={(e) => { setTranscript(e.target.value); setExpr(spokenToMath(e.target.value)); }}
            placeholder='e.g. "what is 25 multiplied by 12"'
            className="cv-input w-full rounded-lg px-3 py-2"
          />
        </label>

        <label className="block text-xs space-y-1">
          <span>Converted Expression</span>
          <input value={expr} onChange={(e) => setExpr(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
        </label>

        {evalRes && (
          <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)] flex items-center justify-between">
            <span className={`font-mono text-lg font-semibold ${evalRes.ok ? 'text-[var(--cv-accent)]' : 'text-red-500 text-xs'}`}>
              {evalRes.ok ? `= ${evalRes.formatted}` : evalRes.error}
            </span>
            {evalRes.ok && (
              <div className="flex gap-1.5">
                <button type="button" onClick={speakResult} className="cv-key p-1.5 rounded-lg" title="Speak result"><Volume2 className="w-4 h-4" /></button>
                <button
                  type="button"
                  onClick={() => {
                    addHistory('standard', expr, evalRes.formatted!);
                    sendToActive(expr);
                    setActiveMode('standard');
                    setVoiceOpen(false);
                  }}
                  className="cv-key-primary px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  Use
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
