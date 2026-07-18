const Sede = require("../models/modelSede");

async function listarSedes(req, res) {
  try {
    const sedes = await Sede.find().sort({ nombre: 1 });
    res.json({ sedes });
  } catch (err) {
    console.error("Error listando sedes:", err);
    res.status(500).json({ error: "Error listando sedes" });
  }
}

module.exports = {
  listarSedes,
};
