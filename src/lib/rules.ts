import type { TestCode } from '../content/schema';

/**
 * Aturan seleksi dari Pengumuman CPNS Kementerian Hukum 2026 (SEK.2-KP.02.01-326)
 * dan KepmenPANRB 674/2026. Ubah di sini bila aturan berubah.
 */
export const SKD_COMPOSITION: Record<'TWK' | 'TIU' | 'TKP', number> = { TWK: 30, TIU: 35, TKP: 45 };
export const SKD_MINUTES = 100;
export const SKB_QUESTIONS = 100;
export const SKB_MINUTES = 90;

/** Nilai ambang batas formasi umum. */
export const PASSING_GRADE: Record<'TWK' | 'TIU' | 'TKP', number> = { TWK: 65, TIU: 80, TKP: 166 };

export const SKD_MAX = 550;
export const SKB_MAX = 500;
export const WEIGHT_SKD = 0.4;
export const WEIGHT_SKB = 0.6;

/** Waktu rata-rata per soal (menit) untuk latihan, mengikuti tempo SKD (100 menit / 110 soal). */
export const MINUTES_PER_QUESTION = SKD_MINUTES / 110;

export const TEST_NAMES: Record<TestCode, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensia Umum',
  TKP: 'Tes Karakteristik Pribadi',
  SKB: 'Seleksi Kompetensi Bidang',
};

/** Jadwal resmi (pengumuman hal. 8–9). */
export const SCHEDULE = {
  skdStart: '2027-02-02',
  skdEnd: '2027-02-21',
  skbStart: '2027-03-30',
  skbEnd: '2027-04-06',
};
