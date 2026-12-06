import { useNavigate } from 'react-router-dom';
import { useStore, type SessionDef } from '../app/store';
import { S } from '../app/strings';
import { Button, Modal } from './ui';

export function StartDialog({ def, onClose }: { def: SessionDef; onClose: () => void }) {
  const start = useStore((s) => s.start);
  const active = useStore((s) => s.active);
  const navigate = useNavigate();
  return (
    <Modal onClose={onClose}>
      <h2 className="text-xl font-black">{S.confirmStart.title}</h2>
      <p className="mt-1 font-bold text-brand">{def.title}</p>
      <p className="text-sm text-muted">
        {def.questionIds.length} {S.home.questions} · {def.minutes} {S.home.minutes}
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {S.confirmStart.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      {active && (
        <p className="mt-3 rounded-xl bg-flag-light p-3 text-sm font-semibold">
          Ujian "{active.title}" yang belum selesai akan dibatalkan.
        </p>
      )}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose}>
          {S.confirmStart.cancel}
        </Button>
        <Button
          onClick={() => {
            start(def);
            navigate('/ujian');
          }}
        >
          {S.confirmStart.go}
        </Button>
      </div>
    </Modal>
  );
}
