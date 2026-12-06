import { z } from 'zod';

export const TESTS = ['TWK', 'TIU', 'TKP', 'SKB'] as const;
export type TestCode = (typeof TESTS)[number];

/**
 * One question. Options are always 5 (A–E), like CAT BKN.
 * - TWK / TIU / SKB: `answer` = index of the correct option (benar 5, salah/kosong 0).
 * - TKP: `scores` = points for each option, a permutation of 1..5.
 * - `figure`: optional inline SVG shown under the prompt (TIU figural).
 * - `optionFigures`: when true, every option string is an inline SVG.
 */
export const QuestionSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    test: z.enum(TESTS),
    subtopic: z.string().min(1),
    prompt: z.string().min(1),
    figure: z.string().startsWith('<svg').optional(),
    options: z.array(z.string().min(1)).length(5),
    optionFigures: z.boolean().optional(),
    answer: z.number().int().min(0).max(4).optional(),
    scores: z.array(z.number().int().min(1).max(5)).length(5).optional(),
    explanation: z.string().min(1),
    trick: z.string().min(1),
  })
  .superRefine((q, ctx) => {
    if (q.test === 'TKP') {
      if (!q.scores) ctx.addIssue({ code: 'custom', message: `${q.id}: soal TKP wajib punya scores` });
      else if ([...q.scores].sort().join() !== '1,2,3,4,5')
        ctx.addIssue({ code: 'custom', message: `${q.id}: scores TKP harus berisi 1..5 masing-masing sekali` });
      if (q.answer !== undefined) ctx.addIssue({ code: 'custom', message: `${q.id}: soal TKP tidak memakai answer` });
    } else {
      if (q.answer === undefined) ctx.addIssue({ code: 'custom', message: `${q.id}: wajib punya answer` });
      if (q.scores) ctx.addIssue({ code: 'custom', message: `${q.id}: hanya soal TKP yang memakai scores` });
    }
    if (q.optionFigures && !q.options.every((o) => o.startsWith('<svg')))
      ctx.addIssue({ code: 'custom', message: `${q.id}: optionFigures butuh semua opsi berupa <svg>` });
  });
export type Question = z.infer<typeof QuestionSchema>;

export const BankSchema = z.object({
  test: z.enum(TESTS),
  title: z.string(),
  questions: z.array(QuestionSchema).min(1),
});
export type Bank = z.infer<typeof BankSchema>;

export const PaketSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.enum(['skd', 'skb']),
  order: z.number().int(),
  title: z.string(),
  description: z.string(),
  minutes: z.number().int().positive(),
  questionIds: z.array(z.string()).min(1),
});
export type Paket = z.infer<typeof PaketSchema>;

export const SubtopicsSchema = z.record(z.enum(TESTS), z.record(z.string(), z.string()));
