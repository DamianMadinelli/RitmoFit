const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Notificacion = require("../models/modelNotificacion");

dotenv.config();

// 2 notificaciones por cada disciplina
const notificaciones = [
  // Crossfit
  {
    titulo: "💪 ¡Desafío Crossfit semanal!",
    descripcion:
      "Supera tus límites con nuestro WOD especial. Cada clase es una nueva oportunidad de mejorar.",
    disciplina: "Crossfit",
    tipo: "motivacional",
  },
  {
    titulo: "🏋️ Mejora tu técnica en Crossfit",
    descripcion:
      "Perfecciona tus movimientos con la guía de nuestros instructores certificados.",
    disciplina: "Crossfit",
    tipo: "informativa",
  },

  // Zumba
  {
    titulo: "💃 ¡Baila sin parar con Zumba!",
    descripcion:
      "Nuevas coreografías y los mejores ritmos latinos te esperan en cada clase.",
    disciplina: "Zumba",
    tipo: "motivacional",
  },
  {
    titulo: "🎵 Zumba Party está por comenzar",
    descripcion:
      "Prepárate para quemar calorías mientras te diviertes al máximo.",
    disciplina: "Zumba",
    tipo: "informativa",
  },

  // Pilates
  {
    titulo: "🧘 Fortalece tu core con Pilates",
    descripcion:
      "Trabaja tu centro, mejora tu postura y siente la diferencia en cada movimiento.",
    disciplina: "Pilates",
    tipo: "motivacional",
  },
  {
    titulo: "✨ Pilates para tu bienestar",
    descripcion:
      "Estiramientos profundos y ejercicios controlados para tu cuerpo y mente.",
    disciplina: "Pilates",
    tipo: "informativa",
  },

  // Yoga
  {
    titulo: "🕉️ Encuentra tu equilibrio con Yoga",
    descripcion:
      "Conecta cuerpo y mente en una práctica que transforma desde adentro.",
    disciplina: "Yoga",
    tipo: "motivacional",
  },
  {
    titulo: "🌅 Yoga para renovar energías",
    descripcion:
      "Posturas avanzadas y secuencias fluidas para elevar tu práctica.",
    disciplina: "Yoga",
    tipo: "informativa",
  },

  // Funcional
  {
    titulo: "🔥 Entrenamiento funcional intenso",
    descripcion:
      "Circuitos diseñados para trabajar todo tu cuerpo de forma eficiente.",
    disciplina: "Funcional",
    tipo: "motivacional",
  },
  {
    titulo: "💯 Funcional con variedad",
    descripcion:
      "Kettlebells, TRX y más equipamiento para mantener tu rutina fresca.",
    disciplina: "Funcional",
    tipo: "informativa",
  },

  // Spinning
  {
    titulo: "🚴 Spinning de alto rendimiento",
    descripcion:
      "Pedalea al ritmo de la música y alcanza tu mejor versión cardiovascular.",
    disciplina: "Spinning",
    tipo: "motivacional",
  },
  {
    titulo: "⚡ Power Spinning te espera",
    descripcion:
      "Intervalos desafiantes que pondrán a prueba tu resistencia y determinación.",
    disciplina: "Spinning",
    tipo: "informativa",
  },
];

async function seedNotificaciones() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado a MongoDB");

    // Limpiar colección de notificaciones
    const resultado = await Notificacion.deleteMany({});
    console.log(`🗑️  ${resultado.deletedCount} notificaciones anteriores eliminadas`);

    // Insertar nuevas notificaciones
    const notificacionesCreadas = await Notificacion.insertMany(notificaciones);

    console.log(`\n✅ ${notificacionesCreadas.length} notificaciones creadas exitosamente`);

    // Agrupar por disciplina
    const porDisciplina = notificacionesCreadas.reduce((acc, notif) => {
      acc[notif.disciplina] = (acc[notif.disciplina] || 0) + 1;
      return acc;
    }, {});

    console.log("\n📋 Resumen por disciplina:");
    Object.entries(porDisciplina).forEach(([disciplina, count]) => {
      console.log(`  - ${disciplina}: ${count} notificaciones`);
    });

    console.log("\n📌 Cómo funciona:");
    console.log("   1. El frontend consulta GET /api/notificacion/feed cada 6 minutos");
    console.log("   2. Si el usuario tiene 3+ reservas de una disciplina, recibe una notificación aleatoria");
    console.log("   3. Las notificaciones rotan automáticamente\n");

    await mongoose.connection.close();
    console.log("✅ Conexión cerrada");
  } catch (error) {
    console.error("❌ Error al crear notificaciones:", error);
    process.exit(1);
  }
}

// Ejecutar el seed
seedNotificaciones();
