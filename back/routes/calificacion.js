/**
 * @swagger
 * tags:
 *   name: Calificaciones
 *   description: Endpoints para gestión de calificaciones de clases
 * components:
 *   schemas:
 *     Calificacion:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b8"
 *         userId:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b7"
 *           description: ID del usuario que calificó
 *         claseId:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b9"
 *           description: ID de la clase calificada
 *         estrellas:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *           example: 4
 *         comentario:
 *           type: string
 *           maxLength: 100
 *           example: "Excelente clase, muy recomendada"
 *         profesorId:
 *           type: string
 *           example: "Juan Torres"
 *         disciplina:
 *           type: string
 *           example: "Yoga"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2025-11-26T10:30:00.000Z"
 */
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  crearCalificacion,
  obtenerCalificacionesPorClase,
  obtenerCalificacionesUsuario,
  actualizarCalificacion,
  eliminarCalificacion,
  obtenerCalificacionesProfesor,
} = require("../controllers/calificacionController");

/**
 * @swagger
 * /api/calificacion:
 *   post:
 *     summary: Crear una nueva calificación para una clase
 *     tags: [Calificaciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - claseId
 *               - estrellas
 *             properties:
 *               claseId:
 *                 type: string
 *                 example: "64f8c2e2a1b2c3d4e5f6a7b9"
 *               estrellas:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comentario:
 *                 type: string
 *                 maxLength: 100
 *                 example: "Excelente clase"
 *     responses:
 *       201:
 *         description: Calificación creada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Calificación creada exitosamente"
 *               calificacion:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7c0"
 *                 userId: "64f8c2e2a1b2c3d4e5f6a7b7"
 *                 claseId: "64f8c2e2a1b2c3d4e5f6a7b9"
 *                 estrellas: 5
 *                 comentario: "Excelente clase"
 *                 profesorId: "Juan Torres"
 *                 disciplina: "Yoga"
 *                 createdAt: "2025-11-26T10:30:00.000Z"
 *       400:
 *         description: Validación fallida o calificación duplicada
 *         content:
 *           application/json:
 *             examples:
 *               validacion:
 *                 value:
 *                   error: "estrellas debe ser un número entre 1 y 5"
 *               duplicada:
 *                 value:
 *                   error: "Ya has calificado esta clase"
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Clase o usuario no encontrado
 *       500:
 *         description: Error creando calificación
 */
router.post("/", authMiddleware, crearCalificacion);

/**
 * @swagger
 * /api/calificacion/usuario/mis-calificaciones:
 *   get:
 *     summary: Obtener todas las calificaciones del usuario autenticado
 *     tags: [Calificaciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Calificaciones del usuario obtenidas exitosamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               userId: "64f8c2e2a1b2c3d4e5f6a7b7"
 *               calificaciones:
 *                 - _id: "64f8c2e2a1b2c3d4e5f6a7c0"
 *                   userId: "64f8c2e2a1b2c3d4e5f6a7b7"
 *                   claseId:
 *                     _id: "64f8c2e2a1b2c3d4e5f6a7b9"
 *                     disciplina: "Yoga"
 *                     instructor: "Juan Torres"
 *                     fecha: "2025-11-28T00:00:00.000Z"
 *                     hora: "08:30"
 *                   estrellas: 5
 *                   comentario: "Excelente clase"
 *                   createdAt: "2025-11-26T10:30:00.000Z"
 *               total: 1
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error obteniendo calificaciones
 */
router.get("/usuario/mis-calificaciones", authMiddleware, obtenerCalificacionesUsuario);

/**
 * @swagger
 * /api/calificacion/profesor:
 *   get:
 *     summary: Obtener calificaciones de un profesor
 *     tags: [Calificaciones]
 *     parameters:
 *       - in: query
 *         name: instructor
 *         schema:
 *           type: string
 *         description: Nombre del instructor/profesor
 *       - in: query
 *         name: disciplina
 *         schema:
 *           type: string
 *         description: Disciplina enseñada
 *     responses:
 *       200:
 *         description: Calificaciones del profesor obtenidas exitosamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               filtro:
 *                 instructor: "Juan Torres"
 *               calificaciones:
 *                 - _id: "64f8c2e2a1b2c3d4e5f6a7c0"
 *                   userId:
 *                     _id: "64f8c2e2a1b2c3d4e5f6a7b7"
 *                     name: "María García"
 *                   estrellas: 5
 *                   comentario: "Excelente clase"
 *               estadisticas:
 *                 total: 1
 *                 promedio: 5
 *       400:
 *         description: Se requiere al menos un parámetro de filtro
 *       500:
 *         description: Error obteniendo calificaciones
 */
router.get("/profesor", obtenerCalificacionesProfesor);

/**
 * @swagger
 * /api/calificacion/clase/{claseId}:
 *   get:
 *     summary: Obtener todas las calificaciones de una clase
 *     tags: [Calificaciones]
 *     parameters:
 *       - in: path
 *         name: claseId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la clase
 *     responses:
 *       200:
 *         description: Calificaciones obtenidas exitosamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               claseId: "64f8c2e2a1b2c3d4e5f6a7b9"
 *               clase:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7b9"
 *                 disciplina: "Yoga"
 *                 instructor: "Juan Torres"
 *                 fecha: "2025-11-28T00:00:00.000Z"
 *                 hora: "08:30"
 *                 sede: "Palermo"
 *               calificaciones:
 *                 - _id: "64f8c2e2a1b2c3d4e5f6a7c0"
 *                   userId:
 *                     _id: "64f8c2e2a1b2c3d4e5f6a7b7"
 *                     name: "María García"
 *                     email: "maria@example.com"
 *                   claseId: "64f8c2e2a1b2c3d4e5f6a7b9"
 *                   estrellas: 5
 *                   comentario: "Excelente clase"
 *                   createdAt: "2025-11-26T10:30:00.000Z"
 *               estadisticas:
 *                 total: 1
 *                 promedio: 5
 *       404:
 *         description: Clase no encontrada
 *       500:
 *         description: Error obteniendo calificaciones
 */
router.get("/clase/:claseId", obtenerCalificacionesPorClase);

/**
 * @swagger
 * /api/calificacion/{calificacionId}:
 *   put:
 *     summary: Actualizar una calificación
 *     tags: [Calificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: calificacionId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la calificación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estrellas:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 4
 *               comentario:
 *                 type: string
 *                 maxLength: 100
 *                 example: "Muy buena clase"
 *     responses:
 *       200:
 *         description: Calificación actualizada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Calificación actualizada exitosamente"
 *               calificacion:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7c0"
 *                 userId: "64f8c2e2a1b2c3d4e5f6a7b7"
 *                 claseId: "64f8c2e2a1b2c3d4e5f6a7b9"
 *                 estrellas: 4
 *                 comentario: "Muy buena clase"
 *       400:
 *         description: Validación fallida
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permiso para actualizar esta calificación
 *       404:
 *         description: Calificación no encontrada
 *       500:
 *         description: Error actualizando calificación
 */
router.put("/:calificacionId", authMiddleware, actualizarCalificacion);

/**
 * @swagger
 * /api/calificacion/{calificacionId}:
 *   delete:
 *     summary: Eliminar una calificación
 *     tags: [Calificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: calificacionId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la calificación
 *     responses:
 *       200:
 *         description: Calificación eliminada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Calificación eliminada exitosamente"
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permiso para eliminar esta calificación
 *       404:
 *         description: Calificación no encontrada
 *       500:
 *         description: Error eliminando calificación
 */
router.delete("/:calificacionId", authMiddleware, eliminarCalificacion);

module.exports = router;
