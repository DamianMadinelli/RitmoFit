import { useEffect, useState, useCallback, useRef } from "react";
import { Platform, Alert } from "react-native";
import { fetchClases, fetchClaseById, reservarClase } from "../services/api";
import { fetchReservas } from "../../reservas/services/api";
import { formatClaseDate } from "../../../shared/utils/date";

export default function useClases(initialFilters = {}) {
  const [clases, setClases] = useState([]); // Clases provenientes de la página actual
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialFilters.page || 1);
  const [limit, setLimit] = useState(initialFilters.limit || 10);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchPage = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = { ...filters, page, limit };
        const data = await fetchClases(params);

        if (cancelled) return;

        const rawClases = Array.isArray(data.clases) ? data.clases : [];

        const backendTotal =
          typeof data.total === "number" ? data.total : rawClases.length;
        setTotal(backendTotal);

        const backendLimit =
          typeof data.limit === "number" && data.limit > 0 ? data.limit : limit;
        if (backendLimit !== limit) {
          setLimit(backendLimit);
        }

        const backendPage =
          typeof data.page === "number" && data.page > 0 ? data.page : page;

        const backendPages =
          typeof data.pages === "number" && data.pages > 0
            ? data.pages
            : Math.max(1, Math.ceil(backendTotal / backendLimit));
        setPages(backendPages);

        const backendHasNext =
          typeof data.hasNext === "boolean"
            ? data.hasNext
            : backendPage < backendPages;
        const backendHasPrev =
          typeof data.hasPrev === "boolean" ? data.hasPrev : backendPage > 1;

        if (backendPage !== page) {
          setPage(backendPage);
        }

        setClases(rawClases);
        setHasNext(backendHasNext);
        setHasPrev(backendHasPrev);
      } catch (e) {
        if (!cancelled) {
          setError(e.message || "Error cargando clases");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchPage();

    return () => {
      cancelled = true;
    };
  }, [filters, page, limit, reloadKey]);

  const applyFilters = useCallback((next) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  }, []);

  const goToPage = useCallback((nextPage) => {
    if (typeof nextPage !== "number") return;
    setPage((current) => {
      if (nextPage < 1) return current;
      return nextPage === current ? current : nextPage;
    });
  }, []);

  const updateLimit = useCallback((nextLimit) => {
    if (typeof nextLimit !== "number" || nextLimit <= 0) return;
    setLimit(nextLimit);
    setPage(1);
  }, []);

  const reload = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  return {
    clases,
    loading,
    error,
    filters,
    page,
    limit,
    total,
    pages,
    hasNext,
    hasPrev,
    setFilters,
    setLimit: updateLimit,
    reload,
    applyFilters,
    goToPage,
  };
}

// Hook reutilizable para detalle de clase — colocado aquí para evitar crear archivos nuevos
export function useClase(id) {
  const [clase, setClase] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reserving, setReserving] = useState(false);
  const [conflictNotification, setConflictNotification] = useState(null);

  const load = useCallback(
    async (targetId = id) => {
      if (!targetId) {
        setClase(null);
        setError("ID de clase no proporcionado");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await fetchClaseById(targetId);
        setClase(data);
      } catch (e) {
        setError(e.message || "Error cargando detalle de la clase");
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    load(id);
  }, [id, load]);

  /**
   * Verifica si hay conflicto de horario con las reservas existentes
   * @param {Object} nuevaClase - La clase que se quiere reservar
   * @returns {Object|null} - La reserva conflictiva o null si no hay conflicto
   */
  const checkConflict = useCallback(async (nuevaClase) => {
    if (!nuevaClase || !nuevaClase.fecha || !nuevaClase.hora) {
      console.log(
        "[useClase] No se puede verificar conflicto - falta fecha u hora"
      );
      return null;
    }

    try {
      // Obtener todas las reservas confirmadas del usuario
      const reservas = await fetchReservas();
      console.log("[useClase] Reservas totales:", reservas.length);

      const reservasConfirmadas = reservas.filter(
        (r) => r.estado?.toLowerCase() === "confirmada" && r.clase
      );
      console.log(
        "[useClase] Reservas confirmadas:",
        reservasConfirmadas.length
      );
      console.log("[useClase] Verificando conflictos para:", {
        fecha: nuevaClase.fecha,
        hora: nuevaClase.hora,
        disciplina: nuevaClase.disciplina,
      });

      // Buscar conflictos de fecha y hora
      const conflicto = reservasConfirmadas.find((reserva) => {
        if (!reserva.clase.fecha || !reserva.clase.hora) return false;

        // Comparar fecha y hora
        const mismafecha = reserva.clase.fecha === nuevaClase.fecha;
        const mismaHora = reserva.clase.hora === nuevaClase.hora;

        console.log("[useClase] Comparando con reserva:", {
          fecha: reserva.clase.fecha,
          hora: reserva.clase.hora,
          disciplina: reserva.clase.disciplina,
          mismafecha,
          mismaHora,
          conflicto: mismafecha && mismaHora,
        });

        return mismafecha && mismaHora;
      });

      if (conflicto) {
        console.log("[useClase] ⚠️ CONFLICTO DETECTADO:", conflicto);
      } else {
        console.log("[useClase] ✓ No hay conflictos de horario");
      }

      return conflicto || null;
    } catch (e) {
      console.warn("[useClase] Error verificando conflictos:", e);
      return null;
    }
  }, []);

  const reserve = useCallback(
    async (targetId = id) => {
      if (!targetId) throw new Error("ID de clase no proporcionado");
      setReserving(true);
      setConflictNotification(null);

      try {
        // Verificar conflictos antes de reservar
        const conflicto = await checkConflict(clase);

        // Realizar la reserva
        const payload = await reservarClase(targetId);

        // Si hay conflicto, generar notificación con metadata
        let notification = null;
        if (conflicto) {
          notification = {
            id: Date.now(),
            title: "⚠️ Conflicto de horario",
            body: `Ya tienes una reserva de ${
              conflicto.clase.disciplina
            } el ${formatClaseDate(conflicto.clase.fecha)} a las ${
              conflicto.clase.hora
            }`,
            read: false,
            timestamp: new Date().toISOString(),
            data: {
              type: "conflict",
              reservaIds: [conflicto._id, payload.reservaId || payload._id], // IDs de ambas reservas en conflicto
              fecha: conflicto.clase.fecha,
              hora: conflicto.clase.hora,
            },
          };
          setConflictNotification(notification);
        }

        // after successful reservation, reload detail
        await load(targetId);
        return { payload, notification };
      } catch (e) {
        throw e;
      } finally {
        setReserving(false);
      }
    },
    [id, load, clase, checkConflict]
  );

  return {
    clase,
    loading,
    error,
    reload: () => load(id),
    reserving,
    reserve,
    conflictNotification,
    clearConflictNotification: () => setConflictNotification(null),
  };
}

// Hook para manejar filtros (estado y refs para dropdowns)
export function useFilters(onApply) {
  const [date, setDate] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const [sede, setSede] = useState("Todas");
  const [disciplina, setDisciplina] = useState("Todas");

  const containerRef = useRef(null);
  const sedeRef = useRef(null);
  const disciplinaRef = useRef(null);
  const [dropdownPos, setDropdownPos] = useState(null);

  const applyNow = useCallback(
    (nextDate = date, nextSede = sede, nextDisciplina = disciplina) => {
      const dateVal = nextDate
        ? nextDate instanceof Date
          ? nextDate.toISOString().split("T")[0]
          : nextDate
        : "";
      const sedeVal = nextSede === "Todas" ? "" : nextSede;
      const disciplinaVal = nextDisciplina === "Todas" ? "" : nextDisciplina;
      if (typeof onApply === "function")
        onApply({ date: dateVal, sede: sedeVal, disciplina: disciplinaVal });
    },
    [onApply, date, sede, disciplina]
  );

  const onChangeDate = useCallback(
    (event, selectedDate) => {
      // Normalize selection across platforms.
      // - On Android cancel/dismiss -> event.type === 'dismissed' (or 'dismiss') and selectedDate is undefined
      // - On selection -> selectedDate is provided (or event.nativeEvent.timestamp may contain epoch)
      const type = event && (event.type || event.nativeEvent?.action);
      const dismissed =
        type === "dismissed" ||
        type === "dismiss" ||
        type === "neutralButtonPressed";
      if (dismissed) {
        // don't change date when user cancels
        if (Platform && Platform.OS !== "ios") setShowPicker(false);
        return;
      }

      // Try to derive a Date object from selectedDate or nativeEvent.timestamp
      let current = null;
      if (selectedDate instanceof Date) current = selectedDate;
      else if (event && event.nativeEvent && event.nativeEvent.timestamp)
        current = new Date(event.nativeEvent.timestamp);

      if (current) {
        setDate(current);
        applyNow(current, sede, disciplina);
      }

      // Close picker on Android (iOS keeps it open inline)
      if (Platform && Platform.OS !== "ios") setShowPicker(false);
    },
    [applyNow, sede, disciplina]
  );

  const formattedDate = date
    ? date instanceof Date
      ? date.toLocaleDateString()
      : date
    : "Seleccione una fecha";

  const openFor = useCallback(
    (type) => {
      if (openDropdown === type) return setOpenDropdown(null);

      const anchor = containerRef.current;
      const ref = type === "sede" ? sedeRef.current : disciplinaRef.current;

      if (anchor && ref) {
        ref.measureLayout(
          anchor,
          (x, y, w, h) => {
            setDropdownPos({ x, y, w, h });
            setOpenDropdown(type);
          },
          () => {
            // Fallback to closing dropdown if measurement fails.
            setOpenDropdown(null);
          }
        );
      }
    },
    [openDropdown]
  );

  const selectSede = useCallback(
    (item) => {
      setSede(item);
      setOpenDropdown(null);
      applyNow(date, item, disciplina);
    },
    [applyNow, date, disciplina]
  );

  const selectDisciplina = useCallback(
    (item) => {
      setDisciplina(item);
      setOpenDropdown(null);
      applyNow(date, sede, item);
    },
    [applyNow, date, sede]
  );

  const openDateMenu = useCallback(() => {
    Alert.alert("Fecha", "", [
      {
        text: "Todas las fechas",
        onPress: () => {
          setDate(null);
          applyNow(null, sede, disciplina);
        },
      },
      { text: "Seleccionar fecha", onPress: () => setShowPicker(true) },
      { text: "Cancelar", style: "cancel" },
    ]);
  }, [applyNow, sede, disciplina]);

  return {
    date,
    formattedDate,
    showPicker,
    setShowPicker,
    onChangeDate,
    onPressDate: openDateMenu,
    openDropdown,
    openFor,
    sede,
    disciplina,
    selectSede,
    selectDisciplina,
    containerRef,
    sedeRef,
    disciplinaRef,
    dropdownPos,
    applyNow,
  };
}
