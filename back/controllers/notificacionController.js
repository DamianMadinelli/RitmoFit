const Notificacion = require("../models/modelNotificacion");
const NotificacionUsuario = require("../models/modelNotificacionUsuario");
const User = require("../models/modelUser");
const Reserva = require("../models/modelReserva");

/**
 * Cuenta cuántas reservas confirmadas tiene un usuario por disciplina
 */
async function contarReservasPorDisciplina(usuarioId) {
  const user = await User.findById(usuarioId).populate({
    path: "clasesAgendadas",
    populate: {
      path: "clase",
      model: "Clase",
    },
  });

  if (!user || !user.clasesAgendadas) {
    return {};
  }

  const conteo = {};
  user.clasesAgendadas.forEach((reserva) => {
    if (reserva.estado === "confirmada" && reserva.clase) {
      const disciplina = reserva.clase.disciplina;
      conteo[disciplina] = (conteo[disciplina] || 0) + 1;
    }
  });

  return conteo;
}

/**
 * Obtiene notificaciones relevantes para el usuario basadas en sus reservas
 * El frontend consulta este endpoint periódicamente (cada 6 minutos)
 * GET /api/notificacion/feed
 */
async function obtenerFeedNotificaciones(req, res) {
  try {
    const usuarioId = req.user.userId;

    // Contar reservas por disciplina
    const reservasPorDisciplina = await contarReservasPorDisciplina(usuarioId);

    // Filtrar disciplinas con 3 o más reservas
    const disciplinasElegibles = Object.entries(reservasPorDisciplina)
      .filter(([_, count]) => count >= 3)
      .map(([disciplina, _]) => disciplina);

    if (disciplinasElegibles.length === 0) {
      return res.json({
        notificaciones: [],
        mensaje: "No hay notificaciones disponibles",
      });
    }

    // Obtener notificaciones de las disciplinas elegibles
    const notificaciones = await Notificacion.find({
      disciplina: { $in: disciplinasElegibles },
    });

    // Seleccionar una notificación aleatoria de las disponibles
    const notificacionAleatoria =
      notificaciones[Math.floor(Math.random() * notificaciones.length)];

    res.json({
      notificacion: notificacionAleatoria,
      disciplinasActivas: disciplinasElegibles,
      totalReservas: Object.values(reservasPorDisciplina).reduce(
        (a, b) => a + b,
        0
      ),
    });
  } catch (error) {
    console.error("Error al obtener feed de notificaciones:", error);
    res.status(500).json({
      error: "Error al obtener notificaciones",
      mensaje: error.message,
    });
  }
}

/**
 * Obtiene estadísticas de reservas del usuario por disciplina
 * GET /api/notificacion/estadisticas
 */
async function obtenerEstadisticas(req, res) {
  try {
    const usuarioId = req.user.userId;
    const reservasPorDisciplina = await contarReservasPorDisciplina(usuarioId);

    res.json({
      reservasPorDisciplina,
      totalReservas: Object.values(reservasPorDisciplina).reduce(
        (a, b) => a + b,
        0
      ),
      disciplinasConNotificaciones: Object.entries(reservasPorDisciplina)
        .filter(([_, count]) => count >= 3)
        .map(([disciplina, count]) => ({ disciplina, reservas: count })),
    });
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    res.status(500).json({
      error: "Error al obtener estadísticas",
      mensaje: error.message,
    });
  }
}

/**
 * Endpoint admin: Crear notificación para una disciplina
 * POST /api/notificacion/crear
 */
async function crearNotificacion(req, res) {
  try {
    const { titulo, descripcion, disciplina, tipo } = req.body;

    if (!titulo || !descripcion || !disciplina) {
      return res.status(400).json({
        error: "Faltan datos requeridos: titulo, descripcion, disciplina",
      });
    }

    const notificacion = new Notificacion({
      titulo,
      descripcion,
      disciplina,
      tipo: tipo || "informativa",
    });

    await notificacion.save();

    res.status(201).json({
      mensaje: "Notificación creada",
      notificacion,
    });
  } catch (error) {
    console.error("Error al crear notificación:", error);
    res.status(500).json({
      error: "Error al crear notificación",
      mensaje: error.message,
    });
  }
}

/**
 * Listar todas las notificaciones (admin)
 * GET /api/notificacion/todas
 */
async function listarTodasNotificaciones(req, res) {
  try {
    const { disciplina } = req.query;
    const filtro = disciplina ? { disciplina } : {};

    const notificaciones = await Notificacion.find(filtro).sort({
      disciplina: 1,
    });

    res.json({
      notificaciones,
      total: notificaciones.length,
    });
  } catch (error) {
    console.error("Error al listar notificaciones:", error);
    res.status(500).json({
      error: "Error al listar notificaciones",
      mensaje: error.message,
    });
  }
}

/**
 * Obtener notificaciones personalizadas del usuario
 * GET /api/notificacion/mis-notificaciones
 */
async function obtenerMisNotificaciones(req, res) {
  try {
    const usuarioId = req.user.userId;
    const { limit = 20, soloNoLeidas = false, tipo } = req.query;

    const filtro = { usuario: usuarioId };
    if (soloNoLeidas === "true") {
      filtro.leida = false;
    }
    if (tipo) {
      filtro.tipo = tipo;
    }

    const notificaciones = await NotificacionUsuario.find(filtro)
      .populate("clase", "disciplina sede fecha hora")
      .sort({ fechaCreacion: -1 })
      .limit(parseInt(limit));

    const noLeidas = await NotificacionUsuario.countDocuments({
      usuario: usuarioId,
      leida: false,
    });

    // Agrupar notificaciones de cambio de horario por tipo
    const notificacionesAgrupadas = {};
    const otrasNotificaciones = [];

    notificaciones.forEach(notif => {
      if (notif.tipo === 'cambio_horario') {
        if (!notificacionesAgrupadas.cambios_horario) {
          notificacionesAgrupadas.cambios_horario = [];
        }
        notificacionesAgrupadas.cambios_horario.push(notif);
      } else {
        otrasNotificaciones.push(notif);
      }
    });

    res.json({
      notificaciones: otrasNotificaciones,
      cambiosHorario: notificacionesAgrupadas.cambios_horario || [],
      noLeidas,
      total: notificaciones.length,
    });
  } catch (error) {
    console.error("Error al obtener notificaciones del usuario:", error);
    res.status(500).json({
      error: "Error al obtener notificaciones",
      mensaje: error.message,
    });
  }
}

/**
 * Marcar notificación como leída
 * PUT /api/notificacion/:id/leer
 */
async function marcarComoLeida(req, res) {
  try {
    const usuarioId = req.user.userId;
    const notificacionId = req.params.id;

    const notificacion = await NotificacionUsuario.findOneAndUpdate(
      { _id: notificacionId, usuario: usuarioId },
      { leida: true },
      { new: true }
    );

    if (!notificacion) {
      return res.status(404).json({ error: "Notificación no encontrada" });
    }

    res.json({
      mensaje: "Notificación marcada como leída",
      notificacion,
    });
  } catch (error) {
    console.error("Error al marcar notificación como leída:", error);
    res.status(500).json({
      error: "Error al actualizar notificación",
      mensaje: error.message,
    });
  }
}

/**
 * Marcar todas las notificaciones como leídas
 * PUT /api/notificacion/leer-todas
 */
async function marcarTodasComoLeidas(req, res) {
  try {
    const usuarioId = req.user.userId;

    const resultado = await NotificacionUsuario.updateMany(
      { usuario: usuarioId, leida: false },
      { leida: true }
    );

    res.json({
      mensaje: "Todas las notificaciones marcadas como leídas",
      actualizadas: resultado.modifiedCount,
    });
  } catch (error) {
    console.error("Error al marcar todas como leídas:", error);
    res.status(500).json({
      error: "Error al actualizar notificaciones",
      mensaje: error.message,
    });
  }
}

/**
 * Eliminar notificación específica
 * DELETE /api/notificacion/:id
 */
async function eliminarNotificacion(req, res) {
  try {
    const usuarioId = req.user.userId;
    const notificacionId = req.params.id;

    const notificacion = await NotificacionUsuario.findOneAndDelete({
      _id: notificacionId,
      usuario: usuarioId,
    });

    if (!notificacion) {
      return res.status(404).json({ error: "Notificación no encontrada" });
    }

    res.json({
      mensaje: "Notificación eliminada",
      notificacion,
    });
  } catch (error) {
    console.error("Error al eliminar notificación:", error);
    res.status(500).json({
      error: "Error al eliminar notificación",
      mensaje: error.message,
    });
  }
}

/**
 * Eliminar todas las notificaciones de un tipo específico
 * DELETE /api/notificacion/tipo/:tipo
 */
async function eliminarNotificacionesPorTipo(req, res) {
  try {
    const usuarioId = req.user.userId;
    const tipo = req.params.tipo;

    const resultado = await NotificacionUsuario.deleteMany({
      usuario: usuarioId,
      tipo: tipo,
    });

    res.json({
      mensaje: `Eliminadas ${resultado.deletedCount} notificaciones de tipo ${tipo}`,
      eliminadas: resultado.deletedCount,
    });
  } catch (error) {
    console.error("Error al eliminar notificaciones por tipo:", error);
    res.status(500).json({
      error: "Error al eliminar notificaciones",
      mensaje: error.message,
    });
  }
}

/**
 * Limpiar notificaciones antiguas (más de 30 días)
 * DELETE /api/notificacion/limpiar-antiguas
 */
async function limpiarNotificacionesAntiguas(req, res) {
  try {
    const usuarioId = req.user.userId;
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - 30);

    const resultado = await NotificacionUsuario.deleteMany({
      usuario: usuarioId,
      fechaCreacion: { $lt: fechaLimite },
    });

    res.json({
      mensaje: `Eliminadas ${resultado.deletedCount} notificaciones antiguas`,
      eliminadas: resultado.deletedCount,
    });
  } catch (error) {
    console.error("Error al limpiar notificaciones antiguas:", error);
    res.status(500).json({
      error: "Error al limpiar notificaciones",
      mensaje: error.message,
    });
  }
}

module.exports = {
  obtenerFeedNotificaciones,
  obtenerEstadisticas,
  crearNotificacion,
  listarTodasNotificaciones,
  obtenerMisNotificaciones,
  marcarComoLeida,
  marcarTodasComoLeidas,
  eliminarNotificacion,
  eliminarNotificacionesPorTipo,
  limpiarNotificacionesAntiguas,
};
