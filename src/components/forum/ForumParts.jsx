import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { excerpt, formatDate } from '@/app/forum/forumLogic';

export function CategoryBadge({ category }) {
  const { t } = useTranslation();
  return (
    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
      {t(`forum.category.${category}`)}
    </span>
  );
}

export function AnswerStatus({ count }) {
  const { t } = useTranslation();
  return count > 0 ? (
    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
      {t('forum.answersCount', { n: count })}
    </span>
  ) : (
    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
      {t('forum.unanswered')}
    </span>
  );
}

/** « Par Nom · 14 déc. 2026 » dans la langue de l'interface. */
export function ByLine({ name, createdAt }) {
  const { t, i18n } = useTranslation();
  return (
    <span className="text-sm text-gray-500">
      {t('forum.by', { name: name || '—', date: formatDate(createdAt, i18n.language) })}
    </span>
  );
}

export function QuestionCard({ question }) {
  return (
    <Link
      to={`/forum/${encodeURIComponent(question.id)}`}
      className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-400 hover:shadow"
    >
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge category={question.category} />
        <AnswerStatus count={question.answersCount} />
      </div>
      <h2 dir="auto" className="mt-3 text-lg font-semibold text-gray-900">
        {question.title}
      </h2>
      <p dir="auto" className="mt-1 text-sm text-gray-600">
        {excerpt(question.body)}
      </p>
      <div className="mt-3">
        <ByLine name={question.authorName} createdAt={question.createdAt} />
      </div>
    </Link>
  );
}
