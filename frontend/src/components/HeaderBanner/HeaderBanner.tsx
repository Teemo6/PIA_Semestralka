import { useTranslation } from 'react-i18next';
import React, { useEffect } from 'react';
import HeaderLoginAnonymous from './HeaderLoginAnonymous.tsx';
import HeaderLoginAuthorized from './HeaderLoginAuthorized.tsx';
import HeaderMenuAuthorized from './HeaderMenuAuthorized.tsx';
import HeaderMenuAnonymous from './HeaderMenuAnonymous.tsx';

const HeaderBanner: React.FC = () => {
  const { t, i18n } = useTranslation();

  const switchLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  useEffect((): void => {
    document.title = t('common.title');

    const urlParams = new URLSearchParams(window.location.search);
    const token: string | null = urlParams.get('access_token');
    if (token) {
      localStorage.setItem('access_token', `Bearer ${token}`);
      window.location.href = '/profile';
    }
  }, [t]);

  return (
    <header className="flex flex-col items-center p-2 bg-gray-100 shadow w-full h-12">
      <div className="flex gap-2 absolute left-2 top-2">
        <button
          className="btn bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded text-sm"
          onClick={() => switchLanguage(i18n.language === 'cs' ? 'en' : 'cs')}
        >
          {i18n.language === 'cs' ? 'Česky' : 'English'}
        </button>
      </div>
      <div className="flex gap-2 absolute left-1/2 transform -translate-x-1/2 top-2">
        {localStorage.getItem('access_token') ? <HeaderMenuAuthorized /> : <HeaderMenuAnonymous />}
      </div>
      <div className="flex gap-2 absolute right-2 top-2">
        {localStorage.getItem('access_token') ? <HeaderLoginAuthorized /> : <HeaderLoginAnonymous />}
      </div>
    </header>
  );
};

export default HeaderBanner;
