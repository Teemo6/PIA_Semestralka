import React from 'react';
import { useTranslation } from 'react-i18next';

const HeaderLoginAuthorized: React.FC = () => {
  const { t } = useTranslation();

  const handleLogout: () => void = (): void => {
    const confirm: boolean = window.confirm(t('signIn.logoutMsg'));
    if (confirm) {
      localStorage.removeItem('access_token');
      window.location.href = '/';
    }
  };

  return (
    <>
      <button className="btn bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm" onClick={handleLogout}>
        {t('signIn.logout')}
      </button>
    </>
  );
};

export default HeaderLoginAuthorized;
