const mongoose = require("mongoose");

const reservaSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clase",
      required: true,
    },
    estado: {
      type: String,
      enum: ["confirmada", "cancelada", "expirada", "asistida"],
      default: "confirmada",
    },
    fechaReserva: {
      type: Date,
      default: Date.now,
    },
    fechaCheckin: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "reservas",
    versionKey: false,
    timestamps: true, // Esto agrega createdAt y updatedAt automáticamente
  }
);

// Índice único para evitar reservas duplicadas para la misma clase y usuario
reservaSchema.index({ usuario: 1, clase: 1 }, { unique: true });

module.exports = mongoose.model("Reserva", reservaSchema);
