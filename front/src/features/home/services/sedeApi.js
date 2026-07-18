import api from '../../../shared/services/api';

export async function fetchSedes() {
  const response = await api.get('/api/sede');
  return response.data.sedes;
}
