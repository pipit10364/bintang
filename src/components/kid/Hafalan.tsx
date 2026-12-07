// Komponen Hafalan & Shalat: dengar berulang, rekam suara sendiri, praktek dan permainan gerakan shalat.
import { useEffect, useMemo, useRef, useState } from "react";
import { addStars, useProfile } from "@/lib/store";
import { deleteClip, hasClip, saveClip, startRecording, useClipVersion } from "@/lib/recordings";
import { playModel, playUrl, stopPlayback } from "@/lib/audioPlay";
import { LISTEN_GOAL, progressOf, type HafalanState } from "@/lib/hafalanProgress";
import { getClip } from "@/lib/recordings";
import { bundledAudio } from "@/data/surahAudio";
import { POSE_ORDER, SUBUH_STEPS, itemById, poseName, type HItem, type Pose } from "@/data/hafalan";
import { vibrateNo, vibrateOk } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { Instruction, praiseThen, tryAgain } from "./Speaker";
import { Celebration } from "./Celebration";

const bigBtn = "rounded-3xl shadow-[0_6px_0_var(--border)] active:translate-y-1 active:shadow-none transition";
export const childKey = (id: string) => `hafalan-anak-${id}`;
const shuffle = <T,>(a: readonly T[]): T[] => [...a].sort(() => Math.random() - 0.5);

/* ---------- Gambar gerakan shalat (sketsa sederhana) ---------- */
const BODY: Record<Pose, { head: [number, number]; d: string; extra?: string }> = {
  berdiri: { head: [100, 38], d: "M100 54 L100 112 M100 112 L93 176 M100 112 L107 176 M100 66 L96 108 M100 66 L106 108" },
  iktidal: { head: [100, 38], d: "M100 54 L100 112 M100 112 L93 176 M100 112 L107 176 M100 66 L96 108 M100 66 L106 108" },
  takbir: { head: [100, 38], d: "M100 54 L100 112 M100 112 L93 176 M100 112 L107 176 M100 66 L122 64 L124 40 M100 70 L118 72 L120 48" },
  sedekap: { head: [100, 38], d: "M100 54 L100 112 M100 112 L93 176 M100 112 L107 176 M100 66 L117 88 L98 84" },
  ruku: { head: [160, 96], d: "M70 100 L142 100 M70 100 L66 176 M70 100 L78 176 M140 102 L104 136 L70 138" },
  sujud: { head: [152, 164], d: "M20 176 L66 176 M66 176 L88 128 M88 128 L132 150 M132 150 L150 176 L170 176" },
  duduk: { head: [100, 62], d: "M100 78 L100 156 M100 156 L140 172 M140 172 L88 176 M100 92 L118 128 L130 160" },
  tahiyat: { head: [100, 62], d: "M100 78 L100 156 M100 156 L140 172 M140 172 L88 176 M100 92 L122 126 L138 150 M138 150 L146 138" },
  salam: { head: [90, 62], d: "M100 78 L100 156 M100 156 L140 172 M140 172 L88 176 M100 92 L118 128 L130 160 M70 36 L46 36 M46 36 L55 29 M46 36 L55 43" },
};

export function PoseFigure({ pose, size = 160, label }: { pose: Pose; size?: number; label?: string }) {
  const b = BODY[pose];
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={label ?? poseName(pose)} className="text-ink">
      <rect x="6" y="178" width="188" height="10" rx="5" className="text-mint" fill="currentColor" />
      <circle cx={b.head[0]} cy={b.head[1]} r="15" fill="none" stroke="currentColor" strokeWidth="7" />
      <path d={b.d} fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Gerbang orang tua (PIN atau soal perkalian) ---------- */
export function ParentGate({ onOpen }: { onOpen: () => void }) {
  const { profile } = useProfile();
  const q = useMemo(() => ({ a: 11 + Math.floor(Math.random() * 30), b: 6 + Math.floor(Math.random() * 9) }), []);
  const [v, setV] = useState("");
  const [err, setErr] = useState(false);
  const check = () => {
    const ok = profile.pin ? v === profile.pin : Number(v) === q.a * q.b;
    if (ok) onOpen();
    else setErr(true);
  };
  return (
    <div className="space-y-2 rounded-2xl bg-card p-3">
      <p className="text-sm text-muted-foreground">
        {profile.pin ? "Masukkan PIN orang tua." : `Khusus orang tua. Jawab: ${q.a} × ${q.b} = ?`}
      </p>
      <div className="flex gap-2">
        <input
          data-testid="gate-input"
          inputMode="numeric"
          type={profile.pin ? "password" : "text"}
          value={v}
          onChange={(e) => { setV(e.target.value); setErr(false); }}
          onKeyDown={(e) => e.key === "Enter" && check()}
          className="h-12 min-w-0 flex-1 rounded-xl border-2 border-border bg-background px-3 text-xl"
        />
        <button data-testid="gate-ok" onClick={check} className={cn(bigBtn, "bg-butter px-5 font-display text-lg")}>Buka</button>
      </div>
      {err && <p className="text-sm text-destructive">Belum tepat, coba lagi.</p>}
    </div>
  );
}

/* ---------- Perekam suara ---------- */
function useRecorder(onSaved: (blob: Blob, ms: number) => Promise<void> | void) {
  const [state, setState] = useState<"idle" | "rec" | "error">("idle");
  const [secs, setSecs] = useState(0);
  const rec = useRef<Awaited<ReturnType<typeof startRecording>> | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const stop = async () => {
    if (!rec.current) return;
    clearInterval(timer.current);
    const r = rec.current;
    rec.current = null;
    setState("idle");
    const { blob, ms } = await r.stop();
    if (blob.size > 0) await onSaved(blob, ms);
  };
  const start = async () => {
    stopPlayback();
    try {
      rec.current = await startRecording();
      setSecs(0);
      setState("rec");
      timer.current = setInterval(() => setSecs((s) => (s >= 89 ? (void stop(), 0) : s + 1)), 1000);
    } catch {
      setState("error");
    }
  };
  useEffect(() => () => { clearInterval(timer.current); void rec.current?.stop(); }, []);
  return { state, secs, start, stop };
}

/* ---------- Halaman satu hafalan ---------- */
export function ItemView({
  item, progress, onListen, onHafal,
}: {
  item: HItem;
  progress: HafalanState;
  onListen: () => void;
  onHafal: (v: boolean) => void;
}) {
  useClipVersion();
  const p = progressOf(progress, item.id);
  const [playing, setPlaying] = useState<null | { label: string; n: number; total: number }>(null);
  const [parentOpen, setParentOpen] = useState(false);
  const [parentShow, setParentShow] = useState(false);
  const hasModel = hasClip(item.say);
  const hasQari = !hasModel && !!bundledAudio(item.say);
  const mine = childKey(item.id);
  const hasMine = hasClip(mine);
  useEffect(() => () => stopPlayback(), []);

  const listen = (times: number, rate: number, label: string) => {
    if (playing) { stopPlayback(); setPlaying(null); return; }
    setPlaying({ label, n: 0, total: times });
    playModel(item.say, {
      times, rate,
      onEach: (n) => { setPlaying({ label, n, total: times }); onListen(); },
      onEnd: () => setPlaying(null),
    });
  };
  const playMine = () => {
    const c = getClip(mine);
    if (!c) return;
    if (playing) { stopPlayback(); setPlaying(null); return; }
    setPlaying({ label: "suaraku", n: 0, total: 1 });
    playUrl(c.url, { onEnd: () => setPlaying(null) });
  };
  const compare = () => {
    const c = getClip(mine);
    if (!c) return;
    if (playing) { stopPlayback(); setPlaying(null); return; }
    setPlaying({ label: "contoh lalu suaraku", n: 0, total: 2 });
    playModel(item.say, {
      onEnd: (ok) => {
        if (!ok) return setPlaying(null);
        setTimeout(() => playUrl(c.url, { onEnd: () => setPlaying(null) }), 500);
      },
    });
  };

  const kid = useRecorder(async (blob, ms) => { await saveClip(mine, blob, ms); vibrateOk(); });
  const model = useRecorder(async (blob, ms) => { await saveClip(item.say, blob, ms); vibrateOk(); });

  const upload = (file: File | undefined) => {
    if (!file) return;
    const a = new Audio(URL.createObjectURL(file));
    const done = (ms: number) => { void saveClip(item.say, file, ms); URL.revokeObjectURL(a.src); };
    a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? a.duration * 1000 : 0);
    a.onerror = () => done(0);
  };

  const listenOk = p.listens >= LISTEN_GOAL;
  return (
    <div className="space-y-4">
      <Instruction text={item.title} />
      {item.pose && (
        <div className="flex justify-center rounded-3xl bg-card p-2 shadow-sm">
          <PoseFigure pose={item.pose} size={140} />
        </div>
      )}
      <div className="space-y-2 rounded-3xl bg-butter/40 p-4">
        {item.latin ? (
          <>
            <p data-testid="latin" className="font-display text-xl leading-relaxed break-words md:text-2xl">{item.latin}</p>
            {item.arti && <p className="text-sm text-muted-foreground md:text-base"><b>Artinya:</b> {item.arti}</p>}
          </>
        ) : (
          <p className="text-muted-foreground">
            Teks bacaan belum dimasukkan. Dengarkan contoh dari ayah, ibu, atau guru lewat rekaman.
            {item.ayat ? ` (${item.ayat} ayat)` : ""}
          </p>
        )}
      </div>

      <section className="space-y-2">
        <h2 className="font-display text-lg">🎧 Dengarkan contoh</h2>
        <div className="grid grid-cols-3 gap-2">
          <button data-testid="listen-1" onClick={() => listen(1, 1, "1×")} className={cn(bigBtn, "bg-mint py-4 font-display text-lg")}>▶ 1×</button>
          <button data-testid="listen-3" onClick={() => listen(3, 1, "3×")} className={cn(bigBtn, "bg-sky py-4 font-display text-lg")}>🔁 3×</button>
          <button data-testid="listen-slow" onClick={() => listen(1, 0.75, "pelan")} className={cn(bigBtn, "bg-lilac py-4 font-display text-lg")}>🐢 Pelan</button>
        </div>
        {playing ? (
          <button data-testid="stop" onClick={() => { stopPlayback(); setPlaying(null); }} className={cn(bigBtn, "w-full bg-rose py-3 font-display text-lg")}>
            ⏹ Berhenti · memutar {playing.label} {playing.total > 1 ? `(${playing.n}/${playing.total})` : ""}
          </button>
        ) : (
          <p className="text-xs text-muted-foreground">
            {hasModel ? "✅ Memakai rekaman contoh." : hasQari ? "✅ Memakai bacaan qari." : "Belum ada rekaman contoh, jadi memakai suara mesin (kurang tepat untuk bacaan Arab). Minta ayah/ibu/guru merekam di bagian bawah."}
          </p>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg">🎤 Rekam suaraku</h2>
        {kid.state === "rec" ? (
          <button data-testid="kid-stop" onClick={kid.stop} className={cn(bigBtn, "w-full animate-pulse bg-rose py-5 font-display text-xl")}>
            ⏹ Selesai merekam · {kid.secs} detik
          </button>
        ) : (
          <button data-testid="kid-rec" onClick={kid.start} className={cn(bigBtn, "w-full bg-peach py-5 font-display text-xl")}>
            🎤 {hasMine ? "Rekam lagi" : "Mulai rekam"}
          </button>
        )}
        {kid.state === "error" && <p className="text-sm text-destructive">Mikrofon tidak bisa dipakai. Izinkan akses mikrofon di pengaturan peramban.</p>}
        {hasMine && kid.state !== "rec" && (
          <div className="grid grid-cols-3 gap-2">
            <button data-testid="play-mine" onClick={playMine} className={cn(bigBtn, "bg-card py-3 font-display")}>▶ Suaraku</button>
            <button data-testid="compare" onClick={compare} className={cn(bigBtn, "bg-butter py-3 font-display")}>👂 Bandingkan</button>
            <button data-testid="del-mine" onClick={() => deleteClip(mine)} className={cn(bigBtn, "bg-card py-3 font-display")}>🗑 Hapus</button>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className={cn("rounded-full px-3 py-1", listenOk ? "bg-success/30" : "bg-muted")}>🎧 Dengar {Math.min(p.listens, LISTEN_GOAL)}/{LISTEN_GOAL}</span>
        <span className={cn("rounded-full px-3 py-1", hasMine ? "bg-success/30" : "bg-muted")}>🎤 {hasMine ? "Sudah rekam" : "Belum rekam"}</span>
        <span className={cn("rounded-full px-3 py-1", p.hafal ? "bg-success/30" : "bg-muted")}>⭐ {p.hafal ? "Sudah hafal" : "Belum hafal"}</span>
      </div>

      <section className="rounded-3xl border-2 border-dashed border-border p-3">
        <button data-testid="parent-toggle" onClick={() => setParentOpen((o) => !o)} className="w-full text-left font-display text-lg">
          👨‍👩‍👧 Untuk ayah, ibu, dan guru {parentOpen ? "▲" : "▼"}
        </button>
        {parentOpen && !parentShow && <div className="mt-2"><ParentGate onOpen={() => setParentShow(true)} /></div>}
        {parentOpen && parentShow && (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-muted-foreground">
              Rekaman contoh disimpan di perangkat ini dan dipakai untuk "Dengarkan contoh". Anak bisa mendengarnya berulang kali.
            </p>
            {model.state === "rec" ? (
              <button data-testid="model-stop" onClick={model.stop} className={cn(bigBtn, "w-full animate-pulse bg-rose py-3 font-display text-lg")}>⏹ Selesai · {model.secs} detik</button>
            ) : (
              <button data-testid="model-rec" onClick={model.start} className={cn(bigBtn, "w-full bg-peach py-3 font-display text-lg")}>🎙 Rekam suara contoh</button>
            )}
            <label className={cn(bigBtn, "block w-full cursor-pointer bg-sky py-3 text-center font-display text-lg")}>
              📁 Pilih file suara (misalnya dari WhatsApp)
              <input data-testid="upload" type="file" accept="audio/*" className="hidden" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {hasModel && <button data-testid="del-model" onClick={() => deleteClip(item.say)} className={cn(bigBtn, "w-full bg-card py-3 font-display")}>🗑 Hapus rekaman contoh</button>}
            {model.state === "error" && <p className="text-sm text-destructive">Mikrofon tidak bisa dipakai.</p>}
            <button data-testid="hafal" onClick={() => onHafal(!p.hafal)} className={cn(bigBtn, "w-full py-3 font-display text-lg", p.hafal ? "bg-success text-white" : "bg-butter")}>
              {p.hafal ? "✅ Sudah hafal (ketuk untuk batal)" : "⭐ Tandai sudah hafal"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------- Praktek shalat Subuh, langkah demi langkah ---------- */
export function ShalatPractice({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [win, setWin] = useState(false);
  const s = SUBUH_STEPS[i];
  const item = s.item ? itemById(s.item) : undefined;
  useEffect(() => () => stopPlayback(), []);
  const last = i === SUBUH_STEPS.length - 1;
  const [playing, setPlaying] = useState(false);
  return (
    <div className="space-y-4">
      <div className="h-3 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-success transition-all" style={{ width: `${((i + 1) / SUBUH_STEPS.length) * 100}%` }} />
      </div>
      <p className="text-center text-sm text-muted-foreground">Langkah {i + 1} dari {SUBUH_STEPS.length} · Shalat Subuh 2 rakaat</p>
      <Instruction key={i} text={s.guide} />
      <div className="flex flex-col items-center gap-2 rounded-3xl bg-card p-3 shadow-sm">
        <PoseFigure pose={s.pose} size={170} />
        <h2 data-testid="step-title" className="font-display text-xl">{s.title}</h2>
      </div>
      {item && (
        <div className="space-y-2 rounded-3xl bg-butter/40 p-4">
          <p className="font-display text-lg leading-relaxed break-words">{item.latin}</p>
          {item.arti && <p className="text-sm text-muted-foreground">{item.arti}</p>}
          <button
            data-testid="step-listen"
            onClick={() => {
              if (playing) { stopPlayback(); setPlaying(false); return; }
              setPlaying(true);
              playModel(item.say, { onEnd: () => setPlaying(false) });
            }}
            className={cn(bigBtn, "w-full bg-mint py-3 font-display text-lg")}
          >
            {playing ? "⏹ Berhenti" : "🔊 Dengarkan bacaannya"}
          </button>
        </div>
      )}
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        <button data-testid="prev" disabled={i === 0} onClick={() => { stopPlayback(); setPlaying(false); setI(i - 1); }} className={cn(bigBtn, "bg-card py-4 font-display text-lg disabled:opacity-40")}>⬅ Kembali</button>
        <button
          data-testid="next"
          onClick={() => {
            stopPlayback();
            setPlaying(false);
            vibrateOk();
            if (last) { addStars(3); setWin(true); } else setI(i + 1);
          }}
          className={cn(bigBtn, "bg-success py-4 font-display text-xl text-white")}
        >
          {last ? "Selesai ✓" : "Sudah, lanjut ▶"}
        </button>
      </div>
      {win && <Celebration stars={3} sticker="🕌" message="Alhamdulillah! Kamu sudah selesai berlatih shalat Subuh!" onClose={onDone} />}
    </div>
  );
}

/* ---------- Permainan: urutkan gerakan shalat ---------- */
export function UrutGerakan({ onDone }: { onDone: (perfect: boolean) => void }) {
  const cards = useMemo(() => shuffle(POSE_ORDER), []);
  const [k, setK] = useState(0);
  const [bad, setBad] = useState<Pose | null>(null);
  const [perfect, setPerfect] = useState(true);
  const [cool, setCool] = useState(false);
  return (
    <div className="space-y-4">
      <Instruction text="Ketuk gerakan shalat dari yang paling awal sampai salam." />
      <p className="text-center text-sm text-muted-foreground">{k} dari {POSE_ORDER.length}</p>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => {
          const idx = POSE_ORDER.findIndex((x) => x.pose === c.pose);
          const done = idx < k;
          return (
            <button
              key={c.pose}
              data-testid={`card-${c.pose}`}
              disabled={done || cool}
              onClick={() => {
                if (idx === k) {
                  vibrateOk();
                  if (k + 1 === POSE_ORDER.length) praiseThen(() => onDone(perfect));
                  setK(k + 1);
                } else {
                  vibrateNo();
                  tryAgain();
                  setPerfect(false);
                  setBad(c.pose);
                  setCool(true);
                  setTimeout(() => { setBad(null); setCool(false); }, 1200);
                }
              }}
              className={cn(bigBtn, "relative flex flex-col items-center gap-1 p-2", done ? "bg-success/30" : bad === c.pose ? "animate-wiggle bg-rose" : "bg-card")}
            >
              <PoseFigure pose={c.pose} size={96} />
              <span className="font-display text-base leading-tight">{c.name}</span>
              {done && <span className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-success font-display text-white">{idx + 1}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Permainan: tebak bacaan sesuai gerakan ---------- */
const QUIZ_IDS = ["sh-takbir", "sh-ruku", "sh-iktidal", "sh-sujud", "sh-duduk", "sh-tahiyat", "sh-salam"];
export function makeTebak() {
  const items = QUIZ_IDS.map((id) => itemById(id)!);
  return shuffle(items).map((target) => ({
    target,
    options: shuffle([target, ...shuffle(items.filter((x) => x.id !== target.id)).slice(0, 2)]),
  }));
}

export function TebakBacaan({ onDone }: { onDone: (perfect: boolean) => void }) {
  const qs = useMemo(makeTebak, []);
  const [i, setI] = useState(0);
  const [reshuffle, setReshuffle] = useState(0);
  const q = qs[i];
  // Pilihan tetap selama belum dijawab; diacak lagi hanya setelah salah.
  const opts = useMemo(() => shuffle(q.options), [q, reshuffle]); // eslint-disable-line react-hooks/exhaustive-deps
  const [bad, setBad] = useState<string | null>(null);
  const [perfect, setPerfect] = useState(true);
  const [cool, setCool] = useState(false);
  return (
    <div className="space-y-4">
      <Instruction key={i} text="Gerakan ini, bacaannya yang mana?" />
      <div className="flex justify-center rounded-3xl bg-card p-2 shadow-sm"><PoseFigure pose={q.target.pose!} size={150} /></div>
      <div className="grid gap-3">
        {opts.map((o) => (
          <button
            key={o.id}
            data-testid={`opt-${o.id}`}
            disabled={cool}
            onClick={() => {
              if (o.id === q.target.id) {
                vibrateOk();
                praiseThen(() => (i + 1 < qs.length ? setI(i + 1) : onDone(perfect)));
              } else {
                vibrateNo();
                tryAgain();
                setPerfect(false);
                setBad(o.id);
                setCool(true);
                setTimeout(() => { setBad(null); setCool(false); setReshuffle((n) => n + 1); }, 1200);
              }
            }}
            className={cn(bigBtn, "p-3 text-left", bad === o.id ? "animate-wiggle bg-rose" : "bg-sky")}
          >
            <span className="block font-display text-lg">{o.title}</span>
            <span className="block text-sm text-muted-foreground">{(o.latin ?? "").split(/[.]/)[0]}</span>
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-muted-foreground">Soal {i + 1} dari {qs.length}</p>
    </div>
  );
}
