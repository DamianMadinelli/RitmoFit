/**
 * @swagger
 * tags:
 *   name: Clases
 *   description: Endpoints para gestión y reserva de clases
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     Clase:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b8"
 *         sede:
 *           type: string
 *           example: "Palermo"
 *         direccion:
 *           type: string
 *           example: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina"
 *         disciplina:
 *           type: string
 *           example: "Yoga"
 *         fecha:
 *           type: string
 *           format: date
 *           example: "2025-09-10"
 *         hora:
 *           type: string
 *           example: "08:30"
 *         cuposTotales:
 *           type: integer
 *           example: 20
 *         cuposDisponibles:
 *           type: integer
 *           example: 5
 *         instructor:
 *           type: string
 *           example: "Juan Torres"
 *         duracion:
 *           type: integer
 *           example: 60
 *         usuariosReservados:
 *           type: array
 *           items:
 *             type: string
 *         calificaciones:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               usuario:
 *                 type: string
 *               puntaje:
 *                 type: integer
 *                 example: 5
 *               comentario:
 *                 type: string
 *                 example: "Excelente clase"
 *
 *     ClaseDetail:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         sede:
 *           type: string
 *         direccion:
 *           type: string
 *         disciplina:
 *           type: string
 *         fecha:
 *           type: string
 *           format: date
 *         hora:
 *           type: string
 *         cuposTotales:
 *           type: integer
 *         cuposDisponibles:
 *           type: integer
 *         instructor:
 *           type: string
 *         duracion:
 *           type: integer
 *         usuariosReservados:
 *           type: array
 *           items:
 *             type: string
 *         calificaciones:
 *           type: array
 *           items:
 *             type: object
 *         averageRating:
 *           type: number
 *           format: float
 *           example: 4.25
 *         ratingCount:
 *           type: integer
 *           example: 4
 */
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const Clase = require("../models/modelClase");
const {
  reservarClase,
  listarClases,
  detalleClase,
  usuariosReservados,
  cancelarReserva,
  checkinClase,
} = require("../controllers/claseController");

/**
 * @swagger
 * /api/clase/{id}/checkin:
 *   post:
 *     summary: Registrar asistencia a una clase mediante check-in
 *     tags: [Clases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la clase
 *     responses:
 *       200:
 *         description: Check-in registrado correctamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Check-in registrado"
 *               clase:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                 sede: "Palermo"
 *                 direccion: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina"
 *                 disciplina: "Yoga"
 *                 fecha: "2025-11-28T00:00:00.000Z"
 *                 hora: "08:30"
 *                 cuposDisponibles: 10
 *                 usuariosReservados: ["64f8c2e2a1b2c3d4e5f6a7b9"]
 *               reserva:
 *                 _id: "750fa3c4a1..."
 *                 estado: "asistida"
 *                 fechaReserva: "2025-11-28T10:15:00.000Z"
 *                 fechaCheckin: "2025-11-28T10:20:00.000Z"
 *       400:
 *         description: La clase ya finalizó o el check-in todavía no está disponible
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Clase no encontrada
 *       409:
 *         description: No hay cupos disponibles
 *       500:
 *         description: Error registrando check-in
 */
router.post("/:id/checkin", authMiddleware, checkinClase);

/**
 * @swagger
 * /api/clase/{id}/cancelar:
 *   delete:
 *     summary: Cancelar una reserva de clase
 *     tags: [Clases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la clase
 *     responses:
 *       200:
 *         description: Reserva cancelada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               clase:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                 direccion: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina"
 *                 usuariosReservados: []
 *                 cuposDisponibles: 6
 *                 photo: "https://res.cloudinary.com/dwws98aku/image/upload/yoga.png"
 *               reserva:
 *                 _id: "750fa3c4a1..."
 *                 estado: "cancelada"
 *       400:
 *         description: No tienes una reserva confirmada para esta clase
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Clase no encontrada
 *       500:
 *         description: Error cancelando reserva
 */
router.delete("/:id/cancelar", authMiddleware, cancelarReserva);

/**
 * @swagger
 * /api/clase:
 *   get:
 *     summary: Listar clases con filtros y paginación
 *     tags: [Clases]
 *     parameters:
 *       - in: query
 *         name: sede
 *         schema:
 *           type: string
 *         description: Filtrar por sede
 *       - in: query
 *         name: disciplina
 *         schema:
 *           type: string
 *         description: Filtrar por disciplina
 *       - in: query
 *         name: fecha
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar por fecha
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Cantidad de resultados por página
 *     responses:
 *       200:
 *         description: Lista de clases
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 clases:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Clase'
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 pages:
 *                   type: integer
 *             example:
 *               clases:
 *                 - _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                   sede: "Palermo"
 *                   direccion: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina"
 *                   disciplina: "Yoga"
 *                   fecha: "2025-09-10"
 *                   hora: "08:30"
 *                   cuposTotales: 20
 *                   cuposDisponibles: 5
 *                   instructor: "Juan Torres"
 *                   duracion: 60
 *                   photo: "https://res.cloudinary.com/dwws98aku/image/upload/yoga.png"
 *                   usuariosReservados: []
 *                   calificaciones: []
 *               total: 1
 *               page: 1
 *               pages: 1
 */
router.get("/", listarClases);

/**
 * @swagger
 * /api/clase/{id}:
 *   get:
 *     summary: Obtener detalle de una clase
 *     tags: [Clases]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la clase
 *     responses:
 *       200:
 *         description: Detalle de la clase
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClaseDetail'
 *             example:
 *               _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *               sede: "Palermo"
 *               direccion: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina"
 *               disciplina: "Yoga"
 *               fecha: "2025-09-10"
 *               hora: "08:30"
 *               cuposTotales: 20
 *               cuposDisponibles: 5
 *               instructor: "Juan Torres"
 *               duracion: 60
 *               photo: "https://res.cloudinary.com/dwws98aku/image/upload/yoga.png"
 *               usuariosReservados: []
 *               calificaciones: []
 *               averageRating: 0
 *               ratingCount: 0
 *       404:
 *         description: Clase no encontrada
 */
router.get("/:id", detalleClase);

/**
 * @swagger
 * /api/clase/{id}/usuarios:
 *   get:
 *     summary: Listar usuarios reservados en una clase
 *     tags: [Clases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la clase
 *     responses:
 *       200:
 *         description: Lista de usuarios reservados
 *         content:
 *           application/json:
 *             example:
 *               usuarios:
 *                 - _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                   name: "Juan Pérez"
 *                   email: "juan@example.com"
 *                   photo: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Clase no encontrada
 */
router.get("/:id/usuarios", authMiddleware, usuariosReservados);

/**
 * @swagger
 * /api/clase/{id}/reservar:
 *   post:
 *     summary: Reservar un cupo en una clase
 *     tags: [Clases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la clase
 *     responses:
 *       200:
 *         description: Reserva exitosa
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               clase:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                 sede: "Palermo"
 *                 direccion: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina"
 *                 disciplina: "Yoga"
 *                 fecha: "2025-09-10"
 *                 hora: "08:30"
 *                 cuposTotales: 20
 *                 cuposDisponibles: 4
 *                 instructor: "Juan Torres"
 *                 duracion: 60
 *                 photo: "https://res.cloudinary.com/dwws98aku/image/upload/yoga.png"
 *                 usuariosReservados: ["64f8c2e2a1b2c3d4e5f6a7b8"]
 *                 calificaciones: []
 *               reserva:
 *                 _id: "750fa3c4a1..."
 *                 estado: "confirmada"
 *                 fechaReserva: "2025-09-01T12:00:00.000Z"
 *       400:
 *         description: La clase ya ocurrió, no hay cupos disponibles o ya tienes una reserva confirmada
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Clase no encontrada
 *       500:
 *         description: Error reservando clase
 */
router.post("/:id/reservar", authMiddleware, reservarClase);

module.exports = router;
