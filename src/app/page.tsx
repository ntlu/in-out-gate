'use client';

import { useState } from 'react';
import { globalUserApi } from '@/lib/api';
import { LogIn, AlertCircle } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/navigation';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setIsLoading(true);
    setFailed(false);

    try {
      const res = await globalUserApi.login({ username, password });
      if (res.status === 200) {
        const data = res.data;
        if (data !== 'wrong') {
          const apps = JSON.parse(data.app_roles);
          const userRole = apps.find((x: any) => x.app === 'vg-pre')?.role;

          if (userRole === 'admin') {
            localStorage.setItem('vg-pre-auth', JSON.stringify({
              username: data.username,
              dept: data.dept,
              empno: data.empno,
              name: data.name,
              role: userRole,
            }));

            router.push('/dashboard');
          } else {
            alert(t('failed_msg'));
          }
        } else {
          setFailed(true);
        }
      }
    } catch (error) {
      console.error(error);
      alert(t('failed_msg'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocaleChange = (newLocale: string) => {
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden">
        {/* Error Alert */}
        {failed && (
          <div className="bg-orange-600 text-white p-4 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 mt-0.5" />
            <div>
              <p className="font-medium">{t('failed_msg')}</p>
              <p className="text-sm mt-1">
                {t('if_forgot')}{' '}
                <a href="http://gmo021.cansportsvg.com/s/reset-pw" target="_blank" className="underline font-bold">
                  {t('click_here')}
                </a>
              </p>
            </div>
            <button onClick={() => setFailed(false)} className="ml-auto">×</button>
          </div>
        )}

        <div className="bg-indigo-700 p-4 text-white font-bold text-center uppercase tracking-wide">
          {t('login')}
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('username')}</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('password')}</label>
              <input
                type="password"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-between text-sm text-indigo-600">
            <a href="http://gmo021.cansportsvg.com/s/reset-pw" target="_blank" className="hover:underline">
              {t('forgot_password')}
            </a>
            <a href="http://gmo021.cansportsvg.com/s/create-account" target="_blank" className="hover:underline">
              {t('register_account')}
            </a>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center space-x-4 mb-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="lang" 
                  value="en" 
                  checked={locale === 'en'} 
                  onChange={() => handleLocaleChange('en')} 
                  className="text-indigo-600" 
                />
                <span className="text-sm">English</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="lang" 
                  value="cn" 
                  checked={locale === 'cn'} 
                  onChange={() => handleLocaleChange('cn')} 
                  className="text-indigo-600" 
                />
                <span className="text-sm">中文</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="lang" 
                  value="vi" 
                  checked={locale === 'vi'} 
                  onChange={() => handleLocaleChange('vi')} 
                  className="text-indigo-600" 
                />
                <span className="text-sm">Tiếng Việt</span>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center space-x-2 bg-indigo-700 hover:bg-indigo-800 text-white px-6 py-2 rounded-md transition duration-200 disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    <span>{t('login')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
