import { Link } from 'react-router-dom';
import { useApp } from '../store/useAppStore';

export function NotFoundPage() {
  const { t } = useApp();
  return (
    <div className="py-20 text-center space-y-4">
      <div className="font-display text-6xl font-semibold text-[var(--accent-primary)]">404</div>
      <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
        {t.notFound.title}
      </h1>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">{t.notFound.desc}</p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-sm font-semibold"
        >
          {t.notFound.backHome}
        </Link>
      </div>
    </div>
  );
}
