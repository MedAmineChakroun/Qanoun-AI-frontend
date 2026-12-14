import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LegalNav from '@/components/legal/LegalNav.jsx';
import ArticleCard from '@/components/legal/ArticleCard.jsx';
import DataNotice from '@/components/legal/DataNotice.jsx';
import LangToggle, { useLegalLang } from '@/components/legal/LangToggle.jsx';
import useArticles from '@/data/useArticles.js';
import { listCodes, searchArticles } from '@/data/legalSearch.js';

const PAGE_SIZE = 20;
const SELECT_CLASS =
  'h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800';

export default function Search() {
  const { t } = useTranslation();
  document.title = `${t('legal.search.title')} - Qanoun-AI`;
  const [params, setParams] = useSearchParams();
  const { articles, loading, error } = useArticles();
  const [lang, setLang] = useLegalLang();

  const urlQuery = params.get('q') ?? '';
  const code = params.get('code') ?? '';
  const statut = params.get('statut') ?? '';
  const [text, setText] = useState(urlQuery);
  const [limit, setLimit] = useState(PAGE_SIZE);

  // Un lien du type /recherche?q=… (ou un changement de l'URL) met à jour le champ.
  useEffect(() => {
    setText(urlQuery);
    setLimit(PAGE_SIZE);
  }, [urlQuery]);

  const codes = useMemo(() => listCodes(articles), [articles]);
  const results = useMemo(
    () => searchArticles(articles, { q: text, code, statut }),
    [articles, text, code, statut],
  );

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setLimit(PAGE_SIZE);
  };

  const onSubmit = (event) => {
    event.preventDefault();
    updateParam('q', text.trim());
  };

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-gray-900">
      <LegalNav />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-3xl font-semibold">{t('legal.search.title')}</h1>
          <p className="mt-1 text-gray-600">
            {t('legal.search.subtitle')}
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={t('legal.search.placeholder')}
              aria-label={t('legal.search.aria')}
              className="h-10 min-w-[16rem] flex-1 rounded-md border border-gray-300 bg-white px-3 text-sm"
            />
            <button
              type="submit"
              className="h-10 rounded-md bg-gray-900 px-5 text-sm font-medium text-white hover:bg-gray-700"
            >
              {t('legal.search.button')}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={code}
              onChange={(event) => updateParam('code', event.target.value)}
              aria-label={t('legal.search.filterCode')}
              className={SELECT_CLASS}
            >
              <option value="">{t('legal.search.allCodes')}</option>
              {codes.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.code}
                </option>
              ))}
            </select>
            <select
              value={statut}
              onChange={(event) => updateParam('statut', event.target.value)}
              aria-label={t('legal.search.filterStatus')}
              className={SELECT_CLASS}
            >
              <option value="">{t('legal.search.allStatuses')}</option>
              <option value="en_vigueur">{t('legal.inForce')}</option>
              <option value="abroge">{t('legal.repealed')}</option>
            </select>
            <LangToggle lang={lang} onChange={setLang} />
          </div>
        </form>

        <DataNotice loading={loading} error={error} articles={articles} />

        {!loading && !error && (
          <section aria-live="polite" className="space-y-4">
            <p className="text-sm text-gray-600">
              {t('legal.search.results', { n: results.length })}
            </p>
            {results.slice(0, limit).map((article) => (
              <ArticleCard key={article.id} article={article} lang={lang} />
            ))}
            {results.length === 0 && (
              <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
                {t('legal.search.noResults')}
              </p>
            )}
            {results.length > limit && (
              <button
                type="button"
                onClick={() => setLimit(limit + PAGE_SIZE)}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                {t('legal.search.more')}
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
