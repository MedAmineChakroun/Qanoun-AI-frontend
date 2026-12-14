import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import { localize } from '@/app/auth/authLogic';
import { fetchQuestions } from '@/app/forum/forumApi';
import { CATEGORIES, canAnswer, canAsk, filterQuestions } from '@/app/forum/forumLogic';
import useAsync from '@/app/forum/useAsync';
import LegalNav from '@/components/legal/LegalNav.jsx';
import { QuestionCard } from '@/components/forum/ForumParts.jsx';

const PAGE_SIZE = 20;
const FIELD = 'h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800';

export default function Forum() {
  const { t } = useTranslation();
  document.title = `${t('forum.title')} - Qanoun-AI`;
  const { user, isAuthenticated } = useAuth();
  const { data, loading, error } = useAsync(fetchQuestions);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [unansweredOnly, setUnansweredOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const results = useMemo(
    () => filterQuestions(data ?? [], { q, category, unansweredOnly }),
    [data, q, category, unansweredOnly],
  );

  const resetLimit = (setter) => (value) => {
    setter(value);
    setLimit(PAGE_SIZE);
  };

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-gray-900">
      <LegalNav />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div>
            <h1 className="text-3xl font-semibold">{t('forum.title')}</h1>
            <p className="mt-1 text-gray-600">{t('forum.subtitle')}</p>
          </div>
          {canAsk(user) && (
            <Link
              to="/forum/nouvelle"
              className="rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
            >
              {t('forum.ask')}
            </Link>
          )}
        </div>

        {!isAuthenticated && (
          <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700">
            {t('forum.loginToAsk')}{' '}
            <Link
              to="/sign-in"
              state={{ from: '/forum/nouvelle' }}
              className="font-medium text-blue-700 hover:underline"
            >
              {t('nav.login')}
            </Link>
          </p>
        )}
        {canAnswer(user) && (
          <p className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
            {t('forum.lawyerNote')}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={q}
            onChange={(event) => resetLimit(setQ)(event.target.value)}
            placeholder={t('forum.searchPlaceholder')}
            aria-label={t('forum.searchPlaceholder')}
            className={`${FIELD} min-w-[14rem] flex-1`}
          />
          <select
            value={category}
            onChange={(event) => resetLimit(setCategory)(event.target.value)}
            aria-label={t('forum.filterCategory')}
            className={FIELD}
          >
            <option value="">{t('forum.allCategories')}</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {t(`forum.category.${item}`)}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={unansweredOnly}
              onChange={(event) => resetLimit(setUnansweredOnly)(event.target.checked)}
            />
            {t('forum.unansweredOnly')}
          </label>
        </div>

        {loading && <p className="text-gray-500">{t('forum.loading')}</p>}
        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {t('forum.loadFailed')} {localize(t, error.message)}
          </p>
        )}

        {!loading && !error && (
          <section aria-live="polite" className="space-y-4">
            <p className="text-sm text-gray-600">{t('forum.count', { n: results.length })}</p>
            {results.slice(0, limit).map((question) => (
              <QuestionCard key={question.id} question={question} />
            ))}
            {results.length === 0 && (
              <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
                {(data ?? []).length === 0 ? t('forum.none') : t('forum.noMatch')}
              </p>
            )}
            {results.length > limit && (
              <button
                type="button"
                onClick={() => setLimit(limit + PAGE_SIZE)}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                {t('forum.more')}
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
