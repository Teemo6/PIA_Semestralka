import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import { FetchUsers, useUsers } from '../../hooks/useUsers.ts';
import { UserReturn } from '../../interfaces/UserReturn.ts';

const Users: React.FC = () => {
  const { t } = useTranslation();

  const fetch: FetchUsers = useUsers();

  return (
    <div>
      <h2 className="text-center text-4xl font-bold my-10">{t('nav.userList')}</h2>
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
            {fetch.user.map((user: UserReturn) => (
              <tr>
                <td className="py-2 px-4 border-b text-center align-middle">{user.id}</td>
                <td className="py-2 px-4 border-b text-center align-middle">{user.firstName}</td>
                <td className="py-2 px-4 border-b text-center align-middle">{user.lastName}</td>
                <td className="py-2 px-4 border-b text-center align-middle">{user.email}</td>
                <td className="py-2 px-4 border-b text-center align-middle">
                  {user.isInvestigator ? (
                    <FontAwesomeIcon icon={faCheck} style={{ color: 'green' }} />
                  ) : (
                    <FontAwesomeIcon icon={faTimes} style={{ color: 'red' }} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Users;
