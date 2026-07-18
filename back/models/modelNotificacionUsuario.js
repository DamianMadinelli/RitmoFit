const mongoose = require("mongoose");

const notificacionUsuarioSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    titulo: { type: String, required: true },
    mensaje: { type: String, required: true },
    tipo: {
      type: String,
      enum: ["cambio_horario", "cancelacion", "recordatorio", "general"],
      default: "general",
    },
    leida: { type: Boolean, default: false },
    clase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clase",
      required: false,
    },
    fechaCreacion: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: "notificaciones_usuarios",
    versionKey: false,
  }
);

// Índice para consultas por usuario
notificacionUsuarioSchema.index({ usuario: 1, leida: 1 });

module.exports = mongoose.model("NotificacionUsuario", notificacionUsuarioSchema);
