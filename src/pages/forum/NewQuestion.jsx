import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import { localize } from '@/app/auth/authLogic';
import { getFreshToken } from '@/app/authToken';
import { createQuestion } from '@/app/forum/forumApi';
import {
  BODY_MAX,
  CATEGORIES,
  TITLE_MAX,
  canAsk,
  validateQuestion,
} from '@/app/forum/forumLogic';
import ErrorBanner from '@/components/auth/ErrorBanner.jsx';
import FormField from '@/components/auth/FormField.jsx';
import LegalNav from '@/components/legal/LegalNav.jsx';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export default function NewQuestion() {
  const { t } = useTranslation();
  document.title = `${t('forum.new.title')} - Qanoun-AI`;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', category: '', body: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiErrors, setApiErrors] = useState([]);
  const [sending, setSending] = useState(false);

  const update = (event) =>
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const errors = validateQuestion(form);
    setFieldErrors(errors);
    setApiErrors([]);
    if (Object.keys(errors).length > 0) return;
    setSending(true);
    try {
      const created = await createQuestion(form, await getFreshToken());
      navigate(`/forum/${encodeURIComponent(created.id)}`, { replace: true });
    } catch (error) {
      setApiErrors(error.messages ?? ['auth.err.generic']);
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-gray-900">
      <LegalNav />
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <Link to="/forum" className="text-sm text-blue-700 hover:underline">
          {t('forum.backToForum')}
        </Link>

        {!canAsk(user) ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-amber-900">
            {t('forum.new.onlyCitizen')}
          </p>
        ) : (
          <>
            <div>
              <h1 className="text-3xl font-semibold">{t('forum.new.title')}</h1>
              <p className="mt-1 text-gray-600">{t('forum.new.subtitle')}</p>
            </div>
            <form
              onSubmit={submit}
              noValidate
              className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <ErrorBanner messages={apiErrors} />
              <FormField
                id="title"
                label="forum.new.qTitle"
                hint="forum.new.qTitleHint"
                maxLength={TITLE_MAX + 50}
                dir="auto"
                value={form.title}
                onChange={update}
                error={fieldErrors.title}
              />
              <div className="space-y-1.5">
                <Label htmlFor="category">{t('forum.new.qCategory')}</Label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={update}
                  aria-invalid={fieldErrors.category ? 'true' : undefined}
                  className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800"
                >
                  <option value="">—</option>
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {t(`forum.category.${item}`)}
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <p className="text-xs text-red-600">{localize(t, fieldErrors.category)}</p>
                )}
              </div>
              <FormField
                id="body"
                multiline
                label="forum.new.qBody"
                hint="forum.new.qBodyHint"
                maxLength={BODY_MAX + 500}
                dir="auto"
                value={form.body}
                onChange={update}
                error={fieldErrors.body}
              />
              <Button type="submit" disabled={sending}>
                {sending ? t('forum.new.submitting') : t('forum.new.submit')}
              </Button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
