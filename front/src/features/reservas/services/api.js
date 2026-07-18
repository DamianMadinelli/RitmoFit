// Servicio para consumir el backend de reservas usando AXIOS
// Basado en la implementación Android nativa original
import api from "../../../shared/services/api";

/**
 * Obtener todas las reservas del usuario autenticado
 * Endpoint: GET /api/profile/reservas
 * Retorna: { reservas: [{ _id, clase: {...}, estado: "confirmada"|"cancelada"|"expirada" }] }
 */
export async function fetchReservas() {
  console.log("[api] fetchReservas - Obteniendo reservas del usuario");

  try {
    const { data } = await api.get("/api/profile/reservas");

    // Log completo para debug
    // console.log("[api] fetchReservas - Respuesta completa:", JSON.stringify(data));
    // console.log("[api] fetchReservas - data.reservas:", data?.reservas);
    // console.log("[api] fetchReservas - Es array?", Array.isArray(data?.reservas));

    console.log("[api] fetchReservas OK", {
      total: Array.isArray(data?.reservas) ? data.reservas.length : 0,
    });

    // Retornar el array de reservas directamente
    return data.reservas || [];
  } catch (err) {
    console.error("[api] fetchReservas error", {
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
    throw new Error(err.message || "Error al obtener las reservas");
  }
}

/**
 * Cancelar una reserva por su ID
 * Endpoint: DELETE /reserva/{id}/cancelar
 * @param {string} reservaId - ID de la reserva a cancelar
 * @returns {Promise<Object>} - Datos de la respuesta
 */
export async function cancelarReserva(reservaId) {
  if (!reservaId) throw new Error("reservaId is required");

  console.log("[api] cancelarReserva", { reservaId });

  try {
    const { data } = await api.delete(`/api/reserva/${reservaId}/cancelar`);
    console.log("[api] cancelarReserva OK", {
      reservaId,
      message: data?.message,
    });
    return data;
  } catch (err) {
    console.error("[api] cancelarReserva error", {
      reservaId,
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
    throw new Error(err.message || "Error al cancelar la reserva");
  }
}
