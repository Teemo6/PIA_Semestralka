import { DamageStateReturn } from '../../interfaces/DamageStateReturn.ts';
import { useTranslation } from 'react-i18next';
import React from 'react';

interface DamageRecordsAnonymousProps {
  damages: DamageStateReturn[]; // Define the prop type for `damages`
}

const DamageRecordsAnonymous: React.FC<DamageRecordsAnonymousProps> = ({ damages }: DamageRecordsAnonymousProps) => {
  const { t } = useTranslation();

  return (
    <table className="min-w-full bg-white">
      <thead>
        <tr>
          <th className="py-2 px-4 border-b text-center">{t('damages.id')}</th>
          <th className="py-2 px-4 border-b text-center">{t('damages.state')}</th>
        </tr>
      </thead>
      <tbody>
        {damages.map((damage: DamageStateReturn) => (
          <tr key={damage.id}>
            <td className="py-2 px-4 border-b text-center">{damage.id}</td>
            <td className="py-2 px-4 border-b text-center">
              {damage.state === 'STARTED' ? (
                <span className="font-bold text-yellow-500">{t('damages.stateStarted')}</span>
              ) : damage.state === 'PROCESSING' ? (
                <span className="font-bold text-blue-500">{t('damages.stateProcessing')}</span>
              ) : damage.state === 'APPROVED' ? (
                <span className="font-bold text-green-500">{t('damages.stateApproved')}</span>
              ) : damage.state === 'REJECTED' ? (
                <span className="font-bold text-red-500">{t('damages.stateRejected')}</span>
              ) : (
                damage.state
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default DamageRecordsAnonymous;
