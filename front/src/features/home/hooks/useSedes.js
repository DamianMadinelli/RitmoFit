import { useState, useEffect } from 'react';
import { fetchSedes } from '../services/sedeApi';

export function useSedes() {
  const [sedes, setSedes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchSedes();
      setSedes(data);
    } catch (err) {
      console.error('Error cargando sedes:', err);
      setError(err.message || 'Error cargando sedes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return { sedes, loading, error, reload: load };
}
