// Memutar suara contoh berulang kali: rekaman (ayah/ibu/guru) kalau ada, lalu audio qari bawaan, terakhir suara mesin.
import { getClip } from "./recordings";
import { bundledAudio } from "@/data/surahAudio";
import { speak, stopSpeaking } from "./speech";

let stopper: (() => void) | null = null;

/** Hentikan pemutaran yang sedang berjalan. */
export function stopPlayback() {
  const s = stopper;
  stopper = null;
  s?.();
  stopSpeaking();
}

export type PlayOpts = {
  times?: number;
  /** 1 = normal, 0.75 = pelan. */
  rate?: number;
  /** Dipanggil setiap satu putaran selesai (n mulai dari 1). */
  onEach?: (n: number) => void;
  onEnd?: (finished: boolean) => void;
};

/** Putar satu file suara beberapa kali. Mengembalikan fungsi untuk berhenti. */
export function playUrl(url: string, opts: PlayOpts = {}) {
  stopPlayback();
  const times = opts.times ?? 1;
  const audio = new Audio(url);
  audio.playbackRate = opts.rate ?? 1;
  let n = 0;
  let done = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const finish = (ok: boolean) => {
    if (done) return;
    done = true;
    if (timer) clearTimeout(timer);
    audio.pause();
    if (stopper === cancel) stopper = null;
    opts.onEnd?.(ok);
  };
  const cancel = () => finish(false);
  stopper = cancel;
  audio.onended = () => {
    if (done) return;
    n++;
    opts.onEach?.(n);
    if (n >= times) finish(true);
    else timer = setTimeout(() => audio.play().catch(() => finish(false)), 600);
  };
  audio.onerror = () => finish(false);
  audio.play().catch(() => finish(false));
  return cancel;
}

/** Putar bacaan contoh: rekaman orang tua kalau ada, lalu audio qari bawaan, terakhir suara mesin (kurang tepat untuk bacaan Arab). */
export function playModel(say: string, opts: PlayOpts = {}) {
  const clip = getClip(say);
  if (clip) return playUrl(clip.url, opts);
  const qari = bundledAudio(say);
  if (qari) return playUrl(qari, opts);
  stopPlayback();
  const times = opts.times ?? 1;
  let n = 0;
  let cancelled = false;
  stopper = () => {
    cancelled = true;
    opts.onEnd?.(false);
  };
  const again = () => {
    if (cancelled) return;
    speak(say, {
      rate: opts.rate === undefined ? undefined : 0.9 * opts.rate,
      onEnd: () => {
        if (cancelled) return;
        n++;
        opts.onEach?.(n);
        if (n >= times) {
          stopper = null;
          opts.onEnd?.(true);
        } else setTimeout(again, 600);
      },
    });
  };
  again();
  return () => stopPlayback();
}
