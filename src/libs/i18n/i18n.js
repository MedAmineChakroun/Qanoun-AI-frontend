import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationFR from './locales/fr/translation.json';
import translationAR from './locales/ar/translation.json';

export const LANGUAGES = [
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
];
export const LANG_STORAGE_KEY = 'qanoun-lang';
const DEFAULT_LANG = 'fr';

function storedLanguage() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return LANGUAGES.some((language) => language.code === saved) ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

/** Langue et sens de lecture de la page (l'arabe se lit de droite à gauche). */
function applyToDocument(code) {
  const language = LANGUAGES.find((item) => item.code === code) ?? LANGUAGES[0];
  document.documentElement.lang = language.code;
  document.documentElement.dir = language.dir;
}

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: translationFR },
    ar: { translation: translationAR },
  },
  lng: storedLanguage(),
  fallbackLng: DEFAULT_LANG,
  supportedLngs: LANGUAGES.map((language) => language.code),
  initImmediate: false, // textes chargés tout de suite : pas d'écran vide au premier rendu
  react: { useSuspense: false },
  interpolation: { escapeValue: false },
});

applyToDocument(i18n.language);
i18n.on('languageChanged', (code) => {
  applyToDocument(code);
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, code);
  } catch {
    /* stockage indisponible : le choix vaut pour cette visite seulement */
  }
});

export default i18n;
