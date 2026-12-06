import type { Bank, Paket, Question, TestCode } from './schema';
import subtopicsJson from './subtopics.json';

const bankModules = import.meta.glob<Bank>('./bank/*.json', { eager: true, import: 'default' });
const paketModules = import.meta.glob<Paket>('./paket/*.json', { eager: true, import: 'default' });

export const banks: Bank[] = Object.values(bankModules);
export const allQuestions: Question[] = banks.flatMap((b) => b.questions);
export const questionById = new Map(allQuestions.map((q) => [q.id, q]));

export const pakets: Paket[] = Object.values(paketModules).sort((a, b) =>
  a.kind === b.kind ? a.order - b.order : a.kind === 'skd' ? -1 : 1,
);
export const paketById = new Map(pakets.map((p) => [p.id, p]));

export const subtopics = subtopicsJson as Record<TestCode, Record<string, string>>;

export function subtopicLabel(test: TestCode, key: string): string {
  return subtopics[test]?.[key] ?? key;
}

export function getQuestions(ids: string[]): Question[] {
  return ids.map((id) => {
    const q = questionById.get(id);
    if (!q) throw new Error(`Soal tidak ditemukan: ${id}`);
    return q;
  });
}
