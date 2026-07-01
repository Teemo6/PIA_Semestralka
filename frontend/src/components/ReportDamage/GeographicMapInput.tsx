import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useState } from 'react';

const GeographicMap = ({
                         position,
                         description,
                         onSelect,
                       }: {
  position: [number, number];
  description: string;
  onSelect: (newPosition: [number, number]) => void;
}) => {
  const [markerPosition, setMarkerPosition] = useState<[number, number]>(position);

  const MapEventHandler = () => {
    useMapEvents({
      click(e) {
        const newMarkerPosition: [number, number] = [e.latlng.lat, e.latlng.lng];
        setMarkerPosition(newMarkerPosition);
        onSelect(newMarkerPosition);
      },
    });

    return null;
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          borderRadius: '15px',
          overflow: 'hidden',
          border: '1px solid #ccc',
          width: '600px',
          height: '400px',
        }}
      >
        <MapContainer center={position} zoom={15} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={markerPosition}>
            <Popup>
              {description || `Selected Position: ${markerPosition[0].toFixed(4)}, ${markerPosition[1].toFixed(4)}`}
            </Popup>
          </Marker>
          <MapEventHandler />
        </MapContainer>
      </div>
    </div>
  );
};

export default GeographicMap;
