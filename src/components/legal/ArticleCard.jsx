import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils.js';

function StatutBadge({ statut, date }) {
  const { t } = useTranslation();
  const abroge = statut === 'abroge';
  return (
    <span
      className={cn(
        'rounded-full px-3 py-1 text-xs font-semibold',
        abroge ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800',
      )}
    >
      {abroge ? t('legal.repealed') : t('legal.inForce')}
      {date ? ` · ${date}` : ''}
    </span>
  );
}

/** Un article de loi : hiérarchie, statut, texte français et/ou arabe (lu de droite à gauche), source. */
export default function ArticleCard({ article, lang = 'fr', showCodeLink = true }) {
  const { t } = useTranslation();
  const hierarchy = [article.livre, article.titre, article.chapitre]
    .filter(Boolean)
    .join(' › ');
  const showFr = lang === 'fr' || lang === 'both';
  const showAr = lang === 'ar' || lang === 'both';

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {showCodeLink ? (
              <Link to={`/codes/${article.slug}`} className="hover:underline">
                {article.code}
              </Link>
            ) : (
              article.code
            )}
            {' · '}
            {t('legal.article', { num: article.article_num })}
          </h3>
          {hierarchy && <p className="mt-1 text-sm text-gray-500">{hierarchy}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {article.exemple && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {t('legal.example')}
            </span>
          )}
          <StatutBadge statut={article.statut} date={article.date_vigueur} />
        </div>
      </header>

      <div className={cn('mt-4 grid gap-4', showFr && showAr && 'md:grid-cols-2')}>
        {showFr && (
          <p lang="fr" dir="ltr" className="whitespace-pre-line text-left leading-relaxed text-gray-800">
            {article.texte_fr || (
              <span className="italic text-gray-400">
                Texte français non disponible.
              </span>
            )}
          </p>
        )}
        {showAr && (
          <p
            lang="ar"
            dir="rtl"
            className="legal-ar whitespace-pre-line text-right text-gray-800"
          >
            {article.texte_ar || (
              <span className="italic text-gray-400">
                النص العربي غير متوفر.
              </span>
            )}
          </p>
        )}
      </div>

      {article.source_url && (
        <footer className="mt-4 text-sm">
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 hover:underline"
          >
            {t('legal.source')}
          </a>
        </footer>
      )}
    </article>
  );
}
