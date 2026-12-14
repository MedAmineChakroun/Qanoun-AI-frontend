import { Link } from 'react-router-dom';
import LanguageSwitch from '@/components/LanguageSwitch.jsx';
import ThemeToggle from '@/components/ThemeToggle.jsx';

/** Cadre commun des pages de connexion et d'inscription. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col items-center bg-[#F1F1F1] px-4 py-10 text-gray-900">
      <div className="mb-6 flex w-full max-w-md items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 text-2xl" dir="ltr">
          <img
            src="/assets/logo-tunisie.jpg"
            alt="Qanoun-AI"
            className="h-10 w-auto rounded-md object-cover"
          />
          <span className="whitespace-nowrap">
            Qanoun<span className="font-bold">-AI</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitch />
        </div>
      </div>
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <p className="mt-5 text-sm text-gray-600">{footer}</p>}
    </div>
  );
}
