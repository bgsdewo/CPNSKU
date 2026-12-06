import { describe, expect, it } from 'vitest';
import type { Question } from '../content/schema';
import { finalEstimate, outcome, questionScore, skdVerdict, summarize } from './scoring';

const mc = (id: string, test: 'TWK' | 'TIU' | 'SKB', answer: number): Question => ({
  id,
  test,
  subtopic: 'x',
  prompt: 'p',
  options: ['a', 'b', 'c', 'd', 'e'],
  answer,
  explanation: 'e',
  trick: 't',
});
const tkp = (id: string): Question => ({
  id,
  test: 'TKP',
  subtopic: 'y',
  prompt: 'p',
  options: ['a', 'b', 'c', 'd', 'e'],
  scores: [2, 5, 1, 4, 3],
  explanation: 'e',
  trick: 't',
});

describe('questionScore', () => {
  it('gives 5 for correct, 0 for wrong or empty', () => {
    const q = mc('a', 'TIU', 2);
    expect(questionScore(q, 2)).toBe(5);
    expect(questionScore(q, 1)).toBe(0);
    expect(questionScore(q, null)).toBe(0);
  });
  it('uses option scores for TKP, 0 when empty', () => {
    const q = tkp('b');
    expect(questionScore(q, 1)).toBe(5);
    expect(questionScore(q, 2)).toBe(1);
    expect(questionScore(q, null)).toBe(0);
  });
  it('treats TKP below 4 as wrong', () => {
    const q = tkp('b');
    expect(outcome(q, 3)).toBe('benar');
    expect(outcome(q, 4)).toBe('salah');
    expect(outcome(q, null)).toBe('kosong');
  });
});

describe('summarize + skdVerdict', () => {
  it('tallies per test and checks every passing grade', () => {
    const twk = Array.from({ length: 30 }, (_, i) => mc(`w${i}`, 'TWK', 0));
    const tiu = Array.from({ length: 35 }, (_, i) => mc(`i${i}`, 'TIU', 0));
    const tk = Array.from({ length: 45 }, (_, i) => tkp(`k${i}`));
    const qs = [...twk, ...tiu, ...tk];
    // TWK 13 benar = 65, TIU 16 benar = 80, TKP: 45 × opsi bernilai 4 = 180
    const answers = qs.map((q, i) => {
      if (q.test === 'TWK') return i < 13 ? 0 : 1;
      if (q.test === 'TIU') return i - 30 < 16 ? 0 : null;
      return 3;
    });
    const s = summarize(qs, answers);
    expect(s.byTest.TWK!.score).toBe(65);
    expect(s.byTest.TIU!.score).toBe(80);
    expect(s.byTest.TIU!.answered).toBe(16);
    expect(s.byTest.TKP!.score).toBe(180);
    expect(s.total.max).toBe(550);
    expect(skdVerdict(s).passed).toBe(true);

    answers[0] = 1; // TWK turun ke 60
    expect(skdVerdict(summarize(qs, answers)).passed).toBe(false);
  });
});

describe('finalEstimate', () => {
  it('weights SKD 40% and SKB 60%', () => {
    expect(finalEstimate(550, 500)).toBe(100);
    expect(finalEstimate(400, 350)).toBe(71.1);
  });
});
