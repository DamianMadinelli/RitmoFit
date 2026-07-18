const mongoose = require("mongoose");
const Calificacion = require("../models/modelCalificacion");
const Clase = require("../models/modelClase");
const User = require("../models/modelUser");

function buildHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Crear una nueva calificación para una clase
 */
async function crearCalificacion(req, res) {
  const userId = req.user.userId;
  const { claseId, estrellas, comentario } = req.body;

  try {
    // Validar campos requeridos
    if (!claseId) {
      return res.status(400).json({ error: "claseId es requerido" });
    }

    if (!estrellas || estrellas < 1 || estrellas > 5) {
      return res
        .status(400)
        .json({ error: "estrellas debe ser un número entre 1 y 5" });
    }

    if (comentario && comentario.length > 100) {
      return res
        .status(400)
        .json({ error: "comentario no puede superar 100 caracteres" });
    }

    // Validar que la clase existe
    const clase = await Clase.findById(claseId);
    if (!clase) {
      return res.status(404).json({ error: "Clase no encontrada" });
    }

    // Validar que el usuario existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Crear la calificación
    const calificacion = new Calificacion({
      userId,
      claseId,
      estrellas,
      comentario: comentario || "",
      profesorId: clase.instructor,
      disciplina: clase.disciplina,
    });

    await calificacion.save();

    res.status(201).json({
      success: true,
      message: "Calificación creada exitosamente",
      calificacion,
    });
  } catch (err) {
    console.error("Error creando calificación:", err);

    // Si es error de duplicado, devolver mensaje claro
    if (err.code === 11000) {
      return res.status(400).json({
        error: "Ya has calificado esta clase",
      });
    }

    res.status(500).json({ error: "Error creando calificación" });
  }
}

/**
 * Obtener calificaciones de una clase
 */
async function obtenerCalificacionesPorClase(req, res) {
  const { claseId } = req.params;

  try {
    // Validar que la clase existe
    const clase = await Clase.findById(claseId);
    if (!clase) {
      return res.status(404).json({ error: "Clase no encontrada" });
    }

    // Obtener calificaciones con información del usuario
    const calificaciones = await Calificacion.find({ claseId })
      .populate("userId", "name email photo")
      .sort({ createdAt: -1 });

    // Calcular promedio de estrellas
    const promedio =
      calificaciones.length > 0
        ? (
            calificaciones.reduce((sum, cal) => sum + cal.estrellas, 0) /
            calificaciones.length
          ).toFixed(2)
        : 0;

    res.json({
      success: true,
      claseId,
      clase: {
        _id: clase._id,
        disciplina: clase.disciplina,
        instructor: clase.instructor,
        fecha: clase.fecha,
        hora: clase.hora,
        sede: clase.sede,
      },
      calificaciones,
      estadisticas: {
        total: calificaciones.length,
        promedio: parseFloat(promedio),
      },
    });
  } catch (err) {
    console.error("Error obteniendo calificaciones:", err);
    res.status(500).json({ error: "Error obteniendo calificaciones" });
  }
}

/**
 * Obtener calificaciones de un usuario
 */
async function obtenerCalificacionesUsuario(req, res) {
  const userId = req.user.userId;

  try {
    // Obtener calificaciones del usuario autenticado
    const calificaciones = await Calificacion.find({ userId })
      .populate("claseId", "disciplina instructor fecha hora sede")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      userId,
      calificaciones,
      total: calificaciones.length,
    });
  } catch (err) {
    console.error("Error obteniendo calificaciones del usuario:", err);
    res
      .status(500)
      .json({ error: "Error obteniendo calificaciones del usuario" });
  }
}

/**
 * Actualizar una calificación
 */
async function actualizarCalificacion(req, res) {
  const userId = req.user.userId;
  const { calificacionId } = req.params;
  const { estrellas, comentario } = req.body;

  try {
    // Validar campos
    if (estrellas && (estrellas < 1 || estrellas > 5)) {
      return res
        .status(400)
        .json({ error: "estrellas debe ser un número entre 1 y 5" });
    }

    if (comentario && comentario.length > 100) {
      return res
        .status(400)
        .json({ error: "comentario no puede superar 100 caracteres" });
    }

    // Buscar la calificación
    const calificacion = await Calificacion.findById(calificacionId);
    if (!calificacion) {
      return res.status(404).json({ error: "Calificación no encontrada" });
    }

    // Validar que el usuario es el dueño de la calificación
    if (calificacion.userId.toString() !== userId) {
      return res
        .status(403)
        .json({ error: "No tienes permiso para actualizar esta calificación" });
    }

    // Actualizar campos
    if (estrellas) calificacion.estrellas = estrellas;
    if (comentario !== undefined) calificacion.comentario = comentario;

    await calificacion.save();

    res.json({
      success: true,
      message: "Calificación actualizada exitosamente",
      calificacion,
    });
  } catch (err) {
    console.error("Error actualizando calificación:", err);
    res.status(500).json({ error: "Error actualizando calificación" });
  }
}

/**
 * Eliminar una calificación
 */
async function eliminarCalificacion(req, res) {
  const userId = req.user.userId;
  const { calificacionId } = req.params;

  try {
    // Buscar la calificación
    const calificacion = await Calificacion.findById(calificacionId);
    if (!calificacion) {
      return res.status(404).json({ error: "Calificación no encontrada" });
    }

    // Validar que el usuario es el dueño de la calificación
    if (calificacion.userId.toString() !== userId) {
      return res
        .status(403)
        .json({ error: "No tienes permiso para eliminar esta calificación" });
    }

    await Calificacion.findByIdAndDelete(calificacionId);

    res.json({
      success: true,
      message: "Calificación eliminada exitosamente",
    });
  } catch (err) {
    console.error("Error eliminando calificación:", err);
    res.status(500).json({ error: "Error eliminando calificación" });
  }
}

/**
 * Obtener calificaciones de un profesor (por disciplina e instructor)
 */
async function obtenerCalificacionesProfesor(req, res) {
  const { instructor, disciplina } = req.query;

  try {
    const filter = {};
    if (instructor) filter.profesorId = instructor;
    if (disciplina) filter.disciplina = disciplina;

    if (Object.keys(filter).length === 0) {
      return res.status(400).json({
        error:
          "Se requiere al menos un parámetro: instructor o disciplina",
      });
    }

    const calificaciones = await Calificacion.find(filter)
      .populate("userId", "name email photo")
      .populate("claseId", "fecha hora sede")
      .sort({ createdAt: -1 });

    const promedio =
      calificaciones.length > 0
        ? (
            calificaciones.reduce((sum, cal) => sum + cal.estrellas, 0) /
            calificaciones.length
          ).toFixed(2)
        : 0;

    res.json({
      success: true,
      filtro: filter,
      calificaciones,
      estadisticas: {
        total: calificaciones.length,
        promedio: parseFloat(promedio),
      },
    });
  } catch (err) {
    console.error("Error obteniendo calificaciones del profesor:", err);
    res
      .status(500)
      .json({ error: "Error obteniendo calificaciones del profesor" });
  }
}

module.exports = {
  crearCalificacion,
  obtenerCalificacionesPorClase,
  obtenerCalificacionesUsuario,
  actualizarCalificacion,
  eliminarCalificacion,
  obtenerCalificacionesProfesor,
};
