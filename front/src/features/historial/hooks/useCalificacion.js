import { useState, useCallback } from 'react';
import api from '../../../shared/services/api';

/**
 * Hook para manejar calificaciones de clases
 * Permite crear, actualizar, obtener y eliminar calificaciones
 */
export default function useCalificacion() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Crear una nueva calificación
   */
  const crearCalificacion = useCallback(async (claseId, estrellas, comentario = '') => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/api/calificacion', {
        claseId,
        estrellas,
        comentario,
      });
      console.log('[useCalificacion] Calificación creada:', data);
      return data.calificacion;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Error creando calificación';
      setError(errorMsg);
      console.error('[useCalificacion] Error creando calificación:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Obtener calificación de un usuario para una clase específica
   */
  const obtenerCalificacionPorClase = useCallback(async (claseId) => {
    setLoading(true);
    setError(null);
    try {
      // Obtener todas mis calificaciones
      const { data } = await api.get('/api/calificacion/usuario/mis-calificaciones');
      
      // Buscar la calificación de esta clase
      const calificacion = data.calificaciones?.find(
        c => c.claseId?._id === claseId || c.claseId === claseId
      );
      
      return calificacion || null;
    } catch (err) {
      const errorMsg = err.message || 'Error obteniendo calificación';
      setError(errorMsg);
      console.error('[useCalificacion] Error obteniendo calificación:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Actualizar una calificación existente
   */
  const actualizarCalificacion = useCallback(async (calificacionId, estrellas, comentario = '') => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.put(`/api/calificacion/${calificacionId}`, {
        estrellas,
        comentario,
      });
      console.log('[useCalificacion] Calificación actualizada:', data);
      return data.calificacion;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Error actualizando calificación';
      setError(errorMsg);
      console.error('[useCalificacion] Error actualizando calificación:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Eliminar una calificación
   */
  const eliminarCalificacion = useCallback(async (calificacionId) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.delete(`/api/calificacion/${calificacionId}`);
      console.log('[useCalificacion] Calificación eliminada:', data);
      return true;
    } catch (err) {
      const errorMsg = err.message || 'Error eliminando calificación';
      setError(errorMsg);
      console.error('[useCalificacion] Error eliminando calificación:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Obtener todas mis calificaciones
   */
  const obtenerMisCalificaciones = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/api/calificacion/usuario/mis-calificaciones');
      console.log('[useCalificacion] Mis calificaciones:', data.calificaciones);
      return data.calificaciones || [];
    } catch (err) {
      const errorMsg = err.message || 'Error obteniendo calificaciones';
      setError(errorMsg);
      console.error('[useCalificacion] Error obteniendo calificaciones:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    crearCalificacion,
    obtenerCalificacionPorClase,
    actualizarCalificacion,
    eliminarCalificacion,
    obtenerMisCalificaciones,
  };
}
