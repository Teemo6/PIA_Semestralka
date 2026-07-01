import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const HeaderLoginAnonymous: React.FC = () => {
  const { t } = useTranslation();

  return (
    <>
      <Link to="/login" className="btn bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('signIn.login')}
      </Link>
      <Link to="/register" className="btn bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('signIn.register')}
      </Link>
    </>
  );
};

export default HeaderLoginAnonymous;
