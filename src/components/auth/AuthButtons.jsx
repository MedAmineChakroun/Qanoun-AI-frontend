import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import { Button } from '@/components/ui/button';
import UserMenu from './UserMenu.jsx';

/** « Connexion » et « Inscription » pour un visiteur ; le menu du compte pour un utilisateur connecté. */
export default function AuthButtons({ size = 'default' }) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <UserMenu />;
  return (
    <div className="flex items-center gap-2">
      <Button asChild size={size} variant="outline">
        <Link to="/sign-in">{t('nav.login')}</Link>
      </Button>
      <Button asChild size={size}>
        <Link to="/sign-up">{t('nav.signup')}</Link>
      </Button>
    </div>
  );
}
