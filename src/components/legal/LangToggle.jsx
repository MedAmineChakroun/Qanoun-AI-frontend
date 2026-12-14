import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '@/libs/i18n/i18n.js';
import { cn } from '@/utils.js';

const STORAGE_KEY = 'qanoun-legal-lang';
const OPTIONS = [
  { value: 'fr', label: 'Français' },
  { value: 'ar', label: 'العربية' },
  { value: 'both', label: 'FR + AR' },
];

/** Langue d'affichage des articles ("fr", "ar" ou "both"), mémorisée dans le navigateur. */
export function useLegalLang() {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (OPTIONS.some((option) => option.value === saved)) return saved;
    } catch {
      /* stockage indisponible */
    }
    // premier passage : les articles s'affichent dans la langue de l'interface
    return i18n.language === 'ar' ? 'ar' : 'fr';
  });

  const setLang = (value) => {
    setLangState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* stockage indisponible : on garde la valeur en mémoire */
    }
  };

  return [lang, setLang];
}

export default function LangToggle({ lang, onChange }) {
  const { t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t('legal.langAria')}
      className="inline-flex rounded-lg border border-gray-300 bg-white p-1"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={lang === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded-md px-3 py-1 text-sm font-medium transition-colors',
            lang === option.value
              ? 'bg-gray-900 text-white'
              : 'text-gray-600 hover:bg-gray-100',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
