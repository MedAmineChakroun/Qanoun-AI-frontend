import { Trans, useTranslation } from 'react-i18next';

/** Bandeau d'état du chargement des données (erreur, ou données de démonstration). */
export default function DataNotice({ loading, error, articles }) {
  const { t } = useTranslation();
  if (loading) {
    return <p className="text-gray-500">{t('legal.data.loading')}</p>;
  }
  if (error) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        <Trans
          i18nKey="legal.data.error"
          values={{ message: error.message }}
          components={{ code: <code dir="ltr" /> }}
        />
      </p>
    );
  }
  if (articles.some((article) => article.exemple)) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <Trans i18nKey="legal.data.demo" components={{ code: <code dir="ltr" /> }} />
      </p>
    );
  }
  return null;
}
