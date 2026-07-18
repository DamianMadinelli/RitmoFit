// Servicio minimal para consumir el backend de clases usando AXIOS
import api from "../../../shared/services/api";
import config from "../../../config";

const API_URL = config.BASE_URL; // lee BASE_URL desde el .env

// 🟢 Obtener todas las clases con filtros opcionales
export async function fetchClases(params = {}) {
  console.log("[api] fetchClases", {
    fecha: params.date,
    sede: params.sede,
    disciplina: params.disciplina,
    page: params.page,
    limit: params.limit,
  });

  try {
    const { data } = await api.get("/api/clase", {
      params: {
        fecha: params.date,
        sede: params.sede,
        disciplina: params.disciplina,
        page: params.page,
        limit: params.limit,
      },
    });

    console.log("[api] fetchClases OK", {
      total: data?.total,
      count: Array.isArray(data?.results) ? data.results.length : undefined,
      page: data?.page,
    });
    return data;
  } catch (err) {
    console.error("[api] fetchClases error", {
      status: err.response?.status,
      message:
        err.response?.data?.error || err.response?.data?.message || err.message,
    });
    // normalizar error
    if (err.response && err.response.data)
      throw new Error(
        err.response.data.error ||
          err.response.data.message ||
          JSON.stringify(err.response.data)
      );
    throw new Error(err.message || "Error al obtener las clases");
  }
}

// 🟢 Obtener detalle de una clase por ID
export async function fetchClaseById(id) {
  if (!id) throw new Error("id is required");

  try {
    const { data } = await api.get(`/api/clase/${id}`);
    console.log("[api] fetchClaseById OK", {
      id,
      disciplina: data?.disciplina,
      fecha: data?.fecha,
    });
    return data;
  } catch (err) {
    console.error("[api] fetchClaseById error", {
      id,
      status: err.response?.status,
      message:
        err.response?.data?.error || err.response?.data?.message || err.message,
    });
    if (err.response && err.response.data)
      throw new Error(
        err.response.data.error ||
          err.response.data.message ||
          JSON.stringify(err.response.data)
      );
    throw new Error(err.message || "Error al obtener el detalle de la clase");
  }
}

// 🟢 Reservar una clase
export async function reservarClase(id) {
  if (!id) throw new Error("id is required");

  try {
    const { data } = await api.post(`/api/clase/${id}/reservar`);
    console.log("[api] reservarClase OK", {
      id,
      reservaId: data?.id || data?.reservaId,
      estado: data?.estado,
    });
    return data;
  } catch (err) {
    console.error("[api] reservarClase error", {
      id,
      status: err.response?.status,
      message:
        err.response?.data?.error || err.response?.data?.message || err.message,
    });
    if (err.response && err.response.data)
      throw new Error(
        err.response.data.error ||
          err.response.data.message ||
          JSON.stringify(err.response.data)
      );
    throw new Error(err.message || "Error al reservar la clase");
  }
}
