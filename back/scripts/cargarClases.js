// Ejemplo de script para cargar las clases generadas en la base de datos MongoDB
// Ejecuta este script con Node.js después de configurar tu string de conexión

require("dotenv").config();
const mongoose = require("mongoose");
const Clase = require("../models/modelClase");
const Sede = require("../models/modelSede");
const { clases, sedes } = require("./clasesSeed");

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Error: La variable de entorno MONGODB_URI no está definida.");
  process.exit(1);
}

async function cargarClases() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Conectado a MongoDB");
    await Promise.all([Sede.deleteMany({}), Clase.deleteMany({})]);
    await Sede.insertMany(sedes);
    console.log(`Se insertaron ${sedes.length} sedes.`);
    await Clase.insertMany(clases);
    console.log(`Se insertaron ${clases.length} clases.`);
    await mongoose.disconnect();
    console.log("Desconectado de MongoDB");
  } catch (err) {
    console.error("Error cargando clases:", err);
    process.exit(1);
  }
}

cargarClases();
