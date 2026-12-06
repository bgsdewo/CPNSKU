import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { getQuestions, subtopicLabel } from '../../content';
import type { TestCode } from '../../content/schema';
import { useStore, type Result } from '../../app/store';
import { S } from '../../app/strings';
import { Bar, Button, Card, TopBar } from '../../components/ui';
import { duration } from '../../lib/format';
import { finalEstimate, outcome, pct, questionScore, skdVerdict, type Outcome } from '../../lib/scoring';

type Filter = 'all' | 'salah' | 'kosong' | 'ragu';

const OUTCOME_CELL: Record<Outcome, string> = {
  benar: 'bg-ok text-white border-ok',
  salah: 'bg-wrong text-white border-wrong',
  kosong: 'bg-white text-muted border-line',
};

function bestOf(results: Result[], kind: 'skd' | 'skb'): number | null {
  const scores = results.filter((r) => r.kind === kind).map((r) => r.summary.total.score);
  return scores.length ? Math.max(...scores) : null;
}

export function ResultPage() {
  const { id } = useParams();
  const location = useLocation();
  const results = useStore((s) => s.results);
  const r = results.find((x) => x.id === id);
  const [filter, setFilter] = useState<Filter>('all');
  const questions = useMemo(() => (r ? getQuestions(r.questionIds) : []), [r]);

  if (!r) return <Navigate to="/" replace />;
  const { summary } = r;
  const verdict = r.kind === 'skd' ? skdVerdict(summary) : null;
  const outcomes = questions.map((q, i) => outcome(q, r.answers[i]));
  const spent = r.timeSpent.reduce((a, b) => a + b, 0);
  const slowest = r.timeSpent
    .map((t, i) => ({ t, i }))
    .sort((a, b) => b.t - a.t)
    .slice(0, 3);
  const subs = Object.values(summary.bySubtopic).sort((a, b) => pct(a) - pct(b));
  const weakest = subs.find((x) => pct(x) < 60);

  let estimate: { value: number; note: string } | null = null;
  if (r.kind === 'skd') {
    const skb = bestOf(results, 'skb') ?? 350;
    estimate = { value: finalEstimate(summary.total.score, skb), note: S.result.estimateNote(skb) };
  } else if (r.kind === 'skb') {
    const skd = bestOf(results, 'skd') ?? 400;
    estimate = {
      value: finalEstimate(skd, summary.total.score),
      note: `Dihitung SKD 40% + SKB 60%, dengan SKD diasumsikan ${skd} (skor SKD terbaikmu, atau 400 jika belum ada). Ilustrasi saja, bukan rumus resmi.`,
    };
  }

  const visible = questions
    .map((q, i) => ({ q, i }))
    .filter(({ i }) =>
      filter === 'all' ? true : filter === 'ragu' ? r.flags[i] : outcomes[i] === filter,
    );

  return (
    <div className="pb-safe min-h-full">
      <TopBar title={`${S.result.title} · ${r.title}`} to="/" />
      <main className="mx-auto max-w-xl space-y-4 px-4 py-4">
        {(location.state as { timedOut?: boolean } | null)?.timedOut && (
          <Card className="flex items-center gap-2 border-flag bg-flag-light font-bold">
            <AlertTriangle className="text-flag-dark" /> {S.exam.timeUp}
          </Card>
        )}

        <Card>
          <div className="text-sm font-bold text-muted">{S.result.total}</div>
          <div className="text-4xl font-black text-brand">
            {summary.total.score}
            <span className="text-lg text-muted"> / {summary.total.max}</span>
          </div>
          {verdict && (
            <div
              className={`mt-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-black ${
                verdict.passed ? 'bg-ok-light text-ok-dark' : 'bg-wrong-light text-wrong-dark'
              }`}
            >
              {verdict.passed ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {verdict.passed ? S.result.passed : S.result.failed}
            </div>
          )}

          <div className="mt-4 space-y-3">
            {(Object.keys(summary.byTest) as TestCode[]).map((t) => {
              const tally = summary.byTest[t]!;
              const pg = verdict?.perTest[t as 'TWK' | 'TIU' | 'TKP'];
              return (
                <div key={t}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-extrabold">{t}</span>
                    <span className="font-bold">
                      {tally.score}/{tally.max}
                      {pg && (
                        <span className={pg.passed ? 'text-ok-dark' : 'text-wrong'}>
                          {' '}
                          ({S.result.min} {pg.min})
                        </span>
                      )}
                      {t !== 'TKP' && (
                        <span className="text-muted">
                          {' '}
                          · {tally.correct}/{tally.count} {S.result.correct}
                        </span>
                      )}
                    </span>
                  </div>
                  <Bar value={pct(tally)} color={pg ? (pg.passed ? 'bg-ok' : 'bg-wrong') : 'bg-brand'} />
                </div>
              );
            })}
          </div>
        </Card>

        {estimate && (
          <Card>
            <div className="text-sm font-bold text-muted">{S.result.estimate}</div>
            <div className="text-3xl font-black">{estimate.value}</div>
            <p className="mt-1 text-xs text-muted">{estimate.note}</p>
          </Card>
        )}

        <Card>
          <div className="flex items-center gap-2 font-extrabold">
            <Clock size={18} /> {S.result.duration}: {duration(spent)}
            {r.timedOut && <span className="text-sm text-wrong">({S.result.timedOut})</span>}
          </div>
          <div className="mt-1 text-sm text-muted">
            {S.result.avgTime}: {duration(spent / Math.max(1, questions.length))}
          </div>
          <div className="mt-2 text-sm">
            {S.result.slowest}:{' '}
            {slowest.map(({ t, i }) => (
              <Link key={i} to={`/hasil/${r.id}/soal/${i + 1}`} className="mr-2 font-bold text-brand underline">
                no. {i + 1} ({duration(t)})
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-black">{S.result.analysis}</h2>
          <div className="mt-3 space-y-3">
            {subs.map((st) => {
              const p = pct(st);
              return (
                <div key={`${st.test}:${st.subtopic}`}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-bold">
                      <span className="text-muted">{st.test} · </span>
                      {subtopicLabel(st.test, st.subtopic)}
                    </span>
                    <span className={`shrink-0 font-extrabold ${p < 60 ? 'text-wrong' : 'text-ok-dark'}`}>
                      {p}% {p < 60 ? `· ${S.result.weak}` : p >= 80 ? `· ${S.result.strong}` : ''}
                    </span>
                  </div>
                  <Bar value={p} color={p < 60 ? 'bg-wrong' : p < 80 ? 'bg-flag' : 'bg-ok'} />
                </div>
              );
            })}
          </div>
          {weakest && (
            <Link to={`/latihan?test=${weakest.test}&sub=${weakest.subtopic}`}>
              <Button variant="secondary" className="mt-4 w-full">
                {S.result.practiceWeak}: {subtopicLabel(weakest.test, weakest.subtopic)}
              </Button>
            </Link>
          )}
        </Card>

        <Card>
          <h2 className="font-black">{S.result.review}</h2>
          <p className="text-sm text-muted">{S.result.reviewHint}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                ['all', S.result.filterAll],
                ['salah', S.result.filterWrong],
                ['kosong', S.result.filterEmpty],
                ['ragu', S.result.filterFlag],
              ] as [Filter, string][]
            ).map(([f, label]) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`min-h-[36px] rounded-full border-2 px-3 text-sm font-bold ${
                  filter === f ? 'border-brand bg-brand text-white' : 'border-line bg-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-8">
            {visible.map(({ q, i }) => (
              <Link
                key={q.id}
                to={`/hasil/${r.id}/soal/${i + 1}`}
                className={`relative flex h-11 items-center justify-center rounded-lg border-2 text-sm font-extrabold ${
                  OUTCOME_CELL[outcomes[i]]
                }`}
              >
                {i + 1}
                {q.test === 'TKP' && r.answers[i] !== null && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-ink px-1 text-[10px] text-white">
                    {questionScore(q, r.answers[i])}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </Card>

        <Link to="/">
          <Button className="w-full">{S.result.home}</Button>
        </Link>
      </main>
    </div>
  );
}
