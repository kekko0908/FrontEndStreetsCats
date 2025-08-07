import { useState } from 'react';

export const useReverseGeocoding = () => {
  const [address, setAddress] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        {
          headers: {
            'User-Agent': 'streetcats-app',
          },
        }
      );
      const data = await response.json();

      const display = data.display_name;
      const via = data.address.road  || '';
      const comune =
        data.address.city ||
        '';

      setStreet(via);
      setCity(comune);
      setAddress(display);
    } catch (error) {
      console.error('Errore nel reverse geocoding:', error);
      setAddress('');
      setStreet('');
      setCity('');
    }
  };

  return {
    address,
    street,
    city,
    reverseGeocode,
  };
};
