import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import { subscribeRequest } from '@/app/auth/authApi';
import { emailProblem, localize } from '@/app/auth/authLogic';
import { getFreshToken } from '@/app/authToken';
import ErrorBanner from '@/components/auth/ErrorBanner.jsx';

/**
 * Inscription à la newsletter. Connecté, l'adresse du compte est préremplie et l'abonnement
 * est relié au compte par le serveur ; un visiteur saisit simplement son adresse.
 */
export default function NewsletterForm() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const accountEmail = user?.email ?? '';
  const [email, setEmail] = useState(accountEmail);
  const [touched, setTouched] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [apiErrors, setApiErrors] = useState([]);
  const [result, setResult] = useState(null); // { email, alreadySubscribed }
  const [sending, setSending] = useState(false);

  // Connexion / déconnexion : on suit le compte tant que l'utilisateur n'a rien tapé.
  useEffect(() => {
    if (!touched) setEmail(accountEmail);
  }, [accountEmail, touched]);

  const onChange = (event) => {
    setTouched(true);
    setEmail(event.target.value);
    setResult(null);
    setFieldError('');
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const problem = emailProblem(email);
    setFieldError(problem);
    setApiErrors([]);
    setResult(null);
    if (problem) return;
    setSending(true);
    try {
      const token = await getFreshToken();
      const { alreadySubscribed } = await subscribeRequest(email, token);
      setResult({ email: email.trim(), alreadySubscribed });
    } catch (error) {
      setApiErrors(error.messages ?? ['auth.err.generic']);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex max-w-xl flex-col items-center gap-3">
      <div className="flex w-full flex-wrap items-start justify-center gap-2">
        <input
          value={email}
          onChange={onChange}
          placeholder={t('home.newsletter.placeholder')}
          aria-label={t('home.newsletter.aria')}
          aria-invalid={fieldError ? 'true' : undefined}
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          className="w-full rounded-md border border-gray-600 py-3 pe-2 ps-2 font-semibold text-gray-800 hover:border-gray-900 sm:w-80"
        />
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center rounded-lg border bg-gray-900 px-14 py-3 font-medium text-white transition duration-500 ease-in-out hover:bg-gray-700 disabled:opacity-60"
        >
          {sending ? t('home.newsletter.sending') : t('home.newsletter.button')}
        </button>
      </div>
      {fieldError && (
        <p role="alert" className="text-sm text-red-600">
          {localize(t, fieldError)}
        </p>
      )}
      {!fieldError && !result && accountEmail && email === accountEmail && (
        <p className="text-sm text-gray-500">{t('home.newsletter.accountHint')}</p>
      )}
      <div className="w-full">
        <ErrorBanner messages={apiErrors} />
      </div>
      {result && (
        <p role="status" className="text-sm font-medium text-green-700">
          {result.alreadySubscribed
            ? t('home.newsletter.already')
            : t('home.newsletter.success', { email: result.email })}
        </p>
      )}
    </form>
  );
}
