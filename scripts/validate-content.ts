/**
 * Cek semua bank soal dan paket: skema zod, id unik, subtopik terdaftar,
 * komposisi paket SKD (30 TWK, 35 TIU, 45 TKP berurutan) dan SKB.
 * Jalankan: npm run validate:content
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BankSchema, PaketSchema, SubtopicsSchema, type Question } from '../src/content/schema';
import { SKD_COMPOSITION, SKD_MINUTES, SKB_MINUTES, SKB_QUESTIONS } from '../src/lib/rules';

const root = join(import.meta.dirname, '../src/content');
const errors: string[] = [];
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));

const subtopics = SubtopicsSchema.parse(read(join(root, 'subtopics.json')));

const questions = new Map<string, Question>();
for (const f of readdirSync(join(root, 'bank')).filter((f) => f.endsWith('.json'))) {
  const res = BankSchema.safeParse(read(join(root, 'bank', f)));
  if (!res.success) {
    errors.push(`bank/${f}: ${res.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  for (const q of res.data.questions) {
    if (q.test !== res.data.test) errors.push(`bank/${f}: ${q.id} test ${q.test} ≠ bank ${res.data.test}`);
    if (questions.has(q.id)) errors.push(`id ganda: ${q.id}`);
    if (!subtopics[q.test]?.[q.subtopic]) errors.push(`${q.id}: subtopik "${q.subtopic}" belum ada di subtopics.json`);
    if (new Set(q.options).size !== 5) errors.push(`${q.id}: ada opsi yang sama`);
    questions.set(q.id, q);
  }
}

const paketIds = new Set<string>();
for (const f of readdirSync(join(root, 'paket')).filter((f) => f.endsWith('.json'))) {
  const res = PaketSchema.safeParse(read(join(root, 'paket', f)));
  if (!res.success) {
    errors.push(`paket/${f}: ${res.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  const p = res.data;
  if (paketIds.has(p.id)) errors.push(`paket id ganda: ${p.id}`);
  paketIds.add(p.id);
  if (new Set(p.questionIds).size !== p.questionIds.length) errors.push(`${p.id}: soal ganda dalam paket`);
  const qs = p.questionIds.map((id) => {
    const q = questions.get(id);
    if (!q) errors.push(`${p.id}: soal ${id} tidak ditemukan`);
    return q;
  });
  const tests = qs.map((q) => q?.test);
  if (p.kind === 'skd') {
    const expected = [
      ...Array(SKD_COMPOSITION.TWK).fill('TWK'),
      ...Array(SKD_COMPOSITION.TIU).fill('TIU'),
      ...Array(SKD_COMPOSITION.TKP).fill('TKP'),
    ];
    if (tests.join() !== expected.join()) errors.push(`${p.id}: paket SKD harus 30 TWK, 35 TIU, 45 TKP berurutan`);
    if (p.minutes !== SKD_MINUTES) errors.push(`${p.id}: waktu SKD harus ${SKD_MINUTES} menit`);
  } else {
    if (tests.some((t) => t !== 'SKB')) errors.push(`${p.id}: paket SKB hanya boleh berisi soal SKB`);
    const full = p.questionIds.length === SKB_QUESTIONS;
    if (full && p.minutes !== SKB_MINUTES) errors.push(`${p.id}: SKB 100 soal harus ${SKB_MINUTES} menit`);
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} masalah konten:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
const byTest: Record<string, number> = {};
for (const q of questions.values()) byTest[q.test] = (byTest[q.test] ?? 0) + 1;
console.log(`✓ ${questions.size} soal (${Object.entries(byTest).map(([t, n]) => `${t} ${n}`).join(', ')}), ${paketIds.size} paket valid`);
