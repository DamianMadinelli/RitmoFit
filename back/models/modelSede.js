const mongoose = require("mongoose");

const sedeSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, unique: true },
    direccion: { type: String, required: true },
  },
  { collection: "sedes", versionKey: false }
);

module.exports = mongoose.model("Sede", sedeSchema);
