
import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { Icon, LatLngTuple } from 'leaflet';
import { X, MapPin, Check, Search } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  onClose: () => void;
  initialLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
}

const markerIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="15" fill="#EF4444" stroke="#fff" stroke-width="2"/>
      <path d="M16 8c-4.4 0-8 3.6-8 8 0 8 8 16 8 16s8-8 8-16c0-4.4-3.6-8-8-8zm0 11c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3z" fill="white"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const MapClickHandler: React.FC<{
  onMapClick: (lat: number, lng: number) => void;
}> = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => onMapClick(e.latlng.lat, e.latlng.lng),
  });
  return null;
};

const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelect,
  onClose,
  initialLocation = { lat: 41.8719, lng: 12.5674, address: '' },
}) => {
  const [selectedPosition, setSelectedPosition] = useState<LatLngTuple>([initialLocation.lat, initialLocation.lng]);
  const [address, setAddress] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [loading] = useState(false);

  const handleMapClick = async (lat: number, lng: number) => {
    setSelectedPosition([lat, lng]);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await response.json();
    const display = data.display_name;
    const via = data.address.road || '';
    const comune = data.address.city || data.address.town || data.address.village || '';
    setStreet(via);
    setCity(comune);
    setAddress(display);
  };

  const handleSearch = async () => {
    if (!street || !city) return;
    const query = encodeURIComponent(`${street}, ${city}`);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
    );
    const data = await response.json();
    if (data.length > 0) {
      const result = data[0];
      setSelectedPosition([parseFloat(result.lat), parseFloat(result.lon)]);
      setAddress(result.display_name);
    }
  };

  const handleConfirm = () => {
    onLocationSelect(selectedPosition[0], selectedPosition[1], address || `${street}, ${city}`);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-2">
            <MapPin className="h-6 w-6 text-orange-600" />
            <h2 className="text-xl font-semibold text-gray-900">Seleziona Posizione</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-4">
            Clicca sulla mappa oppure inserisci un indirizzo per selezionare la posizione dove hai avvistato il gatto.
          </p>

          <div className="h-80 rounded-lg overflow-hidden border">
            <MapContainer center={selectedPosition} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapClickHandler onMapClick={handleMapClick} />
              <Marker position={selectedPosition} icon={markerIcon} />
            </MapContainer>
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Posizione selezionata:</strong> {address || `${street}, ${city}`}
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mt-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Via o indirizzo</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="es. Via Appia Nuova 123"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Città</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="es. Roma"
              />
            </div>
          </div>

          <button
            onClick={handleSearch}
            className="mt-4 flex items-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-4 rounded-lg"
          >
            <Search className="h-4 w-4" />
            <span>Cerca sulla mappa</span>
          </button>

          <div className="flex space-x-4 mt-6">
            <button
              onClick={handleConfirm}
              disabled={loading}
              className="flex-1 flex items-center justify-center space-x-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              <Check className="h-5 w-5" />
              <span>{loading ? 'Caricamento...' : 'Conferma Posizione'}</span>
            </button>
            <button
              onClick={onClose}
              className="flex items-center justify-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
              <span>Annulla</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;
