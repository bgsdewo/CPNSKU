import { questionById } from '../content';
import type { Result } from '../app/store';
import { outcome } from './scoring';

/**
 * Question ids whose most recent attempt was wrong/empty (TKP: score < 4).
 * `results` is newest-first, as stored.
 */
export function mistakeIds(results: Result[]): string[] {
  const latest = new Map<string, boolean>();
  for (const r of results) {
    r.questionIds.forEach((id, i) => {
      if (latest.has(id)) return;
      const q = questionById.get(id);
      if (!q) return;
      latest.set(id, outcome(q, r.answers[i] ?? null) !== 'benar');
    });
  }
  return [...latest].filter(([, wrong]) => wrong).map(([id]) => id);
}
