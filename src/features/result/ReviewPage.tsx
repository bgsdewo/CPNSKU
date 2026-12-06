import { ChevronLeft, ChevronRight, Lightbulb, BookOpen } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { questionById, subtopicLabel } from '../../content';
import { useStore } from '../../app/store';
import { S } from '../../app/strings';
import { Button, Card, Figure, TopBar } from '../../components/ui';
import { duration, LETTERS } from '../../lib/format';
import { bestOption, outcome, questionScore } from '../../lib/scoring';

export function ReviewPage() {
  const { id, n } = useParams();
  const navigate = useNavigate();
  const r = useStore((s) => s.results.find((x) => x.id === id));
  const idx = Number(n) - 1;
  const q = r ? questionById.get(r.questionIds[idx]) : undefined;
  if (!r || !q) return <Navigate to={r ? `/hasil/${id}` : '/'} replace />;

  const choice = r.answers[idx] ?? null;
  const best = bestOption(q);
  const res = outcome(q, choice);
  const total = r.questionIds.length;
  const go = (k: number) => navigate(`/hasil/${id}/soal/${k + 1}`, { replace: true });

  const badge =
    res === 'benar'
      ? 'bg-ok-light text-ok-dark'
      : res === 'salah'
        ? 'bg-wrong-light text-wrong-dark'
        : 'bg-line text-muted';

  return (
    <div className="flex h-full flex-col">
      <TopBar title={`${S.exam.question} ${idx + 1} / ${total}`} to={`/hasil/${id}`} />
      <div className="flex-1 overflow-y-auto">
        <main className="mx-auto max-w-xl space-y-4 px-4 py-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span className="rounded-lg bg-brand px-2 py-1 text-white">{q.test}</span>
            <span className="text-muted">{subtopicLabel(q.test, q.subtopic)}</span>
            <span className={`ml-auto rounded-full px-2 py-1 ${badge}`}>
              {res.toUpperCase()} · {questionScore(q, choice)} {S.review.points}
            </span>
          </div>

          <p className="prose-soal text-[17px] font-semibold leading-relaxed">{q.prompt}</p>
          {q.figure && <Figure svg={q.figure} className="rounded-xl border border-line bg-white p-2" />}

          <div className="space-y-2">
            {q.options.map((opt, i) => {
              const isBest = i === best;
              const isMine = i === choice;
              const cls = isBest
                ? 'border-ok bg-ok-light'
                : isMine
                  ? 'border-wrong bg-wrong-light'
                  : 'border-line bg-white';
              return (
                <div key={i} className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${cls}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-black">
                    {LETTERS[i]}
                  </span>
                  {q.optionFigures ? (
                    <Figure svg={opt} className="w-24" />
                  ) : (
                    <span className="flex-1 font-semibold leading-snug">{opt}</span>
                  )}
                  <span className="flex shrink-0 flex-col items-end text-[11px] font-black">
                    {q.test === 'TKP' && <span className="rounded bg-ink px-1.5 text-white">{q.scores![i]}</span>}
                    {isMine && <span className="text-ink">{S.review.yourAnswer}</span>}
                  </span>
                </div>
              );
            })}
          </div>
          {choice === null && <p className="text-sm font-bold text-muted">{S.review.noAnswer}</p>}

          <Card>
            <h3 className="flex items-center gap-2 font-black text-brand">
              <BookOpen size={18} /> {S.review.explanation}
            </h3>
            <p className="prose-soal mt-2 leading-relaxed">{q.explanation}</p>
          </Card>
          <Card className="border-flag bg-flag-light">
            <h3 className="flex items-center gap-2 font-black text-flag-dark">
              <Lightbulb size={18} /> {S.review.trick}
            </h3>
            <p className="prose-soal mt-2 leading-relaxed">{q.trick}</p>
          </Card>
          <p className="text-xs text-muted">
            {S.review.time}: {duration(r.timeSpent[idx] ?? 0)}
          </p>
        </main>
      </div>
      <footer className="pb-safe border-t border-line bg-white">
        <div className="mx-auto grid max-w-xl grid-cols-2 gap-3 p-3">
          <Button variant="secondary" disabled={idx === 0} onClick={() => go(idx - 1)}>
            <span className="flex items-center justify-center gap-1">
              <ChevronLeft size={18} /> {S.exam.prev}
            </span>
          </Button>
          <Button disabled={idx >= total - 1} onClick={() => go(idx + 1)}>
            <span className="flex items-center justify-center gap-1">
              {S.exam.next} <ChevronRight size={18} />
            </span>
          </Button>
        </div>
      </footer>
    </div>
  );
}
