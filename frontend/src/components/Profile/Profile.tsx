import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import { FetchMyUserInfo, useMyUserInfo } from '../../hooks/useMyUserInfo.ts';

const Profile: React.FC = () => {
  const { t } = useTranslation();

  const fetch: FetchMyUserInfo = useMyUserInfo();
  if (fetch.user) {
    localStorage.setItem('user', JSON.stringify(fetch.user));
  }

  return (
    <div>
      <h2 className="text-center text-4xl font-bold my-10">{t('nav.profile')}</h2>
      {fetch.loading ? (
        <p>Loading...</p>
      ) : fetch.error || !fetch.user ? (
        <p>Error: {fetch.error}</p>
      ) : (
        <table className="min-w-full bg-white">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b text-center">{t('users.id')}</th>
              <th className="py-2 px-4 border-b text-center">{t('users.firstName')}</th>
              <th className="py-2 px-4 border-b text-center">{t('users.lastName')}</th>
              <th className="py-2 px-4 border-b text-center">{t('users.email')}</th>
              <th className="py-2 px-4 border-b text-center">{t('users.isInvestigator')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-2 px-4 border-b text-center align-middle">{fetch.user.id}</td>
              <td className="py-2 px-4 border-b text-center align-middle">{fetch.user.firstName}</td>
              <td className="py-2 px-4 border-b text-center align-middle">{fetch.user.lastName}</td>
              <td className="py-2 px-4 border-b text-center align-middle">{fetch.user.email}</td>
              <td className="py-2 px-4 border-b text-center align-middle">
                {fetch.user.isInvestigator ? (
                  <FontAwesomeIcon icon={faCheck} style={{ color: 'green' }} />
                ) : (
                  <FontAwesomeIcon icon={faTimes} style={{ color: 'red' }} />
                )}
              </td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Profile;
