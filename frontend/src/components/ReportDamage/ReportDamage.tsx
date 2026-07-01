import React, { useState } from 'react';
import { DamageReport } from '../../interfaces/DamageReport.ts';
import { ApiConnection } from '../../api/ApiConnection.ts';
import GeographicMapInput from './GeographicMapInput.tsx';
import { PointParser } from '../../util/PointParser.ts';
import { useTranslation } from 'react-i18next';
import { faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const ReportDamage: React.FC = () => {
  const { t } = useTranslation();

  const [formData, setFormData] = useState<DamageReport>({
    impairedId: '',
    timestamp: new Date(),
    location: 'Point(49.74747 13.37759)',
    description: '',
  });
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [selectedDescription, setSelectedDescription] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    try {
      ApiConnection.defaults.headers.common['Authorization'] = localStorage.getItem('access_token');
      await ApiConnection.post('/damages', formData);
      alert('Success: Damage reported');
    } catch (error) {
      alert('Failed to submit damage report');
    }
  };

  const openMapPopup: () => void = (): void => setIsPopupOpen(true);

  const handleLocationSelect = (location: [number, number], description: string) => {
    const locationString = `Point(${location[0].toFixed(6)} ${location[1].toFixed(6)})`;
    setFormData({
      ...formData,
      location: locationString,
    });
    setSelectedDescription(description);
    setIsPopupOpen(false);
  };

  return (
    <div className="container mx-auto mt-10 max-w-md">
      <h2 className="text-2xl font-bold mb-4">{t('report.title')}</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700">{t('report.impaired')}</label>
          <input
            type="text"
            name="impairedId"
            value={formData.impairedId}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">{t('report.timestamp')}</label>
          <input
            type="datetime-local"
            name="timestamp"
            value={formData.timestamp ? new Date(formData.timestamp).toISOString().slice(0, 16) : ""}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">{t('report.location')}</label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter location or select on map"
              className="flex-grow px-3 py-2 border rounded"
            />
            <button
              type="button"
              onClick={openMapPopup}
              className="bg-gray-200 text-gray-800 py-2 px-4 rounded"
            >
              <FontAwesomeIcon icon={faLocationDot} />
            </button>
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">{t('report.description')}</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded"
            required
          />
        </div>
        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded">
          {t('common.submit')}
        </button>
      </form>

      {isPopupOpen && (
        <div className="flex justify-center items-center fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="popup flex flex-col bg-white p-5 rounded shadow-lg w-120">
            <button
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm mb-4"
              onClick={(): void => setIsPopupOpen(false)}
            >
              {t('damages.closeMap')}
            </button>
            <GeographicMapInput
              position={PointParser.parsePoint(formData.location)}
              description={selectedDescription || ''}
              onSelect={(newPosition: [number, number]): void => {
                const [lat, lng] = newPosition;
                handleLocationSelect([lat, lng], `${t('damages.selectedPosition')}: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportDamage;
