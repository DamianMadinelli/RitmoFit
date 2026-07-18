const express = require("express");
const router = express.Router();
const {
  obtenerFeedNotificaciones,
  obtenerEstadisticas,
  crearNotificacion,
  listarTodasNotificaciones,
  obtenerMisNotificaciones,
  marcarComoLeida,
  marcarTodasComoLeidas,
  eliminarNotificacion,
  eliminarNotificacionesPorTipo,
  limpiarNotificacionesAntiguas,
} = require("../controllers/notificacionController");
const authMiddleware = require("../middleware/authMiddleware");

/**
 * @swagger
 * /api/notificacion/feed:
 *   get:
 *     tags: [Notificaciones]
 *     summary: Obtener feed de notificaciones (polling cada 6 minutos)
 *     description: Devuelve una notificación aleatoria de disciplinas donde el usuario tiene 3 o más reservas confirmadas
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notificación del feed
 *       401:
 *         description: No autorizado
 */
router.get("/feed", authMiddleware, obtenerFeedNotificaciones);

/**
 * @swagger
 * /api/notificacion/estadisticas:
 *   get:
 *     tags: [Notificaciones]
 *     summary: Obtener estadísticas de reservas por disciplina
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas de reservas
 *       401:
 *         description: No autorizado
 */
router.get("/estadisticas", authMiddleware, obtenerEstadisticas);

/**
 * @swagger
 * /api/notificacion/todas:
 *   get:
 *     tags: [Notificaciones]
 *     summary: Listar todas las notificaciones disponibles (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: disciplina
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de notificaciones
 */
router.get("/todas", authMiddleware, listarTodasNotificaciones);

/**
 * @swagger
 * /api/notificacion/crear:
 *   post:
 *     tags: [Notificaciones]
 *     summary: Crear notificación (Admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               disciplina:
 *                 type: string
 *               tipo:
 *                 type: string
 *                 enum: [motivacional, informativa, recordatorio]
 *     responses:
 *       201:
 *         description: Notificación creada
 *       400:
 *         description: Datos inválidos
 */
router.post("/crear", authMiddleware, crearNotificacion);

/**
 * @swagger
 * /api/notificacion/mis-notificaciones:
 *   get:
 *     tags: [Notificaciones]
 *     summary: Obtener notificaciones personalizadas del usuario
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: soloNoLeidas
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: tipo
 *         schema:
 *           type: string
 *           enum: [cambio_horario, cancelacion, recordatorio, general]
 *     responses:
 *       200:
 *         description: Lista de notificaciones personalizadas con cambios de horario agrupados
 *         content:
 *           application/json:
 *             example:
 *               notificaciones: []
 *               cambiosHorario: 
 *                 - _id: "..."
 *                   titulo: "Cambio de horario"
 *                   mensaje: "Tu clase de Spinning en Palermo ha sido modificada..."
 *                   tipo: "cambio_horario"
 *                   leida: false
 *               noLeidas: 3
 *               total: 5
 *       401:
 *         description: No autorizado
 */
router.get("/mis-notificaciones", authMiddleware, obtenerMisNotificaciones);

/**
 * @swagger
 * /api/notificacion/{id}/leer:
 *   put:
 *     tags: [Notificaciones]
 *     summary: Marcar notificación como leída
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notificación marcada como leída
 *       404:
 *         description: Notificación no encontrada
 */
router.put("/:id/leer", authMiddleware, marcarComoLeida);

/**
 * @swagger
 * /api/notificacion/leer-todas:
 *   put:
 *     tags: [Notificaciones]
 *     summary: Marcar todas las notificaciones como leídas
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Todas las notificaciones marcadas como leídas
 */
router.put("/leer-todas", authMiddleware, marcarTodasComoLeidas);

/**
 * @swagger
 * /api/notificacion/{id}:
 *   delete:
 *     tags: [Notificaciones]
 *     summary: Eliminar notificación específica
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notificación eliminada
 *       404:
 *         description: Notificación no encontrada
 */
router.delete("/:id", authMiddleware, eliminarNotificacion);

/**
 * @swagger
 * /api/notificacion/tipo/{tipo}:
 *   delete:
 *     tags: [Notificaciones]
 *     summary: Eliminar todas las notificaciones de un tipo específico
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tipo
 *         required: true
 *         schema:
 *           type: string
 *           enum: [cambio_horario, cancelacion, recordatorio, general]
 *     responses:
 *       200:
 *         description: Notificaciones eliminadas por tipo
 */
router.delete("/tipo/:tipo", authMiddleware, eliminarNotificacionesPorTipo);

/**
 * @swagger
 * /api/notificacion/limpiar-antiguas:
 *   delete:
 *     tags: [Notificaciones]
 *     summary: Limpiar notificaciones antiguas (más de 30 días)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notificaciones antiguas eliminadas
 */
router.delete("/limpiar-antiguas", authMiddleware, limpiarNotificacionesAntiguas);

module.exports = router;
