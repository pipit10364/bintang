// Audio bacaan surah (qari sungguhan) yang ikut dibawa aplikasi.
// Taruh semua file mp3 di folder public/audio/surah/ dengan nama persis seperti di bawah ini.
// Kalau nanti audio dipindah ke tempat lain (misalnya diputar langsung dari server penyedia),
// cukup ganti BASE.
import { ALL_ITEMS } from "@/data/hafalan";

const BASE = "/audio/surah/";

/** id item di data/hafalan.ts -> nama file mp3. */
const FILE: Record<string, string> = {
  s01: "Al-fatihah.mp3",
  s02: "An-Nas.mp3",
  s03: "Al-Falaq.mp3",
  s04: "Al-Ikhlas.mp3",
  s05: "Al-Lahab.mp3",
  s06: "An-Nashr.mp3",
  s07: "Al-Kafirun.mp3",
  s08: "Al-Kautsar.mp3",
  s09: "Al-Ma'un.mp3",
  s10: "Al-Quraisy.mp3",
  s12: "Al-Fiil.mp3",
  s13: "Al-Humazah.mp3",
  s14: "Al-Ashr.mp3",
  s15: "At-Takatsur.mp3",
  s16: "Al-Qariah.mp3",
  s17: "Al-Adiyat.mp3",
  s18: "Al-Zalzalah.mp3",
  s19: "Al-Bayyinah.mp3",
  s20: "Al-Qadar.mp3",
  s21: "Al-Alaq.mp3",
  s22: "At-Tin.mp3",
  s23: "Al-Insyirah.mp3",
  s24: "Ad-Dhuha.mp3",
  s25: "Ayatul-Kursi-Abdul-Basit-Abdus-Samad.mp3",
};

const urlOf = (file: string) => BASE + encodeURIComponent(file);

// Kuncinya teks "say" (sama seperti kunci rekaman), jadi Al-Fatihah di bacaan shalat
// otomatis memakai file yang sama dengan Al-Fatihah di daftar surah.
const byText = new Map<string, string>();
for (const x of ALL_ITEMS) {
  const file = FILE[x.id === "sh-fatihah" ? "s01" : x.id];
  if (file) byText.set(x.say, urlOf(file));
}

/** Alamat audio qari untuk teks ini, atau undefined kalau tidak ada. */
export const bundledAudio = (say: string): string | undefined => byText.get(say);

/** Semua alamat audio, dipakai untuk mengunduh sekaligus supaya bisa diputar tanpa internet. */
export const surahAudioUrls = (): string[] => Object.values(FILE).map(urlOf);
