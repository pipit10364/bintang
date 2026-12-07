// Kemajuan hafalan disimpan di perangkat (localStorage), terpisah dari profil.
import { useCallback, useEffect, useState } from "react";

const KEY = "belajar-ceria-hafalan-v1";
export type HProgress = { listens: number; hafal: boolean };
export type HafalanState = Record<string, HProgress>;

export function loadHafalan(): HafalanState {
  try {
    const raw = localStorage.getItem(KEY);
    const p = raw ? JSON.parse(raw) : {};
    return p && typeof p === "object" ? p : {};
  } catch {
    return {};
  }
}

function save(next: HafalanState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* penyimpanan penuh atau diblokir: abaikan */
  }
}

export const progressOf = (s: HafalanState, id: string): HProgress => s[id] ?? { listens: 0, hafal: false };
/** Dianggap "sudah dihafalkan" kalau orang tua menandai; "sudah didengar" kalau didengar minimal 3 kali. */
export const LISTEN_GOAL = 3;

export function useHafalan() {
  const [state, setState] = useState<HafalanState>({});
  useEffect(() => setState(loadHafalan()), []);
  const update = useCallback((id: string, fn: (p: HProgress) => HProgress) => {
    const cur = loadHafalan();
    const next = { ...cur, [id]: fn(progressOf(cur, id)) };
    save(next);
    setState(next);
    return next[id];
  }, []);
  const addListen = useCallback((id: string) => update(id, (p) => ({ ...p, listens: p.listens + 1 })), [update]);
  const setHafal = useCallback((id: string, v: boolean) => update(id, (p) => ({ ...p, hafal: v })), [update]);
  return { state, addListen, setHafal };
}
