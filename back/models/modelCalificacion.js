const mongoose = require("mongoose");

const calificacionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    claseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clase",
      required: true,
    },
    estrellas: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comentario: {
      type: String,
      required: false,
      maxlength: 100,
    },
    profesorId: {
      type: String,
      required: false,
    },
    disciplina: {
      type: String,
      required: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { collection: "calificaciones", versionKey: false }
);

// Índice para evitar calificaciones duplicadas del mismo usuario para la misma clase
calificacionSchema.index({ userId: 1, claseId: 1 }, { unique: true });

module.exports = mongoose.model("Calificacion", calificacionSchema);
