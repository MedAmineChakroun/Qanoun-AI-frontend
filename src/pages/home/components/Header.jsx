import React from 'react';
import { useTranslation } from 'react-i18next';
import LanguageSwitch from '@/components/LanguageSwitch.jsx';
import ThemeToggle from '@/components/ThemeToggle.jsx';
import { cn } from '@/utils';
import AuthButtons from '@/components/auth/AuthButtons.jsx';

export default function Header() {
  const { t } = useTranslation();
  const [navbarOpen, setNavbarOpen] = React.useState(false);
  const style = {
    '-webkit-backdrop-filter': 'blur(8px)',
    backdropFilter: 'blur(8px)',
  };
  return (
    <div
      className="fixed top-0 w-full z-30 px-6 2xl:px-24 clearNav md:bg-opacity-90 transition duration-300 ease-in-out"
      style={style}
    >
      <div className="flex flex-col w-full md:items-center md:justify-between md:flex-row items-center justify-center">
        <div className="flex flex-row items-center p-4">
          <a
            href="/"
            dir="ltr"
            className="flex flex-row text-lg font-semibold rounded-lg tracking-widest focus:outline-none focus:shadow-outline"
          >
            <img
            src="/assets/logo-tunisie.jpg"
            alt="Qanoun-AI"
            className="h-9 w-auto rounded-md object-cover me-2"
          />
            <h1 className="whitespace-nowrap text-4xl Avenir tracking-tighter text-gray-900 md:text-4x1 lg:text-3xl">
              Qanoun<span className="font-bold">-AI</span>
            </h1>
          </a>
          <button
            className="text-gray-900 cursor-pointer leading-none px-3 py-1 md:hidden outline-none focus:outline-none "
            type="button"
            aria-label="button"
            onClick={() => setNavbarOpen(!navbarOpen)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="feather feather-menu"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
        <div
          className={cn(
            'md:flex flex-grow items-center w-full',
            navbarOpen ? ' flex' : ' hidden',
          )}
        >
          <nav className="flex-col flex-grow w-full">
            <ul className="flex flex-grow justify-end flex-wrap lg:flex-nowrap items-center">
              <li>
                <a
                  href="/chat"
                  className="font-medium text-gray-600 hover:text-gray-900 px-3 xl:px-5 py-3 flex items-center whitespace-nowrap text-sm xl:text-base transition duration-150 ease-in-out"
                >
                  {t('nav.startChat')}
                </a>
              </li>
              <li>
                <a
                  href="/recherche"
                  className="font-medium text-gray-600 hover:text-gray-900 px-3 xl:px-5 py-3 flex items-center whitespace-nowrap text-sm xl:text-base transition duration-150 ease-in-out"
                >
                  {t('nav.search')}
                </a>
              </li>
              <li>
                <a
                  href="/codes"
                  className="font-medium text-gray-600 hover:text-gray-900 px-3 xl:px-5 py-3 flex items-center whitespace-nowrap text-sm xl:text-base transition duration-150 ease-in-out"
                >
                  {t('nav.codes')}
                </a>
              </li>
              <li>
                <a
                  href="/forum"
                  className="font-medium text-gray-600 hover:text-gray-900 px-3 xl:px-5 py-3 flex items-center whitespace-nowrap text-sm xl:text-base transition duration-150 ease-in-out"
                >
                  {t('nav.goForum')}
                </a>
              </li>
              <li className="flex items-center gap-2 px-2">
                <LanguageSwitch />
                <ThemeToggle />
              </li>
              <li>
                <div className="relative flex items-center space-x-2">
                  <AuthButtons />
                </div>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
