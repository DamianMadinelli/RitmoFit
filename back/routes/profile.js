/**
 * @swagger
 * tags:
 *   name: Perfil
 *   description: Endpoints para gestión de perfil de usuario
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     Usuario:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64f8c2e2a1b2c3d4e5f6a7b8"
 *         email:
 *           type: string
 *           example: "juan@example.com"
 *         name:
 *           type: string
 *           example: "Juan Pérez"
 *         photo:
 *           type: string
 *           example: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *         clasesAgendadas:
 *           type: array
 *           items:
 *             type: string
 *         clasesAsistidas:
 *           type: array
 *           items:
 *             type: string
 */
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  updateProfile,
  getProfile,
  getHistorialClases,
  getReservas,
  asistirClase,
  confirmEmailChange,
} = require("../controllers/profileController");

/**
 * @swagger
 * /api/profile/confirm-email:
 *   post:
 *     summary: Confirma el cambio de email con OTP
 *     tags: [Perfil]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email actualizado correctamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Email actualizado correctamente"
 *               user:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                 email: "nuevo@email.com"
 *                 name: "Juan Pérez"
 *                 photo: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *       401:
 *         description: No autorizado
 *       400:
 *         description: Código inválido o expirado, o no hay cambio pendiente
 *       500:
 *         description: Error confirmando cambio de email
 */
router.post("/confirm-email", authMiddleware, confirmEmailChange);

/**
 * @swagger
 * /api/profile/profile:
 *   put:
 *     summary: Actualiza el perfil del usuario (si cambia el email, requiere validación OTP)
 *     tags: [Perfil]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Juan Pérez
 *               email:
 *                 type: string
 *                 example: nuevo@email.com
 *               alturaCm:
 *                 type: number
 *                 example: 175
 *               pesoKg:
 *                 type: number
 *                 example: 70
 *               edad:
 *                 type: number
 *                 example: 30
 *               photo:
 *                 type: string
 *                 format: binary
 *           examples:
 *             actualizacion:
 *               summary: Ejemplo de actualización de perfil
 *               value:
 *                 name: "Juan Pérez"
 *                 email: "nuevo@email.com"
 *                 alturaCm: 175
 *                 pesoKg: 70
 *                 edad: 30
 *                 photo: (archivo)
 *     responses:
 *       200:
 *         description: Perfil actualizado correctamente o email pendiente de validación
 *         content:
 *           application/json:
 *             examples:
 *               cambiosSinEmail:
 *                 summary: Cambios aplicados sin cambio de email
 *                 value:
 *                   success: true
 *                   user:
 *                     _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                     email: "juan@example.com"
 *                     name: "Juan Pérez"
 *                     photo: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *                     clasesAgendadas: []
 *                     clasesAsistidas: []
 *               cambioEmail:
 *                 summary: Email pendiente de validación OTP
 *                 value:
 *                   success: true
 *                   message: "OTP enviado al nuevo email. Cambios restantes aplicados."
 *                   user:
 *                     _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                     email: "juan@example.com"
 *                     pendingEmail: "nuevo@email.com"
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       409:
 *         description: El nuevo email ya está en uso
 */
const uploadPhoto = require("../middleware/uploadPhoto");
router.put(
  "/profile",
  authMiddleware,
  uploadPhoto.single("photo"), // <--- acá procesás el archivo "photo"
  updateProfile
);

/**
 * @swagger
 * /api/profile/profile:
 *   get:
 *     summary: Obtiene los datos del usuario autenticado
 *     tags: [Perfil]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *             example:
 *               _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *               email: "juan@example.com"
 *               name: "Juan Pérez"
 *               photo: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *               clasesAgendadas: []
 *               clasesAsistidas: []
 *               alturaCm: 175
 *               pesoKg: 70
 *               edad: 30
 *               verified: true
 *       401:
 *         description: No autorizado
 */
router.get("/profile", authMiddleware, getProfile);

/**
 * @swagger
 * /api/profile/historial:
 *   get:
 *     summary: Obtiene el historial de clases asistidas por el usuario
 *     tags: [Perfil]
 *     security:
 *       - bearerAuth: []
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
 *         name: hora
 *         schema:
 *           type: string
 *         description: Filtrar por hora
 *       - in: query
 *         name: desde
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha inicial (YYYY-MM-DD)
 *       - in: query
 *         name: hasta
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha final (YYYY-MM-DD)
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
 *         description: Historial de clases asistidas
 *       401:
 *         description: No autorizado
 */
router.get("/historial", authMiddleware, getHistorialClases);

/** 
@swagger
 * /api/profile/reservas:
 *   get:
 *     summary: Obtiene las reservas (clases agendadas) del usuario
 *     tags: [Perfil]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reservas
 *         content:
 *           application/json:
 *             example:
 *               reservas: [
 *                 {
 *                   estado: "confirmada",
 *                   clase: {
 *                     _id: "64f8c2e2a1b2c3d4e5f6a7b8",
 *                     disciplina: "Yoga",
 *                     instructor: "María López",
 *                     sede: "Palermo",
 *                     direccion: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina",
 *                     fecha: "2025-09-20",
 *                     hora: "18:00",
 *                     duracion: 60,
 *                     cuposTotales: 20,
 *                     cuposDisponibles: 8,
 *                     photo: "https://res.cloudinary.com/dwws98aku/image/upload/yoga.png"
 *                   }
 *                   ,
 *                   fechaCheckin: null
 *                 }
 *               ]
 *       401:
 *         description: No autorizado
 */
router.get("/reservas", authMiddleware, getReservas);

/**
 * @swagger
 * /api/profile/agregar-clase:
 *   post:
 *     summary: Agrega una clase al array de clases asistidas del usuario autenticado
 *     deprecated: true
 *     tags: [Perfil]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               claseId:
 *                 type: string
 *                 description: ID de la clase a agregar
 *             required:
 *               - claseId
 *           example:
 *             claseId: "64f8c2e2a1b2c3d4e5f6a7b8"
 *     responses:
 *       200:
 *         description: Usuario actualizado con la clase agregada. Este endpoint delega al check-in general y se mantendrá por compatibilidad.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               user:
 *                 _id: "68bfdb5d9cb896422b1b041c"
 *                 name: "Damian"
 *                 email: "damian@example.com"
 *                 photo: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *                 clasesAsistidas: ["64f8c2e2a1b2c3d4e5f6a7b8"]
 *       400:
 *         description: Faltan datos requeridos
 *         content:
 *           application/json:
 *             example:
 *               error: "Debes enviar el id de la clase"
 *       404:
 *         description: Usuario no encontrado o clase inexistente
 *       401:
 *         description: No autorizado
 */
router.post("/agregar-clase", authMiddleware, asistirClase);

module.exports = router;
