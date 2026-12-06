import { ChevronLeft, ChevronRight, Flag, Grid3x3, Timer } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { getQuestions } from '../../content';
import { useStore, type Session } from '../../app/store';
import { S } from '../../app/strings';
import { Button, Figure, Modal } from '../../components/ui';
import { clock, LETTERS } from '../../lib/format';

function cellClass(s: Session, i: number): string {
  const base = 'h-11 rounded-lg text-sm font-extrabold border-2';
  const current = i === s.index ? ' ring-2 ring-ink ring-offset-1' : '';
  if (s.flags[i]) return `${base} bg-flag border-flag text-white${current}`;
  if (s.answers[i] !== null) return `${base} bg-ok border-ok text-white${current}`;
  return `${base} bg-white border-line text-ink${current}`;
}

export function ExamPage() {
  const s = useStore((st) => st.active);
  const { choose, toggleFlag, goto, finish, abandon } = useStore.getState();
  const navigate = useNavigate();
  const [now, setNow] = useState(Date.now());
  const [showGrid, setShowGrid] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const finishing = useRef(false);
  const questions = useMemo(() => (s ? getQuestions(s.questionIds) : []), [s?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const scrollRef = useRef<HTMLDivElement>(null);

  const remaining = s ? s.endsAt - now : 0;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (s && remaining <= 0 && !finishing.current) {
      finishing.current = true;
      const id = finish(true);
      if (id) navigate(`/hasil/${id}`, { replace: true, state: { timedOut: true } });
    }
  }, [remaining, s, finish, navigate]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [s?.index]);

  if (!s) return <Navigate to="/" replace />;
  const q = questions[s.index];
  const n = questions.length;
  const answered = s.answers.filter((a) => a !== null).length;
  const flagged = s.flags.filter(Boolean).length;

  const doFinish = () => {
    finishing.current = true;
    const id = finish(false);
    if (id) navigate(`/hasil/${id}`, { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <header className="pt-safe bg-brand text-white">
        <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-3">
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold opacity-90">{s.title}</div>
            <div className="text-xs font-semibold opacity-80">
              {S.exam.answered} {answered}/{n}
            </div>
          </div>
          <div
            className={`flex items-center gap-1 rounded-xl px-3 py-1.5 font-black tabular-nums ${
              remaining < 5 * 60_000 ? 'bg-wrong' : 'bg-white/20'
            }`}
          >
            <Timer size={18} /> {clock(remaining)}
          </div>
          <button
            aria-label={S.exam.numbers}
            onClick={() => setShowGrid(true)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20"
          >
            <Grid3x3 size={22} />
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-lg bg-brand px-2 py-1 text-xs font-black text-white">{q.test}</span>
            <span className="text-sm font-extrabold text-muted">
              {S.exam.question} {s.index + 1} {S.exam.of} {n}
            </span>
            {s.flags[s.index] && (
              <span className="ml-auto flex items-center gap-1 text-xs font-extrabold text-flag-dark">
                <Flag size={14} /> {S.exam.flagged}
              </span>
            )}
          </div>
          <p className="prose-soal text-[17px] font-semibold leading-relaxed">{q.prompt}</p>
          {q.figure && <Figure svg={q.figure} className="mt-3 rounded-xl border border-line bg-white p-2" />}

          <div className="mt-4 space-y-2.5">
            {q.options.map((opt, i) => {
              const selected = s.answers[s.index] === i;
              return (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors ${
                    selected ? 'border-brand bg-brand-light' : 'border-line bg-white active:bg-bg'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                      selected ? 'bg-brand text-white' : 'bg-bg text-ink'
                    }`}
                  >
                    {LETTERS[i]}
                  </span>
                  {q.optionFigures ? (
                    <Figure svg={opt} className="w-24" />
                  ) : (
                    <span className="flex-1 font-semibold leading-snug">{opt}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <footer className="pb-safe border-t border-line bg-white">
        <div className="mx-auto grid max-w-xl grid-cols-3 gap-2 p-3">
          <Button variant="secondary" disabled={s.index === 0} onClick={() => goto(s.index - 1)} className="px-1 text-[15px]">
            <span className="flex items-center justify-center gap-1">
              <ChevronLeft size={18} className="hidden shrink-0 min-[420px]:block" /> {S.exam.prev}
            </span>
          </Button>
          <Button variant="flag" onClick={toggleFlag} className="px-1 text-[15px]">
            {s.flags[s.index] ? S.exam.unflag : S.exam.flag}
          </Button>
          {s.index < n - 1 ? (
            <Button onClick={() => goto(s.index + 1)} className="px-1 text-[15px]">
              <span className="flex items-center justify-center gap-1">
                {S.exam.next} <ChevronRight size={18} className="hidden shrink-0 min-[420px]:block" />
              </span>
            </Button>
          ) : (
            <Button variant="ok" onClick={() => setConfirm(true)} className="px-1 text-[15px]">
              {S.exam.finish}
            </Button>
          )}
        </div>
      </footer>

      {showGrid && (
        <Modal onClose={() => setShowGrid(false)}>
          <h2 className="text-lg font-black">{S.exam.numbers}</h2>
          <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-muted">
            <span className="flex items-center gap-1">
              <i className="h-3 w-3 rounded bg-ok" /> {S.exam.answered} {answered}
            </span>
            <span className="flex items-center gap-1">
              <i className="h-3 w-3 rounded bg-flag" /> {S.exam.flagged} {flagged}
            </span>
            <span className="flex items-center gap-1">
              <i className="h-3 w-3 rounded border-2 border-line" /> {S.exam.empty} {n - answered}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-8">
            {questions.map((qq, i) => (
              <button
                key={qq.id}
                className={cellClass(s, i)}
                onClick={() => {
                  goto(i);
                  setShowGrid(false);
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <Button variant="ok" className="mt-4 w-full" onClick={() => setConfirm(true)}>
            {S.exam.finish}
          </Button>
          <button
            className="mt-3 min-h-[44px] w-full text-sm font-bold text-wrong"
            onClick={() => {
              if (window.confirm(S.exam.quitConfirm)) {
                abandon();
                navigate('/', { replace: true });
              }
            }}
          >
            {S.exam.quit}
          </button>
        </Modal>
      )}

      {confirm && (
        <Modal onClose={() => setConfirm(false)}>
          <h2 className="text-xl font-black">{S.exam.confirmTitle}</h2>
          <p className="mt-2 text-sm">{S.exam.confirmBody(n - answered, flagged)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {S.exam.confirmNo}
            </Button>
            <Button variant="ok" onClick={doFinish}>
              {S.exam.confirmYes}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
