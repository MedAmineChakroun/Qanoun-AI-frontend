import LanguageSwitch from '@/components/LanguageSwitch.jsx';
import ThemeToggle from '@/components/ThemeToggle.jsx';
import UserMenu from '@/components/auth/UserMenu.jsx';

function NavChat() {
  return (
    <div className="absolute top-4 right-4 flex items-center space-x-2">
      <LanguageSwitch />
      <ThemeToggle />
      <UserMenu />
    </div>
  );
}

export default NavChat;
