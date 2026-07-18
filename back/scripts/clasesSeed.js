// Script para generar y cargar clases en MongoDB usando Mongoose
// No realiza la conexión automáticamente. Debes importar este array y usar Clase.insertMany(clases) en tu propio script de conexión.
//
// Pasos sugeridos:
// 1. Copia este archivo en tu proyecto.
// 2. En tu script de conexión, importa el modelo Clase y este array.
// 3. Ejecuta: await Clase.insertMany(clases);
//
// Ejemplo:
// const mongoose = require('mongoose');
// const Clase = require('./models/modelClase');
// const { clases } = require('./scripts/clasesSeed');
// mongoose.connect('TU_MONGO_URI').then(() => Clase.insertMany(clases));

const sedes = [
  {
    nombre: "Palermo",
    direccion:
      "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Belgrano",
    direccion:
      "Av. Cabildo 2020, Belgrano, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Recoleta",
    direccion:
      "Avenida Callao 1200, Recoleta, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Caballito",
    direccion:
      "Av. Rivadavia 5050, Caballito, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Villa Crespo",
    direccion:
      "Av. Corrientes 5600, Villa Crespo, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "San Telmo",
    direccion:
      "Estados Unidos 755, San Telmo, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Almagro",
    direccion:
      "Av. Corrientes 4200, Almagro, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Núñez",
    direccion:
      "Av. del Libertador 6800, Núñez, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Boedo",
    direccion:
      "Av. San Juan 3600, Boedo, Ciudad Autónoma de Buenos Aires, Argentina",
  },
  {
    nombre: "Colegiales",
    direccion:
      "Av. Federico Lacroze 2900, Colegiales, Ciudad Autónoma de Buenos Aires, Argentina",
  },
];

const sedesKeys = sedes.map((s) => s.nombre);
const direccionPorSede = sedes.reduce((acc, sede) => {
  acc[sede.nombre] = sede.direccion;
  return acc;
}, {});

const disciplinas = [
  "Crossfit",
  "Zumba",
  "Pilates",
  "Yoga",
  "Funcional",
  "Spinning",
];

const instructores = [
  "Lucía Fernández",
  "Martín Gómez",
  "Sofía Pérez",
  "Juan Torres",
  "Carla Díaz",
  "Diego López",
  "Valeria Castro",
  "Federico Ruiz",
  "Mariana Sosa",
  "Pablo Acosta",
  "Florencia Rivas",
  "Gustavo Molina",
  "Andrea Ponce",
  "Matías Herrera",
  "Paula Varela",
  "Javier Medina",
  "Cecilia Romero",
  "Agustín Silva",
  "Natalia Duarte",
  "Leandro Aguirre",
];

// Asignar hasta 2 disciplinas por instructor
const instructorDisciplinas = {};
let disciplinaIndex = 0;
instructores.forEach((inst, i) => {
  instructorDisciplinas[inst] = [
    disciplinas[disciplinaIndex % disciplinas.length],
    disciplinas[(disciplinaIndex + 1) % disciplinas.length],
  ];
  disciplinaIndex++;
});

const horarios = {
  manana: ["08:00", "10:30"],
  tarde: ["14:00", "16:30"],
  noche: ["19:00", "21:30"],
};

const duraciones = {
  Crossfit: 60,
  Zumba: 45,
  Pilates: 60,
  Yoga: 60,
  Funcional: 45,
  Spinning: 45,
};

const disciplinaFotos = {
  Crossfit: "https://res.cloudinary.com/dwws98aku/image/upload/crossfit.png",
  Zumba: "https://res.cloudinary.com/dwws98aku/image/upload/zumba.png",
  Pilates: "https://res.cloudinary.com/dwws98aku/image/upload/pilates.png",
  Yoga: "https://res.cloudinary.com/dwws98aku/image/upload/yoga.png",
  Funcional: "https://res.cloudinary.com/dwws98aku/image/upload/funcional.png",
  Spinning: "https://res.cloudinary.com/dwws98aku/image/upload/spinning.png",
};

const cuposTotales = 20;

function getFechasEntre(inicio, fin) {
  const fechas = [];
  let cursor = new Date(inicio);
  const finTime = fin.getTime();

  while (cursor.getTime() <= finTime) {
    fechas.push(new Date(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return fechas;
}

const inicio = new Date(Date.UTC(2025, 10, 20));
const fin = new Date(Date.UTC(2025, 11, 31));
const todasFechas = getFechasEntre(inicio, fin);

const clases = [];

todasFechas.forEach((fecha) => {
  const dia = fecha.getUTCDay(); // 0=domingo, 1=lunes, ... 6=sábado
  sedesKeys.forEach((sede) => {
    // Lunes a viernes: todos los turnos. Sábados: solo mañana
    const turnos =
      dia >= 1 && dia <= 5
        ? ["manana", "tarde", "noche"]
        : dia === 6
        ? ["manana"]
        : [];
    turnos.forEach((turno) => {
      horarios[turno].forEach((hora) => {
        // 2 clases por turno por sede
        for (let i = 0; i < 2; i++) {
          // Seleccionar disciplina e instructor
          const baseDia = fecha.getUTCDate();
          const disciplina =
            disciplinas[
              (baseDia + i + sedesKeys.indexOf(sede)) % disciplinas.length
            ];
          // Buscar instructores que enseñan esa disciplina
          const posibles = instructores.filter((inst) =>
            instructorDisciplinas[inst].includes(disciplina)
          );
          const instructor = posibles[(baseDia + i) % posibles.length];
          clases.push({
            sede,
            direccion: direccionPorSede[sede],
            disciplina,
            fecha,
            hora,
            cuposTotales,
            cuposDisponibles: cuposTotales,
            instructor,
            duracion: duraciones[disciplina],
            photo: disciplinaFotos[disciplina],
            usuariosReservados: [],
            calificaciones: [],
          });
        }
      });
    });
  });
});

module.exports = { clases, sedes };
