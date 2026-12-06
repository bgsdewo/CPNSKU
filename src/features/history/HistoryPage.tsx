import { ChevronRight, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore, type Result } from '../../app/store';
import { S } from '../../app/strings';
import { Card, TopBar } from '../../components/ui';
import { dateTime } from '../../lib/format';
import { PASSING_GRADE, SKD_MAX } from '../../lib/rules';
import { skdVerdict } from '../../lib/scoring';

/** Simple SVG line chart of SKD totals, oldest → newest. */
function SkdChart({ results }: { results: Result[] }) {
  const pts = results
    .filter((r) => r.kind === 'skd')
    .slice()
    .reverse()
    .map((r) => r.summary.total.score);
  if (pts.length < 2) return null;
  const W = 320;
  const H = 140;
  const pad = 24;
  const minPass = PASSING_GRADE.TWK + PASSING_GRADE.TIU + PASSING_GRADE.TKP;
  const y = (v: number) => H - pad - (v / SKD_MAX) * (H - 2 * pad);
  const x = (i: number) => pad + (i * (W - 2 * pad)) / (pts.length - 1);
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
  return (
    <Card>
      <h2 className="font-black">{S.history.chartSkd}</h2>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full">
        <line x1={pad} x2={W - pad} y1={y(minPass)} y2={y(minPass)} stroke="#E03131" strokeDasharray="4 4" />
        <text x={W - pad} y={y(minPass) - 4} textAnchor="end" fontSize="10" fill="#E03131">
          jumlah ambang {minPass}
        </text>
        <path d={d} fill="none" stroke="#1C64B8" strokeWidth="3" strokeLinejoin="round" />
        {pts.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r="4" fill="#1C64B8" />
            <text x={x(i)} y={y(v) - 8} textAnchor="middle" fontSize="10" fontWeight="700">
              {v}
            </text>
          </g>
        ))}
      </svg>
    </Card>
  );
}

export function HistoryPage() {
  const results = useStore((s) => s.results);
  const clearAll = useStore((s) => s.clearAll);
  const deleteResult = useStore((s) => s.deleteResult);

  return (
    <div className="pb-safe min-h-full">
      <TopBar title={S.history.title} to="/" />
      <main className="mx-auto max-w-xl space-y-3 px-4 py-4">
        {results.length === 0 && (
          <Card>
            <p className="text-muted">{S.history.empty}</p>
          </Card>
        )}
        <SkdChart results={results} />
        {results.map((r) => {
          const v = r.kind === 'skd' ? skdVerdict(r.summary) : null;
          return (
            <Card key={r.id} className="flex items-center gap-1 py-3 pr-1">
              <Link to={`/hasil/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <span className="rounded-lg bg-brand-light px-2 py-1 text-xs font-black text-brand">
                  {S.kinds[r.kind]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-extrabold">{r.title}</span>
                  <span className="block text-xs text-muted">{dateTime(r.finishedAt)}</span>
                </span>
                <span className="text-right">
                  <span className="block text-lg font-black">{r.summary.total.score}</span>
                  {v && (
                    <span className={`block text-[11px] font-black ${v.passed ? 'text-ok-dark' : 'text-wrong'}`}>
                      {v.passed ? 'LULUS PG' : 'BELUM PG'}
                    </span>
                  )}
                </span>
                <ChevronRight size={18} className="text-muted" />
              </Link>
              <button
                aria-label={S.history.del}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-wrong active:bg-wrong/10"
                onClick={() => window.confirm(`${S.history.del}?`) && deleteResult(r.id)}
              >
                <Trash2 size={18} />
              </button>
            </Card>
          );
        })}
        {results.length > 0 && (
          <button
            className="mt-6 min-h-[44px] w-full text-sm font-bold text-wrong"
            onClick={() => window.confirm(S.history.resetConfirm) && clearAll()}
          >
            {S.history.reset}
          </button>
        )}
      </main>
    </div>
  );
}
