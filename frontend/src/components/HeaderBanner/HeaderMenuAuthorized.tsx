import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const HeaderMenuAuthorized: React.FC = () => {
  const { t } = useTranslation();

  return (
    <>
      <Link to="/" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.main')}
      </Link>
      <Link to="/damages" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.damages')}
      </Link>
      <Link to="/report" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.reportDamages')}
      </Link>
      <Link to="/profile" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.profile')}
      </Link>
      <Link to="/users" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.userList')}
      </Link>
      <Link to="/chat" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.chat')}
      </Link>
      <Link to="/investigator-chat" className="btn bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-sm">
        {t('nav.chatInvestigator')}
      </Link>
    </>
  );
};

export default HeaderMenuAuthorized;
