import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import {
  PASSWORD_HINT,
  localize,
  ROLE_CITOYEN,
  ROLE_LAWYER,
  ROLE_OPTIONS,
  validateRegister,
} from '@/app/auth/authLogic';
import AuthLayout from '@/components/auth/AuthLayout.jsx';
import ErrorBanner from '@/components/auth/ErrorBanner.jsx';
import FormField from '@/components/auth/FormField.jsx';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/utils';
import { destinationAfterAuth } from '../signin/SignIn.jsx';

function SignUpPage() {
  const { t } = useTranslation();
  document.title = `${t('auth.signupTitle')} - Qanoun-AI`;
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    role: ROLE_CITOYEN,
    fullName: '',
    email: '',
    password: '',
    confirm: '',
    barNumber: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiErrors, setApiErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to={destinationAfterAuth(location)} replace />;

  const update = (event) =>
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const errors = validateRegister(form);
    setFieldErrors(errors);
    setApiErrors([]);
    if (Object.keys(errors).length > 0) return;
    setLoading(true);
    try {
      await register(form);
      navigate(destinationAfterAuth(location), { replace: true });
    } catch (error) {
      setApiErrors(error.messages ?? ['auth.err.registerFailed']);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t('auth.signupTitle')}
      subtitle={t('auth.signupSubtitle')}
      footer={
        <>
          {t('auth.alreadyRegistered')}{' '}
          <Link to="/sign-in" state={location.state} className="font-medium text-blue-700 hover:underline">
            {t('auth.signinLink')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <ErrorBanner messages={apiErrors} />

        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium leading-none">{t('auth.iAm')}</legend>
          <div role="radiogroup" aria-label={t('auth.profile')} className="grid grid-cols-2 gap-3 pt-1.5">
            {ROLE_OPTIONS.map((option) => {
              const selected = form.role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    setForm((previous) => ({ ...previous, role: option.value }))
                  }
                  className={cn(
                    'rounded-lg border p-3 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400',
                    selected
                      ? 'border-gray-900 bg-gray-900 text-white'
                      : 'border-gray-300 bg-white text-gray-900 hover:bg-gray-50',
                  )}
                >
                  <span className="block text-sm font-semibold">{t(option.labelKey)}</span>
                  <span
                    className={cn(
                      'mt-0.5 block text-xs',
                      selected ? 'text-gray-200' : 'text-gray-500',
                    )}
                  >
                    {t(option.descriptionKey)}
                  </span>
                </button>
              );
            })}
          </div>
          {fieldErrors.role && (
            <p className="text-xs text-red-600">{localize(t, fieldErrors.role)}</p>
          )}
        </fieldset>

        <FormField
          id="fullName"
          label="auth.fullName"
          autoComplete="name"
          value={form.fullName}
          onChange={update}
          error={fieldErrors.fullName}
        />
        <FormField
          id="email"
          type="email"
          label="auth.email"
          autoComplete="email"
          value={form.email}
          onChange={update}
          error={fieldErrors.email}
        />
        {form.role === ROLE_LAWYER && (
          <FormField
            id="barNumber"
            label="auth.barNumber"
            value={form.barNumber}
            onChange={update}
            error={fieldErrors.barNumber}
            hint="auth.barHint"
          />
        )}
        <FormField
          id="password"
          type="password"
          label="auth.password"
          autoComplete="new-password"
          value={form.password}
          onChange={update}
          error={fieldErrors.password}
          hint={PASSWORD_HINT}
        />
        <FormField
          id="confirm"
          type="password"
          label="auth.confirm"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update}
          error={fieldErrors.confirm}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t('auth.creating') : t('auth.createButton')}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default SignUpPage;
