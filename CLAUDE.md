# CLAUDE.md

Panduan proyek CPNSKU untuk Claude Code. Baca file ini sebelum mengerjakan apa pun.

## Ringkasan proyek

Aplikasi web **simulasi CAT CPNS** (SKD + SKB), untuk dipakai sendiri oleh pemilik repo yang mendaftar
**CPNS Kementerian Hukum 2026**, formasi **Penata Kelola Informatika SPBE Ahli Pertama, Formasi Umum**
(lulusan S1 Sistem Informasi). PWA, bisa dipasang di HP, jalan offline. Bahasa UI: Indonesia.

Tujuan: latihan soal dengan timer seperti CAT BKN, lalu evaluasi: skor, cek ambang batas,
pembahasan + **trik/pola** tiap soal, analisis kelemahan per subtopik, riwayat, buku kesalahan.

## Aturan wajib

1. **Semua gratis.** Tanpa backend, tanpa API berbayar, tanpa AI berbayar. Pembahasan & trik ditulis di JSON.
2. **Data lokal saja** (IndexedDB via `idb-keyval` + zustand `persist`, key `cpnsku-v1`).
3. **Konten = data.** Soal di `src/content/bank/*.json`, paket di `src/content/paket/*.json`. Jangan hardcode soal di komponen.
4. **Soal original**, meniru format/kesulitan SKD terbaru (HOTS). Soal asli BKN rahasia: jangan mengklaim soal asli.
5. Fakta regulasi harus akurat; jika ragu, jangan dijadikan soal atau tandai untuk dicek.
6. Mobile-first (±390px), touch target ≥44px. Teks UI di `src/app/strings.ts`.
7. `id` soal stabil (riwayat & buku kesalahan memakai id). Jangan mengganti id yang sudah ada.

## Aturan seleksi (sumber: pengumuman Kemenkum SEK.2-KP.02.01-326, 27 Nov 2026)

Disimpan di `src/lib/rules.ts`.
- Tahapan: Seleksi Administrasi → SKD → SKB → Kelulusan Akhir. Tidak ada wawancara/psikotes.
- SKD: CAT, 100 menit, 110 soal = TWK 30 (maks 150), TIU 35 (maks 175), TKP 45 (maks 225). TWK/TIU benar 5, salah/kosong 0. TKP tiap opsi 1–5.
- Ambang batas formasi umum: **TWK ≥ 65, TIU ≥ 80, TKP ≥ 166** (semua harus terpenuhi) + masuk peringkat 3× kebutuhan.
- SKB: CAT, 90 menit, 100 soal, benar 5 / salah 0, maks 500. Tidak menggugurkan (tidak hadir = 0).
- Nilai akhir: **SKD 40% + SKB 60%**. Perkiraan di app: SKD/550×40 + SKB/500×60 (ilustrasi, bukan rumus resmi).
- Jadwal: pendaftaran s.d. 21 Des 2026; hasil administrasi 5–8 Jan 2027; **SKD 2–21 Feb 2027**; pilih titik lokasi SKB 18–20 Mar; **SKB 30 Mar–6 Apr 2027**; kelulusan akhir 15–20 Apr 2027.
- Kuota SPBE formasi umum: 70 (Kanwil 32, Unit Pusat 38). Kisi-kisi SKB resmi belum dirilis; materi SKB di app adalah perkiraan.

## Tech stack

React 18 + Vite 5 + TypeScript, Tailwind 3, Zustand (persist ke IndexedDB), React Router (HashRouter),
zod (skema konten), lucide-react (ikon), vite-plugin-pwa, Vitest. Hosting: GitHub Pages (`.github/workflows/deploy.yml`, `base: './'`), live di https://bgsdewo.github.io/CPNSKU/ — otomatis deploy setiap push ke `main`.
Warna: biru utama `#1C64B8`, hijau `#2F9E44` (dijawab/benar), kuning `#F59F00` (ragu-ragu), merah `#E03131`. Font Nunito.

## Perintah

```bash
npm install
npm run dev
npm run build
npm run lint
npm run test               # Vitest (src/lib/scoring.test.ts)
npm run validate:content   # cek skema, id unik, subtopik, komposisi paket SKD 30/35/45
```

## Struktur

```
src/
  app/        App.tsx (routes), store.ts (sesi ujian aktif + riwayat), strings.ts
  components/ ui.tsx (Button, TopBar, Card, Figure, Bar, Modal), StartDialog.tsx
  features/
    home/      HomePage (hitung mundur SKD/SKB, paket, menu)
    exam/      ExamPage (timer, grid nomor, ragu-ragu, auto-selesai saat waktu habis)
    result/    ResultPage (skor, ambang batas, perkiraan nilai akhir, waktu, analisis subtopik, grid pembahasan), ReviewPage (per soal: jawaban, pembahasan, trik)
    practice/  PracticePage (latihan per tes & subtopik, 5/10/20/30 soal)
    mistakes/  MistakesPage (soal yang jawaban terakhirnya salah/kosong; TKP < 4)
    history/   HistoryPage (riwayat + grafik total SKD)
  content/
    schema.ts       zod: Question, Bank, Paket
    subtopics.json  label subtopik per tes
    bank/           twk.json, tiu.json, tkp.json, skb.json
    paket/          skd-01.json, skd-02.json (110 soal), skb-01.json (30 soal, 27 menit)
    index.ts        memuat semua bank & paket (import.meta.glob)
  lib/  rules.ts, scoring.ts, mistakes.ts, format.ts, storage.ts
scripts/validate-content.ts
```

## Format soal

```json
{
  "id": "tiu-013", "test": "TWK|TIU|TKP|SKB", "subtopic": "deret",
  "prompt": "2, 5, 11, 23, 47, …",
  "figure": "<svg …>",            // opsional (TIU figural)
  "options": ["…","…","…","…","…"],  // selalu 5 (A–E)
  "optionFigures": true,           // opsional: semua opsi berupa <svg>
  "answer": 2,                     // TWK/TIU/SKB: index jawaban benar
  "scores": [2,5,1,4,3],           // khusus TKP: permutasi 1..5
  "explanation": "…", "trick": "…"
}
```
- Pembahasan tidak boleh menyebut huruf opsi ("jawaban C"), karena urutan opsi diacak saat generate.
- Paket SKD wajib berurutan 30 TWK → 35 TIU → 45 TKP dan 100 menit. Paket SKB 100 soal wajib 90 menit.
- Subtopik: lihat `subtopics.json` (TWK: nasionalisme, integritas, bela-negara, pilar-negara, bahasa-indonesia; TIU: analogi, silogisme, analitis, deret, aritmetika, perbandingan, figural; TKP: pelayanan-publik, jejaring-kerja, sosial-budaya, tik, profesionalisme, anti-radikalisme; SKB: konsep-spbe, tata-kelola, manajemen-spbe, layanan-aplikasi, data, keamanan, evaluasi, tata-kelola-ti, kemenkum).
- Saat menambah soal: sebar letak jawaban benar merata di A–E.

## Progres (per 6 Des 2026, sesi 2)

- [x] Repo dibuat & tersambung, commit pertama README di `main`.
- [x] Scaffold Vite/React/TS/Tailwind/PWA + workflow GitHub Pages.
- [x] Mesin CAT, penilaian, cek ambang batas, evaluasi, pembahasan + trik, latihan per topik, buku kesalahan, riwayat + grafik.
- [x] Cek tampilan di HP (screenshot 390px): footer ujian muat, meta kartu paket rapi, ikon hapus di riwayat, Esc menutup modal.
- [x] Try Out SKD 02 (twk-031–060, tiu-036–070 termasuk 4 figural, tkp-046–090) → `paket/skd-02.json`.
- [x] Bank soal: TWK 60, TIU 70 (10 figural SVG), TKP 90, SKB 30 → Try Out SKD 01 & 02 + SKB Mini 01 (250 soal).
- [x] GitHub Pages aktif (Source: GitHub Actions), deploy sukses → https://bgsdewo.github.io/CPNSKU/
- [ ] **Jeda dulu (permintaan pengguna): konten cukup sampai Try Out 02.** Lanjut hanya bila pengguna bilang "lanjut".
- [ ] Tambah paket SKD 03 (id lanjut: twk-061, tiu-071, tkp-091). Catatan: di TKP usahakan opsi terbaik tidak selalu yang terpanjang (banyak soal tkp-001–090 masih begitu; boleh dirapikan tanpa mengganti id).
- [ ] Perbanyak SKB SPBE sampai paket penuh 100 soal / 90 menit (Perpres 95/2018, Perpres 132/2022 Arsitektur SPBE Nasional, PermenPANRB 59/2020 evaluasi, PermenPANRB 5/2020 manajemen risiko, Perpres 39/2019 SDI, Perpres 82/2023, UU 27/2022 PDP, COBIT/ITIL/TOGAF, keamanan, basis data, Kemenkum).
- [ ] Ide berikutnya: mode tanpa timer, acak urutan soal/opsi per percobaan, ekspor/impor riwayat (JSON).

## Konteks pengguna (untuk sesi berikutnya)

- CPNS pertama, ingin lolos sekali coba. Sedang magang MagangHub Kemnaker di instansi pemerintah (pulang sore), membuat aplikasi pemesanan ATK. Lebih suka banyak latihan soal daripada membaca.
- Strategi yang disepakati: **fokus SKD dulu** (Des–Feb), SKB dicicil ringan; setelah SKD full SKB. Target SKD 400+ (TWK 90+, TIU 110+, TKP 190+), SKB 350+.
- Berkas administrasi sudah dipahami: Berkas 1 = transkrip + sertifikat BAN-PT kampus + LAM INFOKOM prodi (1 PDF ≤2000 KB); Berkas 2 = surat lamaran & pernyataan dari tombol "Unduh Surat", meterai Rp10.000 (≤1000 KB).

## Konvensi kerja

- Branch kerja Claude: `claude/...`; pengguna sudah setuju agar hasil di-merge (fast-forward) ke `main` supaya langsung online.
- Sesi Claude cloud tidak bisa membuka API Pages maupun situs github.io (diblokir proxy); cek status deploy lewat `gh api repos/bgsdewo/cpnsku/actions/runs`.
- Soal baru ditulis lewat skrip Python sementara (acak opsi, sebar jawaban merata A–E, cek pembahasan tidak menyebut huruf opsi); yang di-commit hanya JSON-nya.

- Commit kecil, pesan commit bahasa Inggris. Jalankan `npm run validate:content`, `lint`, `test`, `build` sebelum commit.
- Komponen function component + hooks, file `PascalCase.tsx`.
