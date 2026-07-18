require("dotenv").config();
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const fs = require("fs");
const path = require("path");
const Clase = require("../models/modelClase"); // tu modelo Clase

// Configuración de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Datos base
const barrios = ["Palermo", "Belgrano", "Recoleta"];
const disciplinas = ["Crossfit", "Zumba", "Pilates"];
const instructores = ["Lucía Fernández", "Martín Gómez", "Sofía Pérez"];
const horarios = ["08:00", "10:00", "17:00"];
const duraciones = { Crossfit: 60, Zumba: 45, Pilates: 60 };
const cuposTotales = 20;

// Subir fotos de disciplinas una sola vez
async function subirFotos() {
  const fotosDisciplina = {};
  for (const disciplina of disciplinas) {
    const archivo = path.join(__dirname, "imagenes", `${disciplina.toLowerCase()}.jpg`);
    if (!fs.existsSync(archivo)) continue;

    const resultado = await cloudinary.uploader.upload(archivo, {
      folder: "clases",
      public_id: disciplina.toLowerCase(),
      overwrite: true, // reemplaza si ya existe
    });

    fotosDisciplina[disciplina] = resultado.secure_url;
    console.log(`Foto subida: ${disciplina} -> ${resultado.secure_url}`);
  }
  return fotosDisciplina;
}

// Generar pocas clases
async function generarClases() {
  const fotos = await subirFotos();
  const clases = [];

  const fechaFija = new Date("2025-12-20T00:00:00"); // 15 de octubre de 2025

  for (let i = 0; i < 5; i++) {
    const sede = barrios[i % barrios.length];
    const disciplina = disciplinas[i % disciplinas.length];
    const instructor = instructores[i % instructores.length];
    const hora = horarios[i % horarios.length];

    clases.push({
      sede,
      disciplina,
      fecha: fechaFija,
      hora,
      cuposTotales,
      cuposDisponibles: cuposTotales,
      instructor,
      duracion: duraciones[disciplina],
      usuariosReservados: [],
      calificaciones: [],
      photo: fotos[disciplina] || "",
    });
  }

  return clases;
}

// Conectar Mongo y poblar
async function cargarClases() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.error("No se encontró MONGODB_URI en .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Conectado a MongoDB");

    const clases = await generarClases();
    await Clase.insertMany(clases);
    console.log(`Se insertaron ${clases.length} clases con fotos.`);

    await mongoose.disconnect();
    console.log("Desconectado de MongoDB");
  } catch (err) {
    console.error("Error cargando clases:", err);
    process.exit(1);
  }
}

cargarClases();
