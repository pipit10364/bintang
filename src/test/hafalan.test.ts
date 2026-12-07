import { describe, expect, it } from "vitest";
import { ALL_ITEMS, DOA, HADIST, POSE_ORDER, SHALAT, SUBUH_STEPS, SURAH, itemById } from "@/data/hafalan";

describe("silabus hafalan", () => {
  it("jumlah sesuai lembar silabus", () => {
    expect(SURAH).toHaveLength(24);
    expect(DOA).toHaveLength(22);
    expect(HADIST).toHaveLength(19);
  });
  it("id unik dan teks tidak kosong", () => {
    expect(new Set(ALL_ITEMS.map((x) => x.id)).size).toBe(ALL_ITEMS.length);
    for (const x of ALL_ITEMS) {
      expect(x.title.trim()).not.toBe("");
      expect(x.say.trim()).not.toBe("");
    }
    for (const x of [...DOA, ...HADIST, ...SHALAT]) expect(x.latin?.trim()).toBeTruthy();
  });
  it("do'a dan hadist sesuai lembar (contoh)", () => {
    expect(itemById("d05")?.latin).toBe("Allahumma baarik lanaa fii maa rozaqtanaa wa qinaa 'adzaaban naar");
    expect(itemById("h09")?.latin).toBe("Man jadda wa jadda");
    expect(itemById("h19")?.arti).toContain("memuliakan tamunya");
  });
  it("praktek shalat Subuh runtut dan merujuk bacaan yang ada", () => {
    expect(SUBUH_STEPS).toHaveLength(22);
    for (const s of SUBUH_STEPS) if (s.item) expect(itemById(s.item), s.item).toBeDefined();
    expect(SUBUH_STEPS[0].title).toBe("Berdiri dan niat");
    expect(SUBUH_STEPS.at(-1)?.title).toBe("Salam ke kiri");
    expect(SUBUH_STEPS.filter((s) => s.pose === "ruku")).toHaveLength(2);
    expect(SUBUH_STEPS.filter((s) => s.pose === "sujud")).toHaveLength(4);
  });
  it("urutan gerakan lengkap", () => {
    expect(POSE_ORDER.map((p) => p.pose)).toEqual(["takbir", "sedekap", "ruku", "iktidal", "sujud", "duduk", "tahiyat", "salam"]);
  });
});
