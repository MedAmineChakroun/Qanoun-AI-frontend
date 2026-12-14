import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LegalNav from '@/components/legal/LegalNav.jsx';
import ArticleCard from '@/components/legal/ArticleCard.jsx';
import DataNotice from '@/components/legal/DataNotice.jsx';
import LangToggle, { useLegalLang } from '@/components/legal/LangToggle.jsx';
import useArticles from '@/data/useArticles.js';
import { groupByHierarchy, searchArticles } from '@/data/legalSearch.js';

export default function CodeDetail() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const { articles, loading, error } = useArticles();
  const [lang, setLang] = useLegalLang();
  const [filter, setFilter] = useState('');

  const codeArticles = useMemo(
    () => articles.filter((article) => article.slug === slug),
    [articles, slug],
  );
  const codeName = codeArticles[0]?.code ?? '';
  document.title = `${codeName || t('legal.detail.defaultTitle')} - Qanoun-AI`;

  const groups = useMemo(
    () => groupByHierarchy(searchArticles(codeArticles, { q: filter })),
    [codeArticles, filter],
  );
  const shown = groups.reduce((sum, group) => sum + group.articles.length, 0);

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-gray-900">
      <LegalNav />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <Link to="/codes" className="text-sm text-blue-700 hover:underline">
          {t('legal.detail.back')}
        </Link>

        <DataNotice loading={loading} error={error} articles={articles} />

        {!loading && !error && codeArticles.length === 0 && (
          <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
            {t('legal.detail.notFound')}{' '}
            <Link to="/codes" className="text-blue-700 hover:underline">
              {t('legal.detail.codeList')}
            </Link>
          </p>
        )}

        {codeArticles.length > 0 && (
          <>
            <div>
              <h1 className="text-3xl font-semibold">{codeName}</h1>
              <p className="mt-1 text-gray-600">
                {t('legal.codes.count', { n: codeArticles.length })}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder={t('legal.detail.filterPlaceholder')}
                aria-label={t('legal.detail.filterAria')}
                className="h-10 min-w-[16rem] flex-1 rounded-md border border-gray-300 bg-white px-3 text-sm"
              />
              <LangToggle lang={lang} onChange={setLang} />
            </div>

            {groups.map((group) => (
              <section key={group.label || 'sans-titre'} className="space-y-3">
                {group.label && (
                  <h2 className="text-xl font-semibold text-gray-800">{group.label}</h2>
                )}
                {group.articles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    lang={lang}
                    showCodeLink={false}
                  />
                ))}
              </section>
            ))}
            {shown === 0 && (
              <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
                {t('legal.detail.noMatch')}
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
