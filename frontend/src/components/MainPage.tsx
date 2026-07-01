import React from 'react';
import { useTranslation } from 'react-i18next';

const MainPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto mt-10 max-w-md text-center">
      <img src="/favicon.ico" alt="Logo" className="mx-auto mb-4" style={{ width: '25%' }} />
      <h1 className="text-2xl font-bold mb-2">{t('main.title')}</h1>
      <p className="text-gray-700">{t('main.text')}</p>
    </div>
  );
};

export default MainPage;
