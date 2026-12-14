import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import { validateLogin } from '@/app/auth/authLogic';
import AuthLayout from '@/components/auth/AuthLayout.jsx';
import ErrorBanner from '@/components/auth/ErrorBanner.jsx';
import FormField from '@/components/auth/FormField.jsx';
import { Button } from '@/components/ui/button';

/** Page demandée avant la redirection vers la connexion (toujours une adresse interne). */
export function destinationAfterAuth(location) {
  const from = location.state?.from;
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
    ? from
    : '/chat';
}

function SignInPage() {
  const { t } = useTranslation();
  document.title = `${t('auth.signinTitle')} - Qanoun-AI`;
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiErrors, setApiErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to={destinationAfterAuth(location)} replace />;

  const update = (event) =>
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const errors = validateLogin(form);
    setFieldErrors(errors);
    setApiErrors([]);
    if (Object.keys(errors).length > 0) return;
    setLoading(true);
    try {
      await login(form);
      navigate(destinationAfterAuth(location), { replace: true });
    } catch (error) {
      setApiErrors(error.messages ?? ['auth.err.loginFailed']);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t('auth.signinTitle')}
      subtitle={t('auth.signinSubtitle')}
      footer={
        <>
          {t('auth.noAccount')}{' '}
          <Link to="/sign-up" state={location.state} className="font-medium text-blue-700 hover:underline">
            {t('auth.createAccount')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <ErrorBanner messages={apiErrors} />
        <FormField
          id="email"
          type="email"
          label="auth.email"
          autoComplete="email"
          value={form.email}
          onChange={update}
          error={fieldErrors.email}
        />
        <FormField
          id="password"
          type="password"
          label="auth.password"
          autoComplete="current-password"
          value={form.password}
          onChange={update}
          error={fieldErrors.password}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t('auth.signingIn') : t('auth.signinButton')}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default SignInPage;
