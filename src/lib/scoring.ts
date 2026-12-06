import type { Question, TestCode } from '../content/schema';
import { PASSING_GRADE, SKB_MAX, SKD_MAX, WEIGHT_SKB, WEIGHT_SKD } from './rules';

export type Choice = number | null;

/** Nilai satu soal: TWK/TIU/SKB benar 5, salah/kosong 0; TKP 1–5 sesuai opsi, kosong 0. */
export function questionScore(q: Question, choice: Choice): number {
  if (choice === null || choice === undefined) return 0;
  if (q.test === 'TKP') return q.scores?.[choice] ?? 0;
  return choice === q.answer ? 5 : 0;
}

/** Opsi terbaik: jawaban benar, atau opsi TKP bernilai 5. */
export function bestOption(q: Question): number {
  return q.test === 'TKP' ? (q.scores ?? []).indexOf(5) : (q.answer ?? 0);
}

export type Outcome = 'benar' | 'salah' | 'kosong';

/** TKP dianggap "salah" (perlu dipelajari) bila nilainya di bawah 4. */
export function outcome(q: Question, choice: Choice): Outcome {
  if (choice === null || choice === undefined) return 'kosong';
  const s = questionScore(q, choice);
  return q.test === 'TKP' ? (s >= 4 ? 'benar' : 'salah') : s === 5 ? 'benar' : 'salah';
}

export interface Tally {
  score: number;
  max: number;
  count: number;
  answered: number;
  correct: number;
}

const emptyTally = (): Tally => ({ score: 0, max: 0, count: 0, answered: 0, correct: 0 });

export interface Summary {
  byTest: Partial<Record<TestCode, Tally>>;
  bySubtopic: Record<string, Tally & { test: TestCode; subtopic: string }>;
  total: Tally;
}

export function summarize(questions: Question[], answers: Choice[]): Summary {
  const byTest: Summary['byTest'] = {};
  const bySubtopic: Summary['bySubtopic'] = {};
  const total = emptyTally();
  questions.forEach((q, i) => {
    const choice = answers[i] ?? null;
    const s = questionScore(q, choice);
    const res = outcome(q, choice);
    const key = `${q.test}:${q.subtopic}`;
    const t = (byTest[q.test] ??= emptyTally());
    const st = (bySubtopic[key] ??= { ...emptyTally(), test: q.test, subtopic: q.subtopic });
    for (const tally of [t, st, total]) {
      tally.score += s;
      tally.max += 5;
      tally.count += 1;
      if (choice !== null && choice !== undefined) tally.answered += 1;
      if (res === 'benar') tally.correct += 1;
    }
  });
  return { byTest, bySubtopic, total };
}

export interface SkdVerdict {
  passed: boolean;
  perTest: Record<'TWK' | 'TIU' | 'TKP', { score: number; min: number; passed: boolean }>;
}

export function skdVerdict(summary: Summary): SkdVerdict {
  const perTest = {} as SkdVerdict['perTest'];
  for (const t of ['TWK', 'TIU', 'TKP'] as const) {
    const score = summary.byTest[t]?.score ?? 0;
    perTest[t] = { score, min: PASSING_GRADE[t], passed: score >= PASSING_GRADE[t] };
  }
  return { passed: Object.values(perTest).every((p) => p.passed), perTest };
}

/** Perkiraan nilai akhir 0–100: SKD 40% + SKB 60% (ilustrasi, bukan rumus resmi Panselnas). */
export function finalEstimate(skd: number, skb: number): number {
  return Math.round(((skd / SKD_MAX) * WEIGHT_SKD * 100 + (skb / SKB_MAX) * WEIGHT_SKB * 100) * 10) / 10;
}

export function pct(t: Pick<Tally, 'score' | 'max'>): number {
  return t.max === 0 ? 0 : Math.round((t.score / t.max) * 100);
}
