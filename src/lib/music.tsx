import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
/** Optional licensed MP3 (e.g. `/music.mp3` in /public). Unset = built-in score. */
const MUSIC_URL = (import.meta.env.VITE_MUSIC_URL as string | undefined) || '';

/**
 * Romantic background music, gracefully handled.
 *
 * • Starts only after a user gesture (browsers block autoplay) — callers
 *   invoke `start()` from a click handler.
 * • If VITE_MUSIC_URL points to a licensed .mp3, that track loops.
 * • Otherwise a built-in generative score (soft piano-like tones over warm
 *   pads, Web Audio API) plays — royalty-free by construction, no asset
 *   download, and the experience never depends on it succeeding.
 * • The mute preference is remembered for the current session.
 */

const MUTE_KEY = 'golden-proposal:music-muted';

interface MusicContextValue {
  muted: boolean;
  playing: boolean;
  toggle: () => void;
  /** Begins playback (call from a user gesture). Safe to call repeatedly. */
  start: (mood?: MusicMood) => void;
  /** A gentle ascending chime for the YES moment. */
  playSuccessChime: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
// Cmaj7 · Am7 · Fmaj7 · G — a tender, unhurried progression.
const CHORDS: number[][] = [
  [48, 60, 64, 67, 71],
  [45, 57, 60, 64, 67],
  [41, 53, 57, 60, 65],
  [43, 55, 59, 62, 67],
];
export type MusicMood = 'romantic' | 'joyful' | 'festive' | 'calm' | 'elegant';

/** Generative pools + tempo per occasion mood (royalty-free by construction). */
const MOOD_CONFIG: Record<MusicMood, { pool: number[]; melodyMs: number; chordMs: number }> = {
  romantic: { pool: [72, 74, 76, 79, 81, 83, 84], melodyMs: 2100, chordMs: 7000 },
  joyful: { pool: [72, 76, 79, 81, 84, 88], melodyMs: 1500, chordMs: 6000 },
  festive: { pool: [72, 74, 76, 79, 81, 84], melodyMs: 1700, chordMs: 6000 },
  calm: { pool: [69, 72, 74, 76, 79], melodyMs: 2700, chordMs: 8600 },
  elegant: { pool: [71, 74, 76, 79, 81, 83], melodyMs: 2400, chordMs: 8000 },
};

export function MusicProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(MUTE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timersRef = useRef<number[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const melodyIndexRef = useRef(2);
  const startedRef = useRef(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const ensureContext = useCallback((): AudioContext | null => {
    try {
      if (!ctxRef.current) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        ctxRef.current = new AC();
        const master = ctxRef.current.createGain();
        master.gain.value = 0;
        const filter = ctxRef.current.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1900;
        master.connect(filter).connect(ctxRef.current.destination);
        masterRef.current = master;
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  const tone = useCallback(
    (freq: number, delay: number, duration: number, volume: number, type: OscillatorType) => {
      const ctx = ctxRef.current;
      const master = masterRef.current;
      if (!ctx || !master) return;
      try {
        const t0 = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t0);
        gain.gain.linearRampToValueAtTime(volume, t0 + Math.min(0.6, duration * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(gain).connect(master);
        osc.start(t0);
        osc.stop(t0 + duration + 0.1);
      } catch {
        /* audio is decorative — never break the experience */
      }
    },
    [],
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearInterval(t));
    timersRef.current = [];
  }, []);

  const stopGenerative = useCallback(() => {
    clearTimers();
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
      } catch {
        /* ignore */
      }
    }
    startedRef.current = false;
    setPlaying(false);
  }, [clearTimers]);

  const startGenerative = useCallback((mood: MusicMood = 'romantic') => {
    const moodConfig = MOOD_CONFIG[mood] ?? MOOD_CONFIG.romantic;
    const ctx = ensureContext();
    if (!ctx || !masterRef.current) return;
    try {
      void ctx.resume();
      masterRef.current.gain.cancelScheduledValues(ctx.currentTime);
      masterRef.current.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);
    } catch {
      return;
    }
    startedRef.current = true;
    setPlaying(true);

    let chordIndex = 0;
    const playChord = () => {
      if (mutedRef.current) return;
      const chord = CHORDS[chordIndex % CHORDS.length];
      chordIndex += 1;
      // Warm pad (everything but the root an octave up) + soft root bass.
      tone(midiToFreq(chord[0]), 0, 7, 0.05, 'sine');
      chord.slice(1).forEach((midi) => tone(midiToFreq(midi), 0.15, 7, 0.028, 'sine'));
    };
    const playMelody = () => {
      if (mutedRef.current) return;
      const drift = Math.floor(Math.random() * 3) - 1;
      melodyIndexRef.current = Math.min(
        moodConfig.pool.length - 1,
        Math.max(0, melodyIndexRef.current + drift),
      );
      const midi = moodConfig.pool[melodyIndexRef.current];
      tone(midiToFreq(midi), 0, 3.2, 0.07, 'triangle');
      if (Math.random() > 0.6) {
        tone(midiToFreq(midi + 7), 0.35, 2.4, 0.03, 'triangle');
      }
    };

    playChord();
    window.setTimeout(() => !mutedRef.current && playMelody(), 900);
    melodyIndexRef.current = Math.min(melodyIndexRef.current, moodConfig.pool.length - 1);
    timersRef.current.push(window.setInterval(playChord, moodConfig.chordMs));
    timersRef.current.push(window.setInterval(playMelody, moodConfig.melodyMs));
  }, [ensureContext, tone]);

  const start = useCallback((mood: MusicMood = 'romantic') => {
    if (mutedRef.current || startedRef.current) return;
    try {
      if (MUSIC_URL) {
        if (!audioElRef.current) {
          const el = new Audio(MUSIC_URL);
          el.loop = true;
          el.volume = 0.55;
          el.preload = 'auto';
          audioElRef.current = el;
        }
        startedRef.current = true;
        audioElRef.current
          .play()
          .then(() => setPlaying(true))
          .catch(() => {
            // Licensed track unavailable/blocked — fall back to the
            // built-in score so the moment still feels musical.
            startedRef.current = false;
            startGenerative(mood);
          });
        return;
      }
      startGenerative(mood);
    } catch {
      /* never depend on music working */
      startedRef.current = false;
    }
  }, [startGenerative]);

  const toggle = useCallback(() => {
    setMuted((previous) => {
      const next = !previous;
      mutedRef.current = next;
      try {
        window.sessionStorage.setItem(MUTE_KEY, next ? '1' : '0');
      } catch {
        /* ignore */
      }
      if (next) {
        stopGenerative();
        try {
          audioElRef.current?.pause();
        } catch {
          /* ignore */
        }
        startedRef.current = false;
        setPlaying(false);
      } else {
        // Defer start to next tick so state settles; user gesture chain is preserved.
        window.setTimeout(() => start(), 0);
      }
      return next;
    });
  }, [start, stopGenerative]);

  const playSuccessChime = useCallback(() => {
    if (mutedRef.current) return;
    try {
      const ctx = ensureContext();
      if (!ctx || !masterRef.current) return;
      void ctx.resume();
      const wasStarted = startedRef.current;
      if (!wasStarted) {
        masterRef.current.gain.setValueAtTime(0.5, ctx.currentTime);
        startedRef.current = true;
      }
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        tone(freq, i * 0.14, 1.6, 0.09, 'sine');
        tone(freq * 2, i * 0.14, 0.9, 0.025, 'sine');
      });
    } catch {
      /* ignore */
    }
  }, [ensureContext, tone]);

  // Tear audio down when the proposal experience unmounts.
  useEffect(
    () => () => {
      clearTimers();
      try {
        audioElRef.current?.pause();
        audioElRef.current = null;
        void ctxRef.current?.close();
      } catch {
        /* ignore */
      }
      ctxRef.current = null;
      masterRef.current = null;
      startedRef.current = false;
    },
    [clearTimers],
  );

  const value = useMemo<MusicContextValue>(
    () => ({ muted, playing, toggle, start, playSuccessChime }),
    [muted, playing, toggle, start, playSuccessChime],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic(): MusicContextValue {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used inside <MusicProvider>.');
  return ctx;
}
