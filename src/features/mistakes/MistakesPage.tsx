import { useMemo, useState } from 'react';
import { questionById, subtopicLabel } from '../../content';
import type { Question } from '../../content/schema';
import { useStore, type SessionDef } from '../../app/store';
import { S } from '../../app/strings';
import { StartDialog } from '../../components/StartDialog';
import { Button, Card, TopBar } from '../../components/ui';
import { mistakeIds } from '../../lib/mistakes';
import { MINUTES_PER_QUESTION } from '../../lib/rules';

export function MistakesPage() {
  const results = useStore((s) => s.results);
  const [pending, setPending] = useState<SessionDef | null>(null);
  const ids = useMemo(() => mistakeIds(results), [results]);

  const groups = useMemo(() => {
    const m = new Map<string, Question[]>();
    for (const id of ids) {
      const q = questionById.get(id)!;
      const key = `${q.test}:${q.subtopic}`;
      m.set(key, [...(m.get(key) ?? []), q]);
    }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [ids]);

  const startWith = (list: string[], title: string) =>
    setPending({
      kind: 'ulang',
      title,
      questionIds: list,
      minutes: Math.max(1, Math.ceil(list.length * MINUTES_PER_QUESTION)),
    });

  return (
    <div className="pb-safe min-h-full">
      <TopBar title={S.mistakes.title} to="/" />
      <main className="mx-auto max-w-xl space-y-4 px-4 py-4">
        {ids.length === 0 ? (
          <Card>
            <p className="text-muted">{S.mistakes.empty}</p>
          </Card>
        ) : (
          <>
            <p className="text-sm text-muted">{S.mistakes.intro}</p>
            <Button className="w-full" onClick={() => startWith(ids, S.mistakes.retryTitle)}>
              {S.mistakes.retry} ({ids.length} {S.home.questions})
            </Button>
            {groups.map(([key, qs]) => (
              <Card key={key} className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="text-xs font-extrabold text-muted">{qs[0].test}</div>
                  <div className="font-extrabold">{subtopicLabel(qs[0].test, qs[0].subtopic)}</div>
                  <div className="text-sm text-muted">
                    {qs.length} {S.home.questions}
                  </div>
                </div>
                <Button
                  variant="secondary"
                  onClick={() =>
                    startWith(
                      qs.map((q) => q.id),
                      `${S.mistakes.retryTitle} · ${subtopicLabel(qs[0].test, qs[0].subtopic)}`,
                    )
                  }
                >
                  {S.home.start}
                </Button>
              </Card>
            ))}
          </>
        )}
      </main>
      {pending && <StartDialog def={pending} onClose={() => setPending(null)} />}
    </div>
  );
}
