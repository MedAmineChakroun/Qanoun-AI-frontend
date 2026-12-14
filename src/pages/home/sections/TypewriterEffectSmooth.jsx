import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import { TypewriterEffectSmooth } from '@/components/ui/typewriter-effect';
import { parseWords } from '@/libs/i18n/words.js';

export function TypewriterEffect() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const words = parseWords(t('home.slogan'));
  return (
    <div className="flex flex-col items-center justify-center h-[40rem]  ">
      <p className="text-neutral-600 dark:text-neutral-200 text-xs sm:text-base  ">
        {t('home.tagline')}
      </p>
      <TypewriterEffectSmooth words={words} />
      <div className="flex flex-col md:flex-row gap-4">
        {isAuthenticated ? (
          <Link
            to="/chat"
            className="flex w-40 h-10 items-center justify-center rounded-xl bg-black border border-transparent text-white text-sm"
          >
            {t('home.openChat')}
          </Link>
        ) : (
          <>
            <Link
              to="/sign-in"
              className="flex w-40 h-10 items-center justify-center rounded-xl bg-black border dark:border-white border-transparent text-white text-sm"
            >
              {t('nav.login')}
            </Link>
            <Link
              to="/sign-up"
              className="flex w-40 h-10 items-center justify-center rounded-xl bg-white text-black border border-black text-sm"
            >
              {t('nav.signup')}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
