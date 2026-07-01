import React, { useState } from 'react';
import { DamageStateReturn } from '../../interfaces/DamageStateReturn.ts';
import { FetchDamages, useDamages } from '../../hooks/useDamages.ts';
import { DamageReturn } from '../../interfaces/DamageReturn.ts';
import { useTranslation } from 'react-i18next';
import GeographicMap from './GeographicMap.tsx';
import { PointParser } from '../../util/PointParser.ts';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileLines, faLocationDot, faUser } from '@fortawesome/free-solid-svg-icons';
import DamageRecordsAnonymous from './DamageRecordsAnonymous.tsx';
import { DocumentReturn } from '../../interfaces/DocumentReturn.ts';
import { UserReturn } from '../../interfaces/UserReturn.ts';

const DamageRecords: React.FC = () => {
  const { t } = useTranslation();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedDescription, setSelectedDescription] = useState<string | null>(null);
  const [isDocumentPopupOpen, setIsDocumentPopupOpen] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState<DocumentReturn[]>([]);
  const [isProfilePopupOpen, setIsProfilePopupOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<UserReturn | null>(null);
  const fetch: FetchDamages = useDamages();

  const handleDocumentClick = (documents: DocumentReturn[]) => {
    setSelectedDocuments(documents);
    setIsDocumentPopupOpen(true);
  };

  const handleProfileClick = (user: UserReturn) => {
    setSelectedProfile(user);
    setIsProfilePopupOpen(true);
  };

  return (
    <div>
      <h2 className="text-center text-4xl font-bold my-10">{t('nav.damages')}</h2>
      {fetch.loading ? (
        <p>Loading...</p>
      ) : fetch.error ? (
        <p>Error: {fetch.error}</p>
      ) : fetch.damages[0] && (fetch.damages[0] as DamageReturn).insured !== undefined ? (
        <table className="min-w-full bg-white">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b text-center">{t('damages.id')}</th>
              <th className="py-2 px-4 border-b text-center">{t('damages.state')}</th>
              <th className="py-2 px-4 border-b text-center">{t('damages.insured')}</th>
              <th className="py-2 px-4 border-b text-center">{t('damages.impaired')}</th>
              <th className="py-2 px-4 border-b text-center">{t('damages.timestamp')}</th>
              <th className="py-2 px-4 border-b text-center">{t('damages.description')}</th>
              <th className="py-2 px-4 border-b text-center">{t('damages.location')}</th>
              <th className="py-2 px-4 border-b text-center">{t('damages.documents')}</th>
            </tr>
          </thead>
          <tbody>
            {(fetch.damages as DamageReturn[]).map((damage: DamageReturn) => (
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
                <td className="py-2 px-4 border-b text-center">
                  <a onClick={() => handleProfileClick(damage.insured)} className="cursor-pointer">
                    {damage.insured.firstName} {damage.insured.lastName} <FontAwesomeIcon icon={faUser} />
                  </a>
                </td>
                <td className="py-2 px-4 border-b text-center">
                  <a onClick={() => handleProfileClick(damage.impaired)} className="cursor-pointer">
                    {damage.impaired.firstName} {damage.impaired.lastName} <FontAwesomeIcon icon={faUser} />
                  </a>
                </td>
                <td className="py-2 px-4 border-b text-center">
                  {new Date(damage.timestamp).toLocaleString('cs-CZ', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                <td className="py-2 px-4 border-b text-center">{damage.description}</td>
                <td className="py-2 px-4 border-b text-center">
                  <button
                    onClick={() => {
                      setSelectedLocation(damage.location);
                      setSelectedDescription(damage.description);
                      setIsPopupOpen(true);
                    }}
                  >
                    <FontAwesomeIcon icon={faLocationDot} />
                  </button>
                </td>
                <td className="py-2 px-4 border-b text-center">
                  <FontAwesomeIcon icon={faFileLines} onClick={() => handleDocumentClick(damage.documents)} className="cursor-pointer" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <DamageRecordsAnonymous damages={fetch.damages as DamageStateReturn[]} />
      )}

      {(isPopupOpen || isDocumentPopupOpen || isProfilePopupOpen) && (
        <div className="flex justify-center items-center fixed inset-0 z-50 bg-black bg-opacity-50">
          {isPopupOpen && selectedLocation && (
            <div className="popup flex flex-col bg-white p-5 rounded shadow-lg w-120">
              <button
                className="btn bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm mb-4"
                onClick={(): void => setIsPopupOpen(false)}
              >
                {t('damages.closeMap')}
              </button>
              <GeographicMap position={PointParser.parsePoint(selectedLocation)} description={selectedDescription as string} />
            </div>
          )}
          {isDocumentPopupOpen && (
            <div className="popup flex flex-col bg-white p-5 rounded shadow-lg max-w-fit w-auto ml-4">
              <h3 className="text-lg font-bold mb-4">{t('damages.documents')}</h3>
              <ul className="list-disc pl-5 space-y-2">
                {selectedDocuments.map((doc, index) => (
                  <li key={index}>
                    <div className="font-bold">{doc.id}</div>
                    <div>{doc.description}</div>
                    <div>
                      {new Date(doc.timestamp).toLocaleString('cs-CZ', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <p className="text-sm text-gray-500">
                      {doc.state === 'REQUESTED' ? (
                        <div className="font-bold text-yellow-500">{t('damages.stateDocRequested')}</div>
                      ) : doc.state === 'UPLOADED' ? (
                        <div className="font-bold text-blue-500">{t('damages.stateDocUploaded')}</div>
                      ) : doc.state === 'REVOKED' ? (
                        <div className="font-bold text-purple-500">{t('damages.stateDocRevoked')}</div>
                      ) : doc.state === 'APPROVED' ? (
                        <div className="font-bold text-green-500">{t('damages.stateDocApproved')}</div>
                      ) : doc.state === 'REJECTED' ? (
                        <div className="font-bold text-red-500">{t('damages.stateDocRejected')}</div>
                      ) : (
                        doc.state
                      )}
                    </p>
                  </li>
                ))}
              </ul>
              <button
                className="btn bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm mt-4"
                onClick={(): void => setIsDocumentPopupOpen(false)}
              >
                {t('damages.closeDocuments')}
              </button>
            </div>
          )}
          {isProfilePopupOpen && (
            <div className="popup flex flex-col bg-white p-5 rounded shadow-lg max-w-fit w-auto ml-4">
              <h3 className="text-lg font-bold mb-4">{t('damages.profile')}</h3>
              <div>{selectedProfile!.id}</div>
              <div>
                {selectedProfile!.firstName} {selectedProfile!.lastName}
              </div>
              <div>{selectedProfile!.email}</div>
              <button
                className="btn bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm mt-4"
                onClick={(): void => setIsProfilePopupOpen(false)}
              >
                {t('damages.closeProfile')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DamageRecords;
