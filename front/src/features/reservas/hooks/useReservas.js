import { useEffect, useState, useCallback } from "react";
import {
  fetchReservas,
  cancelarReserva as cancelarReservaApi,
} from "../services/api";

/**
 * Hook para manejar reservas del usuario
 * Basado en la implementación Android nativa (ReservaFragment.java)
 *
 * Funcionalidades:
 * - Carga todas las reservas del usuario
 * - Filtra reservas por estado (confirmada/cancelada/expirada)
 * - Maneja la cancelación de reservas
 *
 * @param {string} filtroEstado - Estado a filtrar: 'confirmada', 'cancelada', 'expirada'
 * @returns {Object} - { reservas, loading, error, reload, canceling, cancelReserva }
 */
export default function useReservas(filtroEstado = "confirmada") {
  const [todasReservas, setTodasReservas] = useState([]);
  const [reservasFiltradas, setReservasFiltradas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [canceling, setCanceling] = useState(false);

  /**
   * Carga todas las reservas del servidor y calcula estados expirados
   * Replica la lógica de cargarReservas() en ReservaFragment.java
   */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const reservas = await fetchReservas();
      console.log("[useReservas] Reservas recibidas:", reservas.length);

      setTodasReservas(reservas);
      return reservas;
    } catch (e) {
      console.error("[useReservas] Error cargando reservas:", e);
      setError(e.message || "Error cargando reservas");
      setTodasReservas([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Agrupa reservas que tienen conflicto de horario (misma fecha y hora)
   * @param {Array} reservas - Array de reservas a agrupar
   * @returns {Array} - Array de objetos que pueden ser reservas individuales o grupos
   */
  const agruparConflictos = useCallback((reservas) => {
    if (!reservas || reservas.length === 0) return [];

    // Crear un mapa de fecha-hora -> reservas
    const grupos = new Map();

    reservas.forEach((reserva) => {
      if (!reserva.clase || !reserva.clase.fecha || !reserva.clase.hora) {
        // Si no tiene fecha/hora, agregarla como individual
        grupos.set(`individual-${reserva._id}`, [reserva]);
        return;
      }

      const key = `${reserva.clase.fecha}-${reserva.clase.hora}`;
      if (!grupos.has(key)) {
        grupos.set(key, []);
      }
      grupos.get(key).push(reserva);
    });

    // Convertir el mapa a array y marcar los grupos con conflicto
    const resultado = [];
    grupos.forEach((grupo, key) => {
      if (grupo.length > 1) {
        // Hay conflicto: múltiples reservas en el mismo horario
        resultado.push({
          isGroup: true,
          id: key,
          fecha: grupo[0].clase.fecha,
          hora: grupo[0].clase.hora,
          reservas: grupo,
          count: grupo.length,
        });
      } else {
        // Reserva individual sin conflicto
        resultado.push(grupo[0]);
      }
    });

    return resultado;
  }, []);

  /**
   * Aplica el filtro de estado a las reservas y agrupa los conflictos
   * Replica la lógica de aplicarFiltro() en ReservaFragment.java (líneas 198-226)
   */
  const aplicarFiltro = useCallback(() => {
    console.log("[useReservas] Aplicando filtro:", filtroEstado);

    const filtradas = todasReservas.filter((reserva) => {
      const estadoReserva = reserva.estado?.toLowerCase() || "";
      const filtro = filtroEstado?.toLowerCase() || "confirmada";
      return estadoReserva === filtro;
    });

    // Agrupar las reservas con conflictos de horario
    const conGrupos = agruparConflictos(filtradas);

    console.log(
      `[useReservas] Reservas filtradas (${filtroEstado}):`,
      filtradas.length,
      "- Grupos con conflictos:",
      conGrupos.filter((item) => item.isGroup).length
    );
    setReservasFiltradas(conGrupos);
  }, [todasReservas, filtroEstado, agruparConflictos]);

  /**
   * Cancela una reserva y limpia las notificaciones de conflicto relacionadas
   * Replica la lógica de cancelarReserva() en ReservaFragment.java (líneas 232-290)
   */
  const cancelReserva = useCallback(
    async (reservaId, clearConflictNotificationsFn) => {
      if (!reservaId) throw new Error("ID de reserva no proporcionado");

      setCanceling(true);

      try {
        await cancelarReservaApi(reservaId);
        console.log("[useReservas] Reserva cancelada exitosamente:", reservaId);

        // Buscar si esta reserva estaba en un grupo con conflictos
        const reservaCancelada = todasReservas.find((r) => r._id === reservaId);
        if (reservaCancelada && reservaCancelada.clase) {
          // Buscar otras reservas con el mismo horario
          const reservasEnMismoHorario = todasReservas.filter(
            (r) =>
              r._id !== reservaId &&
              r.estado?.toLowerCase() === "confirmada" &&
              r.clase?.fecha === reservaCancelada.clase.fecha &&
              r.clase?.hora === reservaCancelada.clase.hora
          );

          // Si había conflicto y ahora solo queda una o ninguna reserva en ese horario,
          // eliminar las notificaciones de conflicto
          if (
            reservasEnMismoHorario.length <= 1 &&
            typeof clearConflictNotificationsFn === "function"
          ) {
            const idsEnConflicto = [
              reservaId,
              ...reservasEnMismoHorario.map((r) => r._id),
            ];
            console.log(
              "[useReservas] Eliminando notificaciones de conflicto para:",
              idsEnConflicto
            );
            clearConflictNotificationsFn(idsEnConflicto);
          }
        }

        // Actualización local inmediata: cambiar estado de la reserva
        setTodasReservas((prevReservas) =>
          prevReservas.map((r) =>
            r._id === reservaId ? { ...r, estado: "cancelada" } : r
          )
        );
        // Nota: no forzamos un reload aquí porque ya actualizamos el estado localmente.
        // Si se necesita confirmar desde el servidor, el caller puede invocar `reload()`.
      } catch (e) {
        console.error("[useReservas] Error cancelando reserva:", e);
        throw e;
      } finally {
        setCanceling(false);
      }
    },
    [todasReservas]
  );

  // Cargar reservas al montar el componente
  useEffect(() => {
    load();
  }, [load]);

  // Aplicar filtro cuando cambien las reservas o el filtro
  useEffect(() => {
    aplicarFiltro();
  }, [aplicarFiltro]);

  return {
    reservas: reservasFiltradas,
    loading,
    error,
    reload: load,
    canceling,
    cancelReserva,
  };
}
