require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/modelUser");
const Reserva = require("../models/modelReserva");
const Clase = require("../models/modelClase");
const NotificacionUsuario = require("../models/modelNotificacionUsuario");

// Configuración
const EMAIL_USUARIO = "facunfas@gmail.com";
const HORAS_A_SUMAR = 1;

async function main() {
  console.log("🚀 Conectando a la base de datos...");
  
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado a MongoDB\n");

    // 1. Buscar usuario
    console.log(`🔍 Buscando usuario: ${EMAIL_USUARIO}`);
    const usuario = await User.findOne({ email: EMAIL_USUARIO });
    
    if (!usuario) {
      console.error("❌ Usuario no encontrado");
      process.exit(1);
    }
    
    console.log(`✅ Usuario encontrado: ${usuario.name}\n`);

    // 2. Buscar reservas confirmadas
    console.log("🔍 Buscando reservas confirmadas...");
    const reservas = await Reserva.find({
      usuario: usuario._id,
      estado: "confirmada"
    }).populate("clase");

    if (reservas.length === 0) {
      console.log("ℹ️  No hay reservas confirmadas para este usuario");
      await mongoose.connection.close();
      return;
    }

    console.log(`✅ Encontradas ${reservas.length} reservas confirmadas\n`);

    // 2.5. Limpiar notificaciones de cambio de horario anteriores
    console.log("🧹 Limpiando notificaciones de cambio de horario anteriores...");
    const notificacionesEliminadas = await NotificacionUsuario.deleteMany({
      tipo: "cambio_horario"
    });
    console.log(`✅ Eliminadas ${notificacionesEliminadas.deletedCount} notificaciones anteriores\n`);

    // 3. Modificar horarios
    console.log("⏰ Modificando horarios...");
    console.log("═".repeat(60));

    const notificaciones = [];

    for (const reserva of reservas) {
      const clase = reserva.clase;
      const [hora, minuto] = clase.hora.split(":").map(Number);
      
      const nuevaHora = (hora + HORAS_A_SUMAR) % 24;
      const nuevaHoraStr = `${String(nuevaHora).padStart(2, "0")}:${String(minuto).padStart(2, "0")}`;
      
      console.log(`\n📋 ${clase.disciplina} - ${clase.sede}`);
      console.log(`   Fecha: ${clase.fecha.toLocaleDateString()}`);
      console.log(`   Horario: ${clase.hora} → ${nuevaHoraStr}`);
      
      const horaAnterior = clase.hora;
      clase.hora = nuevaHoraStr;
      await clase.save();
      
      console.log(`   ✅ Actualizado`);

      // Crear notificación para TODOS los usuarios de la clase
      const usuariosAfectados = clase.usuariosReservados;
      
      for (const usuarioId of usuariosAfectados) {
        const notificacion = new NotificacionUsuario({
          usuario: usuarioId,
          titulo: "Cambio de horario",
          mensaje: `Tu clase de ${clase.disciplina} en ${clase.sede} ha sido modificada. Nuevo horario: ${nuevaHoraStr} (antes: ${horaAnterior})`,
          tipo: "cambio_horario",
          clase: clase._id,
          leida: false,
        });
        
        notificaciones.push(notificacion);
      }
    }

    // 4. Guardar todas las notificaciones
    if (notificaciones.length > 0) {
      await NotificacionUsuario.insertMany(notificaciones);
      console.log(`\n📨 Se crearon ${notificaciones.length} notificaciones para los usuarios afectados`);
    }

    console.log("\n" + "═".repeat(60));
    console.log(`\n✅ Se modificaron ${reservas.length} clases exitosamente!`);

  } catch (error) {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Desconectado de MongoDB");
  }
}

main();
