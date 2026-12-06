import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { allQuestions, subtopics } from '../../content';
import { TESTS, type TestCode } from '../../content/schema';
import type { SessionDef } from '../../app/store';
import { S } from '../../app/strings';
import { StartDialog } from '../../components/StartDialog';
import { Button, Card, TopBar } from '../../components/ui';
import { MINUTES_PER_QUESTION, TEST_NAMES } from '../../lib/rules';

const COUNTS = [5, 10, 20, 30];

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function PracticePage() {
  const [params] = useSearchParams();
  const initialTest = (TESTS as readonly string[]).includes(params.get('test') ?? '') ? (params.get('test') as TestCode) : 'TIU';
  const [test, setTest] = useState<TestCode>(initialTest);
  const [subs, setSubs] = useState<string[]>(params.get('sub') ? [params.get('sub')!] : []);
  const [count, setCount] = useState(10);
  const [pending, setPending] = useState<SessionDef | null>(null);

  const countBySub = useMemo(() => {
    const m: Record<string, number> = {};
    for (const q of allQuestions) if (q.test === test) m[q.subtopic] = (m[q.subtopic] ?? 0) + 1;
    return m;
  }, [test]);

  const pool = allQuestions.filter((q) => q.test === test && (subs.length === 0 || subs.includes(q.subtopic)));
  const n = Math.min(count, pool.length);
  const minutes = Math.max(1, Math.ceil(n * MINUTES_PER_QUESTION));

  const toggle = (k: string) => setSubs((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));

  return (
    <div className="pb-safe min-h-full">
      <TopBar title={S.practice.title} to="/" />
      <main className="mx-auto max-w-xl space-y-4 px-4 py-4">
        <Card>
          <h2 className="font-black">{S.practice.pickTest}</h2>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {TESTS.map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTest(t);
                  setSubs([]);
                }}
                className={`min-h-[44px] rounded-xl border-2 font-black ${
                  test === t ? 'border-brand bg-brand text-white' : 'border-line bg-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">{TEST_NAMES[test]}</p>
        </Card>

        <Card>
          <h2 className="font-black">{S.practice.pickSub}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setSubs([])}
              className={`min-h-[40px] rounded-full border-2 px-3 text-sm font-bold ${
                subs.length === 0 ? 'border-brand bg-brand text-white' : 'border-line bg-white'
              }`}
            >
              {S.practice.all}
            </button>
            {Object.entries(subtopics[test]).map(([k, label]) => (
              <button
                key={k}
                disabled={!countBySub[k]}
                onClick={() => toggle(k)}
                className={`min-h-[40px] rounded-full border-2 px-3 text-sm font-bold disabled:opacity-40 ${
                  subs.includes(k) ? 'border-brand bg-brand text-white' : 'border-line bg-white'
                }`}
              >
                {label} <span className="opacity-70">({countBySub[k] ?? 0})</span>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-black">{S.practice.count}</h2>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {COUNTS.map((c) => (
              <button
                key={c}
                onClick={() => setCount(c)}
                className={`min-h-[44px] rounded-xl border-2 font-black ${
                  count === c ? 'border-brand bg-brand text-white' : 'border-line bg-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">
            {pool.length} {S.home.questions} {S.practice.available}. {S.practice.timeNote(minutes)}
          </p>
        </Card>

        <Button
          className="w-full"
          disabled={n === 0}
          onClick={() =>
            setPending({
              kind: 'latihan',
              title: `Latihan ${test}${subs.length === 1 ? ` · ${subtopics[test][subs[0]]}` : ''}`,
              questionIds: shuffle(pool)
                .slice(0, n)
                .map((q) => q.id),
              minutes,
            })
          }
        >
          {S.practice.start} ({n} {S.home.questions})
        </Button>
      </main>
      {pending && <StartDialog def={pending} onClose={() => setPending(null)} />}
    </div>
  );
}
