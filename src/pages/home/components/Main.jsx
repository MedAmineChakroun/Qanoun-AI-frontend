import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { parseWords } from '@/libs/i18n/words.js';
import { TypewriterEffect } from '../sections/TypewriterEffectSmooth';
import NewsletterForm from './NewsletterForm.jsx';
import { TypewriterEffectSmooth } from '@/components/ui/typewriter-effect';

export default function Main() {
  const { t } = useTranslation();
  const heroWords = parseWords(t('home.hero'));
  return (
    <section className="text-gray-600 body-font">
      <div className="px-64 flex pt-72 md:flex-row flex-col items-center">
        <div className="lg:flex-grow md:w-1/2 pt-6 flex flex-col md:items-start md:text-start mb-40 items-center text-center">
          <h1 className="mb-5 items-center text-gray-900 text-wrap">
            <TypewriterEffectSmooth words={heroWords} />
          </h1>
          <p className="mb-4 xl:w-3/4 text-gray-600 text-lg">
            {t('home.heroText')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <NavLink to="/chat">
              <Button className="inline-flex items-center py-3 mt-2 font-medium text-white transition duration-500 ease-in-out transform bg-transparent border rounded-lg bg-gray-900">
                {t('home.askChat')}
              </Button>
            </NavLink>
            <NavLink to="/recherche">
              <Button
                variant="secondary"
                className="inline-flex items-center py-3 mt-2 font-medium transition duration-500 ease-in-out transform bg-transparent border rounded-lg"
              >
                {t('home.advancedSearch')}
              </Button>
            </NavLink>
            <NavLink to="/codes">
              <Button
                variant="secondary"
                className="inline-flex items-center py-3 mt-2 font-medium transition duration-500 ease-in-out transform bg-transparent border rounded-lg"
              >
                {t('home.codes')}
              </Button>
            </NavLink>
          </div>
        </div>
      </div>
      <TypewriterEffect />
      <section className="relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <div className="py-24 md:py-36">
            <h1 className="mb-5 text-6xl Avenir font-semibold text-gray-900">
              {t('home.newsletter.title')}
            </h1>
            <h1 className="mb-9 text-2xl font-semibold text-gray-600">
              {t('home.newsletter.text')}
            </h1>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </section>
  );
}
