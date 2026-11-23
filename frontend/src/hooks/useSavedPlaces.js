import { useState, useEffect } from 'react';

const STORAGE_KEY = 'rainwatch_saved_places';

export function useSavedPlaces() {
  const [places, setPlaces] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
    } catch (e) {
      console.error('Failed to save places to localStorage', e);
    }
  }, [places]);

  const addPlace = (label, latitude, longitude, regionName = '') => {
    if (places.length >= 3) {
      alert('You can save up to 3 places (e.g. Home, School, Farm).');
      return false;
    }
    const newPlace = {
      id: Date.now(),
      label,
      latitude,
      longitude,
      regionName,
    };
    setPlaces([...places, newPlace]);
    return true;
  };

  const removePlace = (id) => {
    setPlaces(places.filter((p) => p.id !== id));
  };

  return { places, addPlace, removePlace };
}
