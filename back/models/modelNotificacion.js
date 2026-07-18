const mongoose = require("mongoose");

const notificacionSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true },
    descripcion: { type: String, required: true },
    disciplina: { type: String, required: true },
    tipo: {
      type: String,
      enum: ["motivacional", "informativa", "recordatorio"],
      default: "informativa",
    },
  },
  {
    collection: "notificaciones",
    versionKey: false,
  }
);

// Índice para consultas por disciplina
notificacionSchema.index({ disciplina: 1 });

module.exports = mongoose.model("Notificacion", notificacionSchema);
