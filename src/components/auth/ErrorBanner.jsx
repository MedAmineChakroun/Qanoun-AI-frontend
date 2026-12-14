import { useTranslation } from 'react-i18next';
import { localize } from '@/app/auth/authLogic';

/** Erreurs renvoyées par l'API (une ou plusieurs lignes), traduites dans la langue choisie. */
export default function ErrorBanner({ messages }) {
  const { t } = useTranslation();
  if (!messages?.length) return null;
  const lines = messages.map((message) => localize(t, message));
  return (
    <div
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      {lines.length === 1 ? (
        lines[0]
      ) : (
        <ul className="list-disc space-y-0.5 ps-4">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
