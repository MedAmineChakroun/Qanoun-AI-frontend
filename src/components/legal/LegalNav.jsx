import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitch from '@/components/LanguageSwitch.jsx';
import ThemeToggle from '@/components/ThemeToggle.jsx';
import AuthButtons from '@/components/auth/AuthButtons.jsx';
import { cn } from '@/utils.js';

const LINKS = [
  { to: '/', labelKey: 'nav.home', end: true },
  { to: '/chat', labelKey: 'nav.chat' },
  { to: '/recherche', labelKey: 'nav.search' },
  { to: '/codes', labelKey: 'nav.codes' },
  { to: '/forum', labelKey: 'nav.forum' },
];

export default function LegalNav() {
  const { t } = useTranslation();
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl text-gray-900" dir="ltr">
          <img
            src="/assets/logo-tunisie.jpg"
            alt="Qanoun-AI"
            className="h-9 w-auto rounded-md object-cover"
          />
          <span className="whitespace-nowrap">
            Qanoun<span className="font-bold">-AI</span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1 lg:flex-nowrap">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                )
              }
            >
              {t(link.labelKey)}
            </NavLink>
          ))}
          <LanguageSwitch className="ms-2" />
          <ThemeToggle className="ms-2" />
          <div className="ms-2">
            <AuthButtons size="sm" />
          </div>
        </nav>
      </div>
    </header>
  );
}
