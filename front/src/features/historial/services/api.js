import api from '../../../shared/services/api';

/**
 * Obtener historial de clases asistidas.
 * Parámetros opcionales: desde (Date | ISO string), hasta (Date | ISO string), page, limit
 */
export async function fetchHistorial(params = {}) {
  const q = {};
  
  const formatDateYYYYMMDD = (date) => {
    const d = date instanceof Date ? date : new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  if (params.desde) {
    q.desde = formatDateYYYYMMDD(params.desde);
  }
  if (params.hasta) {
    q.hasta = formatDateYYYYMMDD(params.hasta);
  }
  if (params.page) q.page = params.page;
  if (params.limit) q.limit = params.limit;

  try {
    
    console.log('[historial] requesting', { baseURL: api.defaults.baseURL, path: '/api/profile/historial', params: q });
    const { data } = await api.get('/api/profile/historial', { params: q });
    console.log('[historial] response OK', { total: data?.total, count: Array.isArray(data?.results) ? data.results.length : undefined });
    return data;
  } catch (err) {
    
    console.error('[historial] request error', {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message,
    });
    throw err;
  }
}

export default {
  fetchHistorial,
};
