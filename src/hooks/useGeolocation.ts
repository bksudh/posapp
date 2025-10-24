import { useState, useEffect } from 'react';

interface LocationData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

export const useGeolocation = () => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await response.json();

          setLocation({
            city: data.city || data.locality || 'Unknown City',
            country: data.countryName || 'Unknown Country',
            latitude,
            longitude,
          });
        } catch (err) {
          setLocation({
            city: 'Unknown City',
            country: 'Unknown Country',
            latitude,
            longitude,
          });
        }

        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
  }, []);

  return { location, loading, error };
};
