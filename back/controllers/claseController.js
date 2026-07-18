const mongoose = require("mongoose");
const Clase = require("../models/modelClase");
const User = require("../models/modelUser");
const Reserva = require("../models/modelReserva");

const CHECKIN_EARLY_MINUTES = 15; // permitir check-in desde 15 minutos antes de la clase

function buildHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function buildClaseDateTime(clase) {
  const fecha = new Date(clase.fecha);
  const [hora, minuto] = (clase.hora || "00:00").split(":");

  return new Date(
    fecha.getUTCFullYear(),
    fecha.getUTCMonth(),
    fecha.getUTCDate(),
    parseInt(hora, 10),
    parseInt(minuto, 10),
    0,
    0
  );
}

function getClaseInicioYFin(clase) {
  const inicio = buildClaseDateTime(clase);
  const duracionMin = Number(clase.duracion) || 0;
  const fin = new Date(inicio.getTime() + duracionMin * 60000);
  return { inicio, fin };
}

async function performCheckin({ userId, claseId }) {
  const session = await mongoose.startSession();
  let payload;

  try {
    await session.withTransaction(async () => {
      const clase = await Clase.findById(claseId).session(session);
      if (!clase) {
        throw buildHttpError(404, "Clase no encontrada");
      }

      const { inicio, fin } = getClaseInicioYFin(clase);
      const ahora = new Date();
      const ventanaInicio = new Date(
        inicio.getTime() - CHECKIN_EARLY_MINUTES * 60000
      );

      if (ahora.getTime() < ventanaInicio.getTime()) {
        throw buildHttpError(
          400,
          `El check-in está disponible ${CHECKIN_EARLY_MINUTES} minutos antes del inicio`
        );
      }

      if (ahora.getTime() > fin.getTime()) {
        throw buildHttpError(400, "La clase ya finalizó");
      }

      let reserva = await Reserva.findOne({
        usuario: userId,
        clase: clase._id,
      }).session(session);

      if (reserva && reserva.estado === "asistida") {
        throw buildHttpError(400, "Ya registraste asistencia a esta clase");
      }

      const requiereCupo = !reserva || reserva.estado === "cancelada";

      if (requiereCupo && clase.cuposDisponibles <= 0) {
        throw buildHttpError(409, "No hay cupos disponibles");
      }

      const ahoraISO = new Date();
      let reservaCreada = false;
      let debeConsumirCupo = false;

      if (!reserva) {
        reserva = new Reserva({
          usuario: userId,
          clase: clase._id,
          estado: "asistida",
          fechaReserva: ahoraISO,
          fechaCheckin: ahoraISO,
        });
        await reserva.save({ session });
        reservaCreada = true;
        debeConsumirCupo = true;
      } else if (reserva.estado === "cancelada") {
        reserva.estado = "asistida";
        reserva.fechaReserva = ahoraISO;
        reserva.fechaCheckin = ahoraISO;
        await reserva.save({ session });
        debeConsumirCupo = true;
      } else if (reserva.estado === "confirmada") {
        reserva.estado = "asistida";
        reserva.fechaCheckin = ahoraISO;
        await reserva.save({ session });
      } else if (reserva.estado === "expirada") {
        throw buildHttpError(400, "La reserva expiró");
      }

      const userAlreadyReserved = clase.usuariosReservados.some(
        (uid) => uid.toString() === String(userId)
      );

      if (!userAlreadyReserved) {
        clase.usuariosReservados.push(userId);
        if (debeConsumirCupo) {
          const cuposActuales = Number(clase.cuposDisponibles) || 0;
          clase.cuposDisponibles = Math.max(cuposActuales - 1, 0);
        }
      }

      await clase.save({ session });

      const userUpdate = {
        $addToSet: { clasesAsistidas: clase._id },
      };

      if (reservaCreada || !userAlreadyReserved) {
        userUpdate.$addToSet.clasesAgendadas = reserva._id;
      }

      const user = await User.findByIdAndUpdate(userId, userUpdate, {
        new: true,
        session,
      });

      if (!user) {
        throw buildHttpError(404, "Usuario no encontrado");
      }

      payload = {
        clase: clase.toObject(),
        reserva: reserva.toObject(),
        user,
      };
    });
  } finally {
    session.endSession();
  }

  return payload;
}

// Reservar una clase usando el modelo de Reserva independiente
async function reservarClase(req, res) {
  const userId = req.user.userId;

  try {
    const clase = await Clase.findById(req.params.id);
    if (!clase) return res.status(404).json({ error: "Clase no encontrada" });

    // 1. Validar fecha y hora de la clase
    const ahora = new Date();
    const fechaHoraClase = buildClaseDateTime(clase);

    if (fechaHoraClase <= ahora) {
      return res.status(400).json({ error: "La clase ya ocurrió" });
    }

    // 2. Validar cupos
    if (clase.cuposDisponibles <= 0) {
      return res.status(400).json({ error: "No hay cupos disponibles" });
    }

    // 3. Verificar si ya existe una reserva activa (confirmada) para esta clase
    const reservaExistente = await Reserva.findOne({
      usuario: userId,
      clase: clase._id,
      estado: "confirmada",
    });

    if (reservaExistente) {
      return res
        .status(400)
        .json({ error: "Ya tienes una reserva confirmada para esta clase" });
    }

    // Si hay una reserva cancelada, la reutilizamos
    let reserva = await Reserva.findOne({
      usuario: userId,
      clase: clase._id,
      estado: "cancelada",
    });

    if (reserva) {
      // Reactivar reserva cancelada
      reserva.estado = "confirmada";
      reserva.fechaReserva = new Date();
      await reserva.save();
    } else {
      // Crear nueva reserva
      reserva = new Reserva({
        usuario: userId,
        clase: clase._id,
        estado: "confirmada",
      });
      await reserva.save();
    }

    // Actualizar la clase: agregar usuario y reducir cupos
    if (!clase.usuariosReservados.includes(userId)) {
      clase.usuariosReservados.push(userId);
      clase.cuposDisponibles -= 1;
      await clase.save();
    }

    // Actualizar `clasesAgendadas` del usuario: guardamos únicamente el ObjectId
    // de la Reserva. Usamos una operación atómica para evitar duplicados.
    try {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { clasesAgendadas: reserva._id },
      });
    } catch (uerr) {
      // No bloquear la reserva por un fallo opcional al actualizar el usuario,
      // pero loguear para diagnóstico.
      console.error(
        "Warning: no se pudo actualizar clasesAgendadas del usuario:",
        uerr
      );
    }

    res.json({
      success: true,
      clase,
      reserva: {
        _id: reserva._id,
        estado: reserva.estado,
        fechaReserva: reserva.fechaReserva,
      },
    });
  } catch (err) {
    console.error("Error reservando clase:", err);

    // Si es error de duplicado (índice único), devolver mensaje claro
    if (err.code === 11000) {
      return res
        .status(400)
        .json({ error: "Ya tienes una reserva para esta clase" });
    }

    res.status(500).json({ error: "Error reservando clase" });
  }
}

// Listar clases con filtros y paginación
async function listarClases(req, res) {
  const { sede, disciplina, fecha, page = 1, limit = 10 } = req.query;
  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);

  const filter = {};
  if (sede) filter.sede = sede;
  if (disciplina) filter.disciplina = disciplina;
  if (fecha) {
    const [year, month, day] = fecha.split("-").map(Number);
    // Normalizar límites al huso horario UTC para evitar desfases al comparar
    const inicio = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    const fin = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));
    filter.fecha = { $gte: inicio, $lte: fin };
  }

  const now = new Date();
  const todayUtcStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (filter.fecha) {
    const currentGte = filter.fecha.$gte
      ? new Date(Math.max(filter.fecha.$gte.getTime(), todayUtcStart.getTime()))
      : todayUtcStart;
    filter.fecha.$gte = currentGte;

    if (
      filter.fecha.$lte &&
      filter.fecha.$lte.getTime() < currentGte.getTime()
    ) {
      return res.json({
        clases: [],
        total: 0,
        page: pageNumber,
        limit: limitNumber,
        pages: 1,
        hasNext: false,
        hasPrev: pageNumber > 1,
      });
    }
  } else {
    filter.fecha = { $gte: todayUtcStart };
  }

  try {
    const clases = await Clase.find(filter)
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber)
      .sort({ fecha: 1, hora: 1 });

    const total = await Clase.countDocuments(filter);
    const pages = Math.ceil(total / limitNumber) || 1;

    res.json({
      clases,
      total,
      page: pageNumber,
      limit: limitNumber,
      pages,
      hasNext: pageNumber < pages,
      hasPrev: pageNumber > 1,
    });
  } catch (err) {
    console.error("Error listando clases:", err);
    res.status(500).json({ error: "Error listando clases" });
  }
}

async function checkinClase(req, res) {
  const userId = req.user.userId;
  const claseId = req.params.id;

  try {
    const { clase, reserva } = await performCheckin({ userId, claseId });

    res.json({
      success: true,
      message: "Check-in registrado",
      clase,
      reserva: {
        _id: reserva._id,
        estado: reserva.estado,
        fechaReserva: reserva.fechaReserva,
        fechaCheckin: reserva.fechaCheckin,
      },
    });
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error("Error registrando check-in:", err);
    }
    res
      .status(status)
      .json({ error: err.message || "Error registrando check-in" });
  }
}

// Detalle de clase
async function detalleClase(req, res) {
  try {
    const claseDoc = await Clase.findById(req.params.id);
    if (!claseDoc)
      return res.status(404).json({ error: "Clase no encontrada" });

    // Calcular promedio de calificaciones
    const calificaciones = Array.isArray(claseDoc.calificaciones)
      ? claseDoc.calificaciones
      : [];
    const ratingCount = calificaciones.length;
    let averageRating = 0;
    if (ratingCount > 0) {
      const sum = calificaciones.reduce((acc, c) => acc + (c.puntaje || 0), 0);
      averageRating = Math.round((sum / ratingCount) * 100) / 100; // 2 decimales
    }

    // Devolver el objeto clase junto con el promedio y cantidad
    const clase = claseDoc.toObject();
    clase.averageRating = averageRating;
    clase.ratingCount = ratingCount;

    res.json(clase);
  } catch (err) {
    console.error("Error obteniendo clase:", err);
    res.status(500).json({ error: "Error obteniendo clase" });
  }
}

// Listar usuarios reservados de una clase
async function usuariosReservados(req, res) {
  try {
    const clase = await Clase.findById(req.params.id).populate(
      "usuariosReservados",
      "name email photo"
    );
    if (!clase) return res.status(404).json({ error: "Clase no encontrada" });
    res.json({ usuarios: clase.usuariosReservados });
  } catch (err) {
    console.error("Error obteniendo usuarios reservados:", err);
    res.status(500).json({ error: "Error obteniendo usuarios" });
  }
}

// Cancelar reserva de una clase (método original por clase ID)
async function cancelarReserva(req, res) {
  const userId = req.user.userId;

  try {
    const clase = await Clase.findById(req.params.id);
    if (!clase) return res.status(404).json({ error: "Clase no encontrada" });

    // Buscar la reserva confirmada para esta clase
    const reserva = await Reserva.findOne({
      usuario: userId,
      clase: clase._id,
      estado: "confirmada",
    });

    if (!reserva) {
      return res
        .status(400)
        .json({ error: "No tienes una reserva confirmada para esta clase" });
    }

    // Marcar reserva como cancelada
    reserva.estado = "cancelada";
    await reserva.save();

    // Actualizar la clase: remover usuario y aumentar cupos
    const idx = clase.usuariosReservados.indexOf(userId);
    if (idx !== -1) {
      clase.usuariosReservados.splice(idx, 1);
      clase.cuposDisponibles += 1;
      await clase.save();
    }

    // Mantener compatibilidad: actualizar clasesAgendadas del usuario
    try {
      // Remover la reserva del arreglo clasesAgendadas del usuario
      await User.findByIdAndUpdate(userId, {
        $pull: { clasesAgendadas: reserva._id },
      });
    } catch (uerr) {
      console.error(
        "Warning: no se pudo actualizar clasesAgendadas del usuario al cancelar:",
        uerr
      );
    }

    res.json({
      success: true,
      clase,
      reserva: {
        _id: reserva._id,
        estado: reserva.estado,
      },
    });
  } catch (err) {
    console.error("Error cancelando reserva:", err);
    res.status(500).json({ error: "Error cancelando reserva" });
  }
}

// Nueva función: Cancelar reserva por ID específico de reserva
async function cancelarReservaPorId(req, res) {
  const userId = req.user.userId;
  const reservaId = req.params.id;

  try {
    // Buscar la reserva que pertenece al usuario
    const reserva = await Reserva.findOne({
      _id: reservaId,
      usuario: userId,
      estado: "confirmada",
    }).populate("clase");

    if (!reserva) {
      return res.status(404).json({
        error: "Reserva no encontrada o no tienes permisos para cancelarla",
      });
    }

    // Marcar reserva como cancelada
    reserva.estado = "cancelada";
    await reserva.save();

    // Actualizar la clase: remover usuario y aumentar cupos
    const clase = reserva.clase;
    const idx = clase.usuariosReservados.indexOf(userId);
    if (idx !== -1) {
      clase.usuariosReservados.splice(idx, 1);
      clase.cuposDisponibles += 1;
      await clase.save();
    }

    // Mantener compatibilidad: actualizar clasesAgendadas del usuario
    try {
      // Remover la reserva del arreglo clasesAgendadas del usuario
      await User.findByIdAndUpdate(userId, {
        $pull: { clasesAgendadas: reserva._id },
      });
    } catch (uerr) {
      console.error(
        "Warning: no se pudo actualizar clasesAgendadas del usuario al cancelar por id:",
        uerr
      );
    }

    res.json({
      message: "Reserva cancelada exitosamente",
      reserva: {
        _id: reserva._id,
        estado: reserva.estado,
        clase: {
          _id: clase._id,
          disciplina: clase.disciplina,
          sede: clase.sede,
          fecha: clase.fecha,
          hora: clase.hora,
        },
      },
    });
  } catch (err) {
    console.error("Error cancelando reserva por ID:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
}

module.exports = {
  reservarClase,
  listarClases,
  detalleClase,
  usuariosReservados,
  cancelarReserva,
  cancelarReservaPorId,
  checkinClase,
  performCheckin,
  getClaseInicioYFin,
  buildClaseDateTime,
};
