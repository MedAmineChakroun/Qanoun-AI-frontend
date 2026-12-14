import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogOutIcon } from 'lucide-react';
import { useAuth } from '@/app/auth/AuthContext.jsx';
import { initials, roleLabelKey } from '@/app/auth/authLogic';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/** Pastille avec les initiales ; menu avec le nom, le profil et « Se déconnecter ». */
export default function UserMenu() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t('nav.accountMenu')}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
        >
          {initials(user.fullName, user.email)}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="truncate text-sm font-semibold">{user.fullName || user.email}</p>
          <p className="truncate text-xs font-normal text-gray-500">{user.email}</p>
          {user.roles?.length > 0 && (
            <p className="text-xs font-normal text-gray-500">
              {user.roles
                .map((role) => (roleLabelKey(role) ? t(roleLabelKey(role)) : role))
                .join(', ')}
            </p>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout} className="cursor-pointer">
          <LogOutIcon className="me-2 h-4 w-4" />
          {t('nav.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
