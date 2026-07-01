import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';

const GeographicMap = ({ position, description }: { position: [number, number]; description: string }) => {
  const markerRef = useRef(null);

  const UpdateMapView = () => {
    const map = useMap();
    useEffect(() => {
      map.setView(position, 15);
    }, [position, map]);

    return null;
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ borderRadius: '15px', overflow: 'hidden', border: '1px solid #ccc', width: '600px', height: '400px' }}>
        <MapContainer center={position} zoom={15} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker ref={markerRef} position={position}>
            <Popup>{description}</Popup>
          </Marker>
          <UpdateMapView />
        </MapContainer>
      </div>
    </div>
  );
};

export default GeographicMap;
