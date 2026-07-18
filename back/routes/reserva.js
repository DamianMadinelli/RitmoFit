/**
 * @swagger
 * tags:
 *   name: Reservas
 *   description: Endpoints para gestión específica de reservas
 * components:
 *   schemas:
 *     Reserva:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b8"
 *         usuario:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b7"
 *         clase:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b9"
 *         estado:
 *           type: string
 *           enum: ["confirmada", "cancelada", "expirada"]
 *           example: "confirmada"
 *         fechaReserva:
 *           type: string
 *           format: date-time
 *           example: "2024-09-27T12:00:00.000Z"
 */
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { cancelarReservaPorId } = require("../controllers/claseController");

/**
 * @swagger
 * /api/reserva/{id}/cancelar:
 *   delete:
 *     summary: Cancelar una reserva específica por su ID
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la reserva específica
 *     responses:
 *       200:
 *         description: Reserva cancelada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               message: "Reserva cancelada exitosamente"
 *               reserva:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                 estado: "cancelada"
 *                 clase:
 *                   _id: "64f8c2e2a1b2c3d4e5f6a7b9"
 *                   disciplina: "Yoga"
 *                   sede: "Palermo"
 *                   fecha: "2025-09-10"
 *                   hora: "08:30"
 *       404:
 *         description: Reserva no encontrada o no tienes permisos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
router.delete("/:id/cancelar", authMiddleware, cancelarReservaPorId);

module.exports = router;
