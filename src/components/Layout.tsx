import { useAuth } from '../lib/auth';
import { useRouter } from '../lib/router';
import { Search, User, LogOut, Shield, Menu, X, BookmarkPlus } from 'lucide-react';
import { useState } from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const { navigate, path } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (p: string) => path === p;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <Shield className="w-8 h-8 text-blue-600" />
                <span className="text-xl font-bold text-slate-900 tracking-tight">
                  КонтрАгент
                </span>
              </button>

              {user && (
                <nav className="hidden md:flex items-center gap-1">
                  <NavLink
                    active={isActive('/')}
                    onClick={() => navigate('/')}
                    icon={<Search className="w-4 h-4" />}
                  >
                    Проверка
                  </NavLink>
                  <NavLink
                    active={isActive('/saved')}
                    onClick={() => navigate('/saved')}
                    icon={<BookmarkPlus className="w-4 h-4" />}
                  >
                    Избранное
                  </NavLink>
                </nav>
              )}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-700 truncate max-w-[200px]">
                      {user.email}
                    </span>
                  </div>
                  <button
                    onClick={signOut}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Выйти
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate('/login')}
                    className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    Войти
                  </button>
                  <button
                    onClick={() => navigate('/register')}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    Регистрация
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-4 py-3 space-y-1">
              {user ? (
                <>
                  <MobileNavLink onClick={() => { navigate('/'); setMobileMenuOpen(false); }} icon={<Search className="w-4 h-4" />}>
                    Проверка
                  </MobileNavLink>
                  <MobileNavLink onClick={() => { navigate('/saved'); setMobileMenuOpen(false); }} icon={<BookmarkPlus className="w-4 h-4" />}>
                    Избранное
                  </MobileNavLink>
                  <div className="pt-2 border-t border-slate-100">
                    <div className="px-3 py-2 text-sm text-slate-500">{user.email}</div>
                    <MobileNavLink onClick={() => { signOut(); setMobileMenuOpen(false); }} icon={<LogOut className="w-4 h-4" />}>
                      Выйти
                    </MobileNavLink>
                  </div>
                </>
              ) : (
                <>
                  <MobileNavLink onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} icon={<User className="w-4 h-4" />}>
                    Войти
                  </MobileNavLink>
                  <MobileNavLink onClick={() => { navigate('/register'); setMobileMenuOpen(false); }} icon={<User className="w-4 h-4" />}>
                    Регистрация
                  </MobileNavLink>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Shield className="w-4 h-4 text-blue-500" />
              <span>КонтрАгент — проверка контрагентов</span>
            </div>
            <div className="text-sm text-slate-400">
              Данные предоставлены сервисом DaData.ru
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavLink({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
        active
          ? 'text-blue-600 bg-blue-50'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function MobileNavLink({
  onClick,
  icon,
  children,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
    >
      {icon}
      {children}
    </button>
  );
}
