import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getQuestions } from '../content';
import type { Choice, Summary } from '../lib/scoring';
import { summarize } from '../lib/scoring';
import { persistStorage } from '../lib/storage';

export type SessionKind = 'skd' | 'skb' | 'latihan' | 'ulang';

export interface SessionDef {
  kind: SessionKind;
  title: string;
  paketId?: string;
  questionIds: string[];
  minutes: number;
}

export interface Session extends SessionDef {
  id: string;
  answers: Choice[];
  flags: boolean[];
  timeSpent: number[];
  index: number;
  startedAt: number;
  endsAt: number;
  lastTick: number;
}

export interface Result extends SessionDef {
  id: string;
  answers: Choice[];
  flags: boolean[];
  timeSpent: number[];
  startedAt: number;
  finishedAt: number;
  timedOut: boolean;
  summary: Summary;
}

interface State {
  active: Session | null;
  results: Result[];
  start: (def: SessionDef) => void;
  choose: (choice: Choice) => void;
  toggleFlag: () => void;
  goto: (index: number) => void;
  finish: (timedOut?: boolean) => string | null;
  abandon: () => void;
  deleteResult: (id: string) => void;
  clearAll: () => void;
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Add the time since the last tick to the current question. */
function tick(s: Session, now: number): number[] {
  const timeSpent = [...s.timeSpent];
  timeSpent[s.index] = (timeSpent[s.index] ?? 0) + Math.max(0, Math.min(now, s.endsAt) - s.lastTick);
  return timeSpent;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      active: null,
      results: [],
      start: (def) => {
        const now = Date.now();
        const n = def.questionIds.length;
        set({
          active: {
            ...def,
            id: newId(),
            answers: Array(n).fill(null),
            flags: Array(n).fill(false),
            timeSpent: Array(n).fill(0),
            index: 0,
            startedAt: now,
            endsAt: now + def.minutes * 60_000,
            lastTick: now,
          },
        });
      },
      choose: (choice) => {
        const s = get().active;
        if (!s) return;
        const answers = [...s.answers];
        answers[s.index] = answers[s.index] === choice ? null : choice;
        set({ active: { ...s, answers } });
      },
      toggleFlag: () => {
        const s = get().active;
        if (!s) return;
        const flags = [...s.flags];
        flags[s.index] = !flags[s.index];
        set({ active: { ...s, flags } });
      },
      goto: (index) => {
        const s = get().active;
        if (!s || index < 0 || index >= s.questionIds.length) return;
        const now = Date.now();
        set({ active: { ...s, timeSpent: tick(s, now), index, lastTick: now } });
      },
      finish: (timedOut = false) => {
        const s = get().active;
        if (!s) return null;
        const now = Date.now();
        const questions = getQuestions(s.questionIds);
        const result: Result = {
          kind: s.kind,
          title: s.title,
          paketId: s.paketId,
          questionIds: s.questionIds,
          minutes: s.minutes,
          id: s.id,
          answers: s.answers,
          flags: s.flags,
          timeSpent: tick(s, now),
          startedAt: s.startedAt,
          finishedAt: Math.min(now, s.endsAt),
          timedOut,
          summary: summarize(questions, s.answers),
        };
        set({ active: null, results: [result, ...get().results] });
        return result.id;
      },
      abandon: () => set({ active: null }),
      deleteResult: (id) => set({ results: get().results.filter((r) => r.id !== id) }),
      clearAll: () => set({ active: null, results: [] }),
    }),
    { name: 'cpnsku-v1', storage: persistStorage },
  ),
);

/** True once IndexedDB data has been loaded. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useStore.persist.hasHydrated());
  useEffect(() => {
    if (useStore.persist.hasHydrated()) setHydrated(true);
    return useStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}
