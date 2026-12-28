"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/**
 * Pure Web Audio API warm acoustic drone & chime synthesizer.
 * Never autoplays; activates only on explicit user tap. Zero external MP3 dependencies.
 */
export function AmbientSoundToggle() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const toggleSound = async () => {
    if (playing) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (masterGainRef.current && ctxRef.current) {
        masterGainRef.current.gain.exponentialRampToValueAtTime(
          0.0001,
          ctxRef.current.currentTime + 0.4
        );
      }
      setPlaying(false);
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = ctxRef.current || new AudioCtx();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.8);
    master.connect(ctx.destination);
    masterGainRef.current = master;

    // Gentle tanpura-inspired warm fifth chord notes (C3, G3, C4, E4, G4)
    const freqs = [130.81, 196.0, 261.63, 329.63, 392.0];
    let step = 0;

    const pluckNote = (freq: number, duration = 4.2) => {
      if (!ctxRef.current || !masterGainRef.current) return;
      const now = ctxRef.current.currentTime;
      const osc = ctxRef.current.createOscillator();
      const gain = ctxRef.current.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.35, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(masterGainRef.current);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    };

    pluckNote(freqs[0], 5);
    pluckNote(freqs[2], 4.5);

    timerRef.current = window.setInterval(() => {
      step = (step + 1) % freqs.length;
      pluckNote(freqs[step], 4.2);
    }, 1800);

    setPlaying(true);
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={playing}
      aria-label={playing ? "Pause ambient wedding music" : "Play ambient wedding music"}
      title={playing ? "Pause ambient wedding music" : "Play gentle ambient wedding music"}
      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        playing
          ? "bg-[#3B4A2F] text-[#FFFDF9]"
          : "text-[#6E625B] hover:text-[#342522]"
      }`}
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{playing ? "Music On" : "Music"}</span>
    </button>
  );
}
