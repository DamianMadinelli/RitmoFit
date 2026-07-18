import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchHistorial } from '../services/api';

export default function useHistorial({ desde = null, hasta = null, page = 1, limit = 50 } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  
  // Ref para almacenar los parámetros actuales sin causar re-renders
  const paramsRef = useRef({ desde, hasta, page, limit });
  
  // Actualizar el ref cuando los props cambian
  useEffect(() => {
    paramsRef.current = { desde, hasta, page, limit };
  }, [desde, hasta, page, limit]);

  const loadAsync = useCallback(async () => {
    const { desde: d, hasta: h, page: p, limit: l } = paramsRef.current;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHistorial({
        desde: d,
        hasta: h,
        page: p,
        limit: l,
      });
      
      setItems(Array.isArray(data.results) ? data.results : data || []);
      setTotal(data.total || (Array.isArray(data.results) ? data.results.length : 0));
    } catch (err) {
      setError(err.message || 'Error al cargar historial');
    } finally {
      setLoading(false);
    }
  }, []);

  // Effect que se ejecuta SOLO cuando los parámetros realmente cambian
  useEffect(() => {
    loadAsync();
  }, [desde, hasta, page, limit, loadAsync]);

  const refresh = useCallback(() => {
    loadAsync();
  }, [loadAsync]);

  return { items, loading, error, total, refresh };
}
