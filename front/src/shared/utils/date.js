export function parseClaseDate(rawValue) {
  if (!rawValue) return null;
  if (rawValue instanceof Date) return rawValue;

  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim();

    // Detecto formato de fecha y me quedo con la parte del día para evitar problemas de zona horaria
    const isoMatch = /^([0-9]{4})-([0-9]{2})-([0-9]{2})/.exec(trimmed);
    if (isoMatch) {
      const [, year, month, day] = isoMatch.map(Number);
      return new Date(year, month - 1, day);
    }

    // Si no es formato ISO, intento parsear directamente
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (typeof rawValue === "number") {
    const parsed = new Date(rawValue);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

export function formatClaseDate(rawValue, locale, options) {
  const date = parseClaseDate(rawValue);
  if (!date) return "";
  try {
    return date.toLocaleDateString(locale, options);
  } catch (_err) {
    return date.toLocaleDateString();
  }
}

/**
 * Combina fecha y hora de una clase para crear un objeto Date completo
 * @param {string|Date} fecha - Fecha en formato "YYYY-MM-DD" o ISO completo
 * @param {string} hora - Hora en formato "HH:MM"
 * @returns {Date|null} - Fecha y hora combinadas o null si no es válida
 */
export function parseClaseDateTime(fecha, hora) {
  if (!fecha || !hora) return null;
  
  try {
    // Limpiar strings
    let fechaStr = String(fecha).trim();
    const horaStr = String(hora).trim();
    
    // Si la fecha es un objeto Date o string ISO, extraer solo la parte de fecha
    if (fecha instanceof Date) {
      fechaStr = fecha.toISOString().split('T')[0];
    } else if (fechaStr.includes('T')) {
      // Formato ISO completo: "2025-11-28T00:00:00.000Z" -> "2025-11-28"
      fechaStr = fechaStr.split('T')[0];
    }
    
    // Validar formato de fecha final
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaStr)) {
      console.warn('[parseClaseDateTime] Formato de fecha inválido después del parsing:', fechaStr, 'original:', fecha);
      return null;
    }
    
    // Validar formato de hora
    if (!/^\d{1,2}:\d{2}$/.test(horaStr)) {
      console.warn('[parseClaseDateTime] Formato de hora inválido:', horaStr);
      return null;
    }
    
    // Crear fecha completa combinando fecha y hora FORZANDO zona horaria Argentina
    const [year, month, day] = fechaStr.split('-').map(Number);
    const [hour, minute] = horaStr.split(':').map(Number);
    
    console.log(`[parseClaseDateTime] Parseando - Año: ${year}, Mes: ${month}, Día: ${day}, Hora: ${hour}, Minuto: ${minute}`);
    
    // Crear fecha en zona horaria Argentina (GMT-3) independientemente del sistema
    // Método: crear fecha GMT y ajustar por la diferencia horaria Argentina
    const dateTimeGMT = new Date(year, month - 1, day, hour, minute, 0, 0);
    
    // Argentina está 3 horas atrás de GMT, entonces sumamos 3 horas para compensar
    // Si el sistema está en GMT y queremos crear 14:00 Argentina, necesitamos crear 17:00 GMT
    const argentinaOffsetMs = -3 * 60 * 60 * 1000; // -3 horas en ms
    const systemOffsetMs = dateTimeGMT.getTimezoneOffset() * 60 * 1000; // Offset del sistema
    
    // Ajustar para que la hora sea correcta en Argentina
    const adjustmentMs = argentinaOffsetMs - systemOffsetMs;
    const dateTime = new Date(dateTimeGMT.getTime() - adjustmentMs);
    
    console.log(`[parseClaseDateTime] Fecha GMT base: ${dateTimeGMT.toISOString()}`);
    console.log(`[parseClaseDateTime] Sistema offset: ${dateTimeGMT.getTimezoneOffset()} min`);
    console.log(`[parseClaseDateTime] Ajuste aplicado: ${adjustmentMs}ms`);
    console.log(`[parseClaseDateTime] Resultado final GMT: ${dateTime.toISOString()}`);
    console.log(`[parseClaseDateTime] Resultado final Local ARG: ${dateTime.toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour12: false })}`);
    console.log(`[parseClaseDateTime] Hora creada (UTC): ${dateTime.getUTCHours()}:${dateTime.getUTCMinutes().toString().padStart(2, '0')}`);
    
    // Verificar que la fecha es válida
    if (isNaN(dateTime.getTime())) {
      console.warn('[parseClaseDateTime] Fecha/hora resultante inválida:', dateTimeStr);
      return null;
    }
    
    return dateTime;
  } catch (error) {
    console.error('[parseClaseDateTime] Error parseando fecha/hora:', error);
    return null;
  }
}

/**
 * Formatea el tiempo restante para mostrar en notificaciones
 * @param {number} milliseconds - Tiempo restante en milisegundos
 * @returns {string} - Texto formateado (ej: "30 minutos", "está por comenzar")
 */
export function formatTimeRemaining(milliseconds) {
  const minutes = Math.ceil(milliseconds / (1000 * 60));
  
  if (minutes <= 0) {
    return 'ya comenzó';
  } else if (minutes === 1) {
    return 'está por comenzar';
  } else if (minutes <= 5) {
    return `comienza en ${minutes} minutos`;
  } else if (minutes < 60) {
    return `comienza en ${minutes} minutos`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (remainingMinutes === 0) {
      return hours === 1 ? 'comienza en 1 hora' : `comienza en ${hours} horas`;
    } else {
      return `comienza en ${hours}h ${remainingMinutes}m`;
    }
  }
}
