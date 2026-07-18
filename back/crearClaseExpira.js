require("dotenv").config();
const mongoose = require("mongoose");
const Clase = require("./models/modelClase");

async function crearClaseQueExpira() {
  try {
    console.log("🔗 Conectando a MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado a MongoDB");
    
    // Calcular fecha que expire en 10 minutos
    const ahora = new Date();
    const fechaExpiracion = new Date(ahora.getTime() + 10 * 60 * 1000); // +10 minutos
    const hora = String(fechaExpiracion.getHours()).padStart(2, '0') + ':' + 
                 String(fechaExpiracion.getMinutes()).padStart(2, '0');

    const claseTemp = new Clase({
      sede: "Sede Test",
      disciplina: "🚨 CLASE EXPIRA EN 10 MIN",
      fecha: fechaExpiracion,
      hora: hora,
      cuposTotales: 3,
      cuposDisponibles: 3,
      photo: "https://res.cloudinary.com/dwws98aku/image/upload/v1757999886/clases/crossfit.jpg",
      instructor: "Instructor Test",
      duracion: 60,
      usuariosReservados: [],
      calificaciones: []
    });

    await claseTemp.save();
    
    console.log("\n🎯 ¡CLASE CREADA EXITOSAMENTE!");
    console.log("====================================");
    console.log(`📋 ID: ${claseTemp._id}`);
    console.log(`🏃 Disciplina: ${claseTemp.disciplina}`);
    console.log(`📍 Sede: ${claseTemp.sede}`);
    console.log(`⏰ Expira: ${fechaExpiracion.toLocaleString('es-AR')}`);
    console.log(`👥 Cupos: ${claseTemp.cuposDisponibles}/${claseTemp.cuposTotales}`);
    console.log("====================================");
    console.log("⚡ ¡Tienes 10 minutos para reservar y probar!");
    
    await mongoose.disconnect();
    console.log("🔴 Desconectado de MongoDB");
    
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
}

crearClaseQueExpira();