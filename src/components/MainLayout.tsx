'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { 
  Menu, 
  X, 
  Home, 
  LogOut, 
  Bug, 
  User, 
  Globe 
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname, Link } from '@/navigation';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const locale = useLocale();
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const authData = localStorage.getItem('vg-pre-auth');
    if (authData) {
      setUser(JSON.parse(authData));
    } else if (pathname !== '/') {
      router.push('/');
    }
  }, [pathname, router]);

  const handleLogout = () => {
    if (confirm(t('logout') + '?')) {
      localStorage.removeItem('vg-pre-auth');
      router.push('/');
    }
  };

  const reportBug = () => {
    const url = `http://gmo021.cansportsvg.com/ps/vg-report-issue/issue?username=${user?.empno}&name=${user?.name}&appurl=${window.location.href}&appname=vg-pl`;
    window.open(url, '_blank');
  };

  const handleLocaleChange = (newLocale: string) => {
    Cookies.set('NEXT_LOCALE', newLocale, { expires: 365, path: '/' });
    window.location.reload();
  };

  if (pathname === '/') return <>{children}</>;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Topbar */}
      <header className="bg-indigo-700 text-white shadow-md sticky top-0 z-50">
        <div className="px-4 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1 hover:bg-indigo-600 rounded transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-bold text-lg hidden sm:block">{t('pcc_entrance')}</span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-6">
            <div className="hidden md:flex items-center space-x-2 text-sm border-r border-indigo-500 pr-6">
              <Globe className="w-4 h-4" />
              <button 
                onClick={() => handleLocaleChange('vi')} 
                className={`hover:text-indigo-200 ${locale === 'vi' ? 'font-bold underline' : ''}`}
              >
                VI
              </button>
              <button 
                onClick={() => handleLocaleChange('cn')} 
                className={`hover:text-indigo-200 ${locale === 'cn' ? 'font-bold underline' : ''}`}
              >
                CN
              </button>
              <button 
                onClick={() => handleLocaleChange('en')} 
                className={`hover:text-indigo-200 ${locale === 'en' ? 'font-bold underline' : ''}`}
              >
                EN
              </button>
            </div>

            <div className="flex items-center space-x-2 text-sm">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">{t('hi')}: {user?.name}</span>
            </div>

            <button 
              onClick={handleLogout}
              className="flex items-center space-x-1 bg-white text-indigo-700 px-3 py-1 rounded text-sm font-medium hover:bg-indigo-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{t('logout')}</span>
            </button>
            
            <button onClick={reportBug} className="p-1 hover:text-red-300">
              <Bug className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {/* Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 w-64 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 overflow-hidden'}
        `}>
          <div className="p-4 flex items-center justify-between border-b lg:hidden">
            <span className="font-bold text-indigo-700">Menu</span>
            <button onClick={() => setIsSidebarOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>
          <nav className="p-4 space-y-2">
            <button 
              onClick={() => { router.push('/dashboard'); setIsSidebarOpen(false); }}
              className={`flex items-center space-x-3 w-full p-2 rounded transition-colors ${pathname === '/dashboard' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-gray-100 text-gray-700'}`}
            >
              <Home className="w-5 h-5" />
              <span>{t('dashboard')}</span>
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-3 w-full p-2 rounded text-red-600 hover:bg-red-50 transition-colors mt-auto"
            >
              <LogOut className="w-5 h-5" />
              <span>{t('logout')}</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t p-4 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span>© {new Date().getFullYear()} Developed by PS team</span>
          <button onClick={reportBug} className="text-red-500 hover:underline flex items-center space-x-1">
            <Bug className="w-4 h-4" />
            <span>Báo lỗi</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
