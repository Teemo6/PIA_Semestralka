import { useTranslation } from 'react-i18next';
import React from 'react';

const FooterBanner: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="flex justify-center items-center p-0.5 bg-gray-100 shadow w-full h-6">
      <p className="text-center text-gray-700 text-xs">{t('common.footer')}</p>
    </footer>
  );
};

export default FooterBanner;
