import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const HeaderMenuAnonymous: React.FC = () => {
  const { t } = useTranslation();

  return (
    <>
      <Link to="/" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.main')}
      </Link>
      <Link to="/damages" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.damages')}
      </Link>
    </>
  );
};

export default HeaderMenuAnonymous;
