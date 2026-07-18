const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    password: { type: String, required: true },
    verified: { type: Boolean, default: false },
    photo: { type: String, required: false },
    refreshToken: { type: String, required: false },
    pendingEmail: { type: String, required: false }, // Nuevo email pendiente de validación
    alturaCm: { type: Number },
    pesoKg: { type: Number },
    edad: { type: Number },
    clasesAsistidas: [{ type: mongoose.Schema.Types.ObjectId, ref: "Clase" }],
    clasesAgendadas: [{ type: mongoose.Schema.Types.ObjectId, ref: "Reserva" }],
  },
  { collection: "users", versionKey: false }
);

module.exports = mongoose.model("User", userSchema);
