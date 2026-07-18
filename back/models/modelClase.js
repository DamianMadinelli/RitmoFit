const mongoose = require("mongoose");

const classSchema = new mongoose.Schema(
  {
    sede: { type: String, required: true },
    direccion: { type: String, required: true },
    disciplina: { type: String, required: true },
    fecha: { type: Date, required: true },
    hora: { type: String, required: true }, // formato "HH:mm"
    cuposTotales: { type: Number, required: true },
    cuposDisponibles: { type: Number, required: true },
    photo: { type: String, required: false },
    instructor: { type: String, required: true },
    duracion: { type: Number, required: true }, // minutos
    usuariosReservados: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    calificaciones: [
      {
        usuario: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        puntaje: { type: Number, min: 1, max: 5 },
        comentario: { type: String },
      },
    ],
  },
  { collection: "clases", versionKey: false }
);

module.exports = mongoose.model("Clase", classSchema);
