import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { KidPage } from "@/components/kid/TopBar";
import { Celebration } from "@/components/kid/Celebration";
import { Instruction } from "@/components/kid/Speaker";
import { ItemView, ShalatPractice, TebakBacaan, UrutGerakan, childKey } from "@/components/kid/Hafalan";
import { CATS, itemById, itemsOf, type HCat, type HItem } from "@/data/hafalan";
import { LISTEN_GOAL, progressOf, useHafalan } from "@/lib/hafalanProgress";
import { hasClip, useClipVersion } from "@/lib/recordings";
import { stopPlayback } from "@/lib/audioPlay";
import { addStars } from "@/lib/store";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hafalan")({
  head: () => ({
    meta: [
      { title: "Hafalan & Shalat — Belajar Ceria" },
      { name: "description", content: "Murojaah surah, do'a, hadist, bacaan dan praktek shalat dengan suara contoh yang bisa didengar berulang dan rekam suara sendiri." },
      { property: "og:title", content: "Hafalan & Shalat — Belajar Ceria" },
      { property: "og:description", content: "Murojaah sesuai silabus TK: dengar berulang, rekam suara, praktek shalat." },
    ],
  }),
  component: Hafalan,
});

type Mode = "praktek" | "urut" | "tebak";
const MODES: { id: Mode; icon: string; label: string; bg: string }[] = [
  { id: "praktek", icon: "🕌", label: "Praktek shalat Subuh", bg: "bg-mint" },
  { id: "urut", icon: "🔢", label: "Urutkan gerakan shalat", bg: "bg-butter" },
  { id: "tebak", icon: "🎯", label: "Tebak bacaan shalat", bg: "bg-sky" },
];

function Hafalan() {
  const [cat, setCat] = useState<HCat | null>(null);
  const [itemId, setItemId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [win, setWin] = useState<string | null>(null);
  const { state, addListen, setHafal } = useHafalan();
  useClipVersion();

  const back = () => {
    stopPlayback();
    if (itemId) setItemId(null);
    else if (mode) setMode(null);
    else if (cat) setCat(null);
  };
  const finishGame = (perfect: boolean) => {
    addStars(perfect ? 3 : 2);
    setWin(perfect ? "Hebat! Semuanya benar!" : "Bagus! Ayo coba lagi supaya lebih hebat!");
  };

  if (!cat)
    return (
      <KidPage title="Hafalan & Shalat">
        <Instruction text="Pilih yang mau dihafalkan." />
        <div className="mt-5 grid grid-cols-2 gap-3">
          {CATS.map((c) => {
            const list = itemsOf(c.id);
            const done = list.filter((x) => progressOf(state, x.id).hafal).length;
            return (
              <button key={c.id} data-testid={`cat-${c.id}`} onClick={() => { setCat(c.id); speak(c.label); }}
                className={`${c.bg} rounded-3xl p-4 text-center shadow-[0_6px_0_var(--border)] active:translate-y-1 active:shadow-none`}>
                <div className="text-5xl">{c.icon}</div>
                <div className="mt-1 font-display text-xl leading-tight">{c.label}</div>
                <div className="mt-1 text-xs text-muted-foreground">{c.hint}</div>
                <div className="mt-1 text-xs">⭐ {done}/{list.length} hafal</div>
              </button>
            );
          })}
        </div>
      </KidPage>
    );

  const meta = CATS.find((c) => c.id === cat)!;
  const item = itemId ? itemById(itemId) : null;

  if (item)
    return (
      <KidPage title={meta.label} onBack={back}>
        <ItemView
          key={item.id}
          item={item}
          progress={state}
          onListen={() => addListen(item.id)}
          onHafal={(v) => {
            const was = progressOf(state, item.id).hafal;
            setHafal(item.id, v);
            if (v && !was) { addStars(3); speak("Alhamdulillah, hebat!"); }
          }}
        />
      </KidPage>
    );

  if (mode)
    return (
      <KidPage title={MODES.find((m) => m.id === mode)!.label} onBack={back}>
        {mode === "praktek" && <ShalatPractice onDone={() => setMode(null)} />}
        {mode === "urut" && <UrutGerakan onDone={finishGame} />}
        {mode === "tebak" && <TebakBacaan onDone={finishGame} />}
        {win && <Celebration stars={3} sticker="🏆" message={win} onClose={() => { setWin(null); setMode(null); }} />}
      </KidPage>
    );

  const list = itemsOf(cat);
  return (
    <KidPage title={meta.label} onBack={back}>
      <Instruction text={cat === "shalat" ? "Pilih bacaan shalat, atau berlatih gerakannya." : `Pilih ${meta.label.toLowerCase()} yang mau dihafalkan.`} />
      {cat === "shalat" && (
        <div className="mt-4 grid gap-3">
          {MODES.map((m) => (
            <button key={m.id} data-testid={`mode-${m.id}`} onClick={() => { setMode(m.id); speak(m.label); }}
              className={cn(m.bg, "flex items-center gap-3 rounded-3xl p-4 text-left shadow-[0_6px_0_var(--border)] active:translate-y-1 active:shadow-none")}>
              <span className="text-4xl">{m.icon}</span>
              <span className="font-display text-xl">{m.label}</span>
            </button>
          ))}
          <h2 className="mt-2 font-display text-lg">Bacaan shalat</h2>
        </div>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {list.map((x) => (
          <Row key={x.id} x={x} state={state} onOpen={() => { setItemId(x.id); speak(x.title); }} bg={meta.bg} />
        ))}
      </div>
    </KidPage>
  );
}

function Row({ x, state, onOpen, bg }: { x: HItem; state: ReturnType<typeof useHafalan>["state"]; onOpen: () => void; bg: string }) {
  const p = progressOf(state, x.id);
  return (
    <button data-testid={`item-${x.id}`} onClick={onOpen}
      className={cn(bg, "rounded-3xl p-4 text-left shadow-[0_5px_0_var(--border)] active:translate-y-1 active:shadow-none")}>
      <div className="flex items-start gap-3">
        {x.no !== undefined && <span className="flex h-9 min-w-9 items-center justify-center rounded-full bg-card px-2 font-display">{x.no}</span>}
        <div className="min-w-0 flex-1">
          <div className="font-display text-lg leading-tight">{x.title}</div>
          <div className="mt-1 flex flex-wrap gap-1 text-xs">
            <span>🎧 {Math.min(p.listens, LISTEN_GOAL)}/{LISTEN_GOAL}</span>
            {hasClip(childKey(x.id)) && <span>🎤</span>}
            {hasClip(x.say) && <span>🔈</span>}
            {p.hafal && <span>⭐ hafal</span>}
          </div>
        </div>
      </div>
    </button>
  );
}
