import { ChevronLeft } from 'lucide-react';
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { S } from '../app/strings';

type Variant = 'primary' | 'secondary' | 'flag' | 'danger' | 'ok';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white [--shadow:#154C8C]',
  ok: 'bg-ok text-white [--shadow:#1F7A35]',
  flag: 'bg-flag text-white [--shadow:#C47F00]',
  danger: 'bg-wrong text-white [--shadow:#B02525]',
  secondary: 'bg-white text-ink border-2 border-line [--shadow:#E1E6EE]',
};

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...rest}
      className={`btn3d min-h-[44px] rounded-btn px-4 py-2 font-extrabold disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function TopBar({ title, right, to }: { title: string; right?: ReactNode; to?: string }) {
  const navigate = useNavigate();
  return (
    <header className="pt-safe sticky top-0 z-20 bg-brand text-white">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-2">
        <button
          aria-label={S.back}
          onClick={() => (to ? navigate(to) : navigate(-1))}
          className="flex h-11 w-11 items-center justify-center rounded-full active:bg-white/20"
        >
          <ChevronLeft size={26} />
        </button>
        <h1 className="flex-1 truncate text-lg font-extrabold">{title}</h1>
        {right}
      </div>
    </header>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white p-4 ${className}`}>{children}</div>;
}

/** Inline SVG from our own content files (TIU figural). */
export function Figure({ svg, className = '' }: { svg: string; className?: string }) {
  return <div className={`figure ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function Bar({ value, color = 'bg-brand' }: { value: number; color?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-line">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <div
        className="animate-slideup pb-safe max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
