import { BookX, ChevronRight, Clock, History, PlayCircle, Target } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { pakets } from '../../content';
import type { Paket } from '../../content/schema';
import { useStore, type SessionDef } from '../../app/store';
import { S } from '../../app/strings';
import { StartDialog } from '../../components/StartDialog';
import { Button, Card } from '../../components/ui';
import { clock, daysUntil } from '../../lib/format';
import { mistakeIds } from '../../lib/mistakes';
import { SCHEDULE } from '../../lib/rules';

function Countdown({ date, label }: { date: string; label: string }) {
  const d = daysUntil(date);
  return (
    <div className="flex-1 rounded-2xl bg-white/15 p-3">
      <div className="text-3xl font-black leading-none">{d > 0 ? d : '–'}</div>
      <div className="mt-1 text-xs font-bold opacity-90">
        {d > 0 ? `${S.home.days} ${label}` : S.home.countdownDone}
      </div>
    </div>
  );
}

export function HomePage() {
  const results = useStore((s) => s.results);
  const active = useStore((s) => s.active);
  const [pending, setPending] = useState<SessionDef | null>(null);
  const mistakes = useMemo(() => mistakeIds(results), [results]);

  const best = (p: Paket) =>
    results.filter((r) => r.paketId === p.id).reduce<number | null>((m, r) => Math.max(m ?? 0, r.summary.total.score), null);

  const startPaket = (p: Paket) =>
    setPending({ kind: p.kind, title: p.title, paketId: p.id, questionIds: p.questionIds, minutes: p.minutes });

  const section = (kind: 'skd' | 'skb', title: string) => (
    <section>
      <h2 className="mb-2 mt-6 text-sm font-extrabold uppercase tracking-wide text-muted">{title}</h2>
      <div className="space-y-3">
        {pakets
          .filter((p) => p.kind === kind)
          .map((p) => {
            const b = best(p);
            return (
              <Card key={p.id} className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="font-extrabold">{p.title}</div>
                  <div className="text-sm text-muted">{p.description}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-muted">
                    <span className="flex items-center gap-1 whitespace-nowrap">
                      <Clock size={14} /> {p.questionIds.length} {S.home.questions} · {p.minutes} {S.home.minutes}
                    </span>
                    <span className="whitespace-nowrap">{b === null ? S.home.notYet : `${S.home.bestScore}: ${b}`}</span>
                  </div>
                </div>
                <Button onClick={() => startPaket(p)} className="shrink-0">
                  {S.home.start}
                </Button>
              </Card>
            );
          })}
      </div>
    </section>
  );

  const tool = (to: string, icon: React.ReactNode, title: string, desc: string, badge?: number) => (
    <Link to={to} className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-line bg-white p-4 active:bg-bg">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">{icon}</span>
      <span className="flex-1">
        <span className="block font-extrabold">{title}</span>
        <span className="block text-sm text-muted">{desc}</span>
      </span>
      {!!badge && <span className="rounded-full bg-wrong px-2 py-0.5 text-xs font-black text-white">{badge}</span>}
      <ChevronRight className="text-muted" size={20} />
    </Link>
  );

  return (
    <div className="pb-safe min-h-full">
      <header className="pt-safe bg-brand text-white">
        <div className="mx-auto max-w-xl px-4 pb-5 pt-5">
          <h1 className="text-2xl font-black">{S.appName}</h1>
          <p className="text-sm font-semibold opacity-90">{S.tagline}</p>
          <div className="mt-4 flex gap-3">
            <Countdown date={SCHEDULE.skdStart} label={S.home.countdownSkd} />
            <Countdown date={SCHEDULE.skbStart} label={S.home.countdownSkb} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pb-10">
        {active && (
          <Card className="mt-4 border-flag bg-flag-light">
            <div className="flex items-center gap-3">
              <PlayCircle className="text-flag-dark" />
              <div className="flex-1">
                <div className="font-extrabold">{S.home.resumeTitle}</div>
                <div className="text-sm">
                  {active.title} · sisa {clock(active.endsAt - Date.now())}
                </div>
              </div>
              <Link to="/ujian">
                <Button variant="flag">{S.home.resume}</Button>
              </Link>
            </div>
          </Card>
        )}

        {section('skd', S.home.sectionSkd)}
        {section('skb', S.home.sectionSkb)}

        <h2 className="mb-2 mt-6 text-sm font-extrabold uppercase tracking-wide text-muted">{S.home.sectionTools}</h2>
        <div className="space-y-3">
          {tool('/latihan', <Target size={22} />, S.home.practice, S.home.practiceDesc)}
          {tool('/kesalahan', <BookX size={22} />, S.home.mistakes, S.home.mistakesDesc, mistakes.length)}
          {tool('/riwayat', <History size={22} />, S.home.history, S.home.historyDesc)}
        </div>

        <p className="mt-8 text-xs leading-relaxed text-muted">{S.home.disclaimer}</p>
        <p className="mt-2 text-xs text-muted">
          {S.version} {__APP_VERSION__}
        </p>
      </main>
      {pending && <StartDialog def={pending} onClose={() => setPending(null)} />}
    </div>
  );
}
