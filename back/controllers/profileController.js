const User = require("../models/modelUser");
const Clase = require("../models/modelClase");
const Reserva = require("../models/modelReserva");
const { performCheckin, getClaseInicioYFin } = require("./claseController");

const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const { createAndSaveOtp } = require("../utils/otp");
const { sendOtpEmail } = require("../utils/mailer");

function sanitizeUser(userDoc) {
  const user = userDoc?.toObject ? userDoc.toObject() : userDoc;
  if (!user) return null;

  return {
    _id: user._id,
    email: user.email,
    name: user.name,
    photo: user.photo,
    alturaCm: user.alturaCm,
    pesoKg: user.pesoKg,
    edad: user.edad,
    verified: user.verified,
    pendingEmail: user.pendingEmail,
    clasesAgendadas: user.clasesAgendadas || [],
    clasesAsistidas: user.clasesAsistidas || [],
  };
}

async function updateProfile(req, res) {
  const userId = req.user.userId;
  const { name, email, alturaCm, pesoKg, edad } = req.body;
  const photo = req.file ? req.file.path : undefined;

  if (!name && !email && !alturaCm && !pesoKg && !edad && !photo) {
    return res
      .status(400)
      .json({ error: "Debes enviar al menos un campo a actualizar" });
  }

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

    let emailChanged = false;
    if (email && email !== user.email) {
      // Verificar que el nuevo email no esté en uso
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ error: "El nuevo email ya está en uso" });
      }
      // Guardar en pendingEmail y enviar OTP
      user.pendingEmail = email;
      const code = await createAndSaveOtp(email);
      await sendOtpEmail(email, code);
      emailChanged = true;
    }
    if (name) user.name = name;
    if (alturaCm !== undefined) user.alturaCm = alturaCm;
    if (pesoKg !== undefined) user.pesoKg = pesoKg;
    if (edad !== undefined) user.edad = edad;
    if (photo) user.photo = photo;

    await user.save();

    const safeUser = sanitizeUser(user);

    if (emailChanged) {
      return res.json({
        success: true,
        message: "OTP enviado al nuevo email. Cambios restantes aplicados.",
        user: safeUser,
      });
    }

    return res.json({ success: true, user: safeUser });
  } catch (err) {
    console.error("Error actualizando perfil:", err);
    res.status(500).json({ error: "Error actualizando perfil" });
  }
}

// Confirmar cambio de email con OTP
async function confirmEmailChange(req, res) {
  const userId = req.user.userId;
  const { code } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user || !user.pendingEmail) {
      return res
        .status(400)
        .json({ error: "No hay cambio de email pendiente" });
    }
    // Validar OTP para el pendingEmail
    const Otp = require("../models/modelOtp");
    const otp = await Otp.findOne({
      email: user.pendingEmail,
      code,
      used: false,
    });
    if (!otp) {
      return res.status(400).json({ error: "Código inválido" });
    }
    if (otp.expiresAt < new Date()) {
      return res.status(400).json({ error: "Código expirado" });
    }
    // Actualizar email y limpiar pendingEmail
    user.email = user.pendingEmail;
    user.pendingEmail = undefined;
    await user.save();
    otp.used = true;
    await otp.save();
    return res.json({
      success: true,
      message: "Email actualizado correctamente",
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("Error confirmando cambio de email:", err);
    res.status(500).json({ error: "Error confirmando cambio de email" });
  }
}

async function getProfile(req, res) {
  const userId = req.user.userId;
  try {
    const user = await User.findById(userId).select("-__v");
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(sanitizeUser(user));
  } catch (err) {
    console.error("Error consultando perfil:", err);
    res.status(500).json({ error: "Error consultando perfil" });
  }
}

// Historial de clases asistidas por el usuario logueado
// TODO: Revisar esto
// Según Swagger hay filtros de sede, disciplina, hora, página, límite, etc. Pero el código sólo tiene desde y hasta.

async function getHistorialClases(req, res) {
  try {
    const userId = req.user.userId; // viene del middleware JWT
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const { desde, hasta } = req.query;

    const filter = { _id: { $in: user.clasesAsistidas } };

    if (desde || hasta) {
      filter.fecha = {};
      if (desde) filter.fecha.$gte = new Date(`${desde}T00:00:00.000Z`);
      if (hasta) filter.fecha.$lte = new Date(`${hasta}T23:59:59.999Z`);
    }

    // Buscar solo las clases cuyos IDs estén en clasesAsistidas
    const clases = await Clase.find(filter).sort({ fecha: -1, hora: -1 });

    // Para cada clase, obtener la información de la reserva asociada (especialmente fechaCheckin)
    const clasesConReserva = await Promise.all(
      clases.map(async (clase) => {
        const claseObj = clase.toObject ? clase.toObject() : clase;
        
        // Buscar la reserva del usuario para esta clase
        const reserva = await Reserva.findOne({
          usuario: userId,
          clase: clase._id,
        });

        if (reserva) {
          claseObj.fechaCheckin = reserva.fechaCheckin;
          claseObj.estadoReserva = reserva.estado;
        }

        return claseObj;
      })
    );

    res.json(clasesConReserva); // devuelve array de objetos Clase con info de reserva
  } catch (err) {
    console.error("Error obteniendo historial de clases:", err);
    res.status(500).json({ error: "Error obteniendo historial" });
  }
}

async function getReservas(req, res) {
  const userId = req.user.userId;

  try {
    const ahora = new Date();

    // Obtener reservas desde el modelo de Reserva y popular la clase
    const reservas = await Reserva.find({ usuario: userId })
      .populate({
        path: "clase",
        select:
          "sede direccion disciplina fecha hora cuposTotales cuposDisponibles instructor duracion photo",
      })
      .sort({ createdAt: -1 }); // Las más recientes primero

    // Actualizar estados de reservas expiradas
    let reservasActualizadas = false;
    for (const reserva of reservas) {
      if (reserva.estado !== "confirmada" || !reserva.clase) {
        continue;
      }

      const { fin } = getClaseInicioYFin(reserva.clase);

      if (ahora.getTime() > fin.getTime()) {
        reserva.estado = "expirada";
        await reserva.save();
        reservasActualizadas = true;
      }
    }

    // Mantener compatibilidad: sincronizar con clasesAgendadas del usuario si es necesario
    /*if (reservasActualizadas) {
      const user = await User.findById(userId);
      for (const ca of user.clasesAgendadas) {
        if (ca.estado === "confirmada") {
          const claseCorrespondiente = await Clase.findById(ca.clase);
          if (claseCorrespondiente && claseCorrespondiente.fecha < ahora) {
            ca.estado = "expirada";
          }
        }
      }
      await user.save();
    }*/

    // Formatear respuesta para mantener compatibilidad con el frontend
    const reservasFormateadas = reservas.map((reserva) => ({
      _id: reserva._id,
      clase: reserva.clase,
      estado: reserva.estado,
      fechaReserva: reserva.fechaReserva,
      fechaCheckin: reserva.fechaCheckin,
      createdAt: reserva.createdAt,
      updatedAt: reserva.updatedAt,
    }));

    res.json({ reservas: reservasFormateadas });
  } catch (err) {
    console.error("Error trayendo reservas:", err);
    res.status(500).json({ error: "Error trayendo reservas" });
  }
}

async function asistirClase(req, res) {
  const userId = req.user.userId; // 🔹 del authMiddleware
  const { claseId } = req.body;

  if (!claseId)
    return res.status(400).json({ error: "Debes enviar el id de la clase" });

  try {
    const { user } = await performCheckin({ userId, claseId });
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error("Error registrando asistencia desde perfil:", err);
    }
    res
      .status(status)
      .json({ error: err.message || "Error registrando asistencia" });
  }
}

module.exports = {
  updateProfile,
  getProfile,
  getHistorialClases,
  getReservas,
  asistirClase,
  confirmEmailChange,
};
