# Bintang Pintar

Aplikasi belajar untuk anak yang akan masuk SD: membaca, menulis, berhitung, dan bahasa Inggris dasar.
Semua instruksi bersuara, tanpa iklan, dan bisa dipasang di layar utama (PWA).

Tumpukan teknologi: TanStack Start (React) + Tailwind CSS, build dengan Vite.

## Menjalankan di komputer

```sh
npm install
npm run dev
npm run build
npm test
```

## Deploy ke Vercel

1. Upload proyek ke GitHub (commit juga `package-lock.json` yang dibuat oleh `npm install`).
2. Di Vercel: Add New, Project, pilih repo ini.
3. Build command `npm run build`. Tidak ada environment variable yang diperlukan.

## Latihan Seru

Halaman `/latihan`, terinspirasi lembar kerja: hubungkan hitungan, hubungkan suku kata dengan kata, coding gambar
dan warna (jumlahkan nilai), warnai apel sesuai kode huruf b d p q, lingkari huruf yang sama, isi abjad yang
hilang (besar/kecil), tabel suku kata, dan dengar-lalu-pilih suku kata. Pengurangan di soal berhitung selalu
berhasil minimal 1 (tidak pernah 0). Setiap tema punya 10 level yang makin sulit; level berikutnya terbuka
setelah level sebelumnya selesai (kemajuan tersimpan di perangkat). Tema "Isi titik suku kata" melengkapi
vokal, konsonan, atau satu pohon suku kata (ba bi bu be bo). Logika soal ada di `src/lib/latihan.ts`.
Setiap halaman punya tombol ⬅️ (kembali satu langkah) di samping 🏠.

## Hafalan & Shalat

Halaman `/hafalan` berisi silabus murojaah TK (24 surah, 22 do'a harian, 19 hadist) dan bacaan shalat. Untuk
setiap hafalan: dengarkan contoh 1×, 3×, atau pelan (0,75×), rekam suara sendiri lalu bandingkan dengan contoh,
dan orang tua (PIN atau soal perkalian) bisa merekam suara contoh, memilih file suara (misalnya voice note
guru dari WhatsApp), dan menandai sudah hafal. Rekaman disimpan di perangkat (IndexedDB), tidak dikirim ke
mana pun. Tanpa rekaman contoh dipakai suara mesin, yang kurang tepat untuk bacaan Arab. Menu Shalat punya
praktek Subuh 2 rakaat langkah demi langkah (22 langkah dengan gambar gerakan), urutkan gerakan, dan tebak
bacaan. Teks ada di `src/data/hafalan.ts` (edit di sana untuk mengubah ejaan atau menambah teks surah).

## Menggambar & mewarnai

Halaman `/gambar`: lapisan (maks. 6), kuas, kuas gradasi, penghapus, ember cat, gradasi lurus/melingkar,
roda warna dan palet lingkaran, urungkan/ulang, 6 gambar garis siap warnai, simpan sebagai PNG. Gambar
tersimpan otomatis di perangkat (IndexedDB) dan jalan tanpa internet. Mesinnya ada di
`src/lib/paint-engine.ts` (tanpa React), tampilannya di `src/components/paint/`.
Gambar garis baru ditambah di `src/lib/paint-templates.ts`.

## Mode offline

`public/sw.js` (service worker) menyimpan semua halaman dan file aplikasi di perangkat. Aktif hanya di versi
hasil build (bukan `npm run dev`). Cara pakai: buka aplikasi sekali dengan internet; semua pelajaran diunduh
otomatis di latar belakang (status dan tombol "Simpan untuk offline" ada di Portal Orang Tua). Setelah itu bisa
dibuka tanpa internet, juga dari ikon layar utama. Setelah mengubah `sw.js`, naikkan `VERSION` di dalamnya.
Tanpa internet: baca keras dinilai orang tua (pengenalan suara Chrome butuh internet), dan suara memakai suara
bahasa Indonesia yang terpasang di perangkat atau rekaman ayah/ibu.

## Data

Tidak ada database. Nama anak, keluarga, cerita buatan sendiri, PIN, bintang, dan stiker
disimpan di `localStorage` browser pada HP/tablet yang dipakai, jadi tidak ikut pindah ke
perangkat atau alamat (domain) lain.
