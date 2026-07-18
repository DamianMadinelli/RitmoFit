/**
 * @swagger
 * tags:
 *   - name: Autenticación
 *     description: Endpoints para registro, login, validación de OTP y autenticación
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     ValidateOtpRequest:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           example: "juan@example.com"
 *         code:
 *           type: string
 *           example: "123456"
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
 *     RegisterRequest:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           example: "juan@example.com"
 *         password:
 *           type: string
 *           example: "123456"
 *         name:
 *           type: string
 *           example: "Juan Pérez"
 *     RegisterResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Usuario creado. Verifica tu email con el código enviado."
 *     LoginRequest:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           example: "juan@example.com"
 *         password:
 *           type: string
 *           example: "123456"
 *     LoginResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         user:
 *           $ref: '#/components/schemas/Usuario'
 *         token:
 *           type: string
 *           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *         refreshToken:
 *           type: string
 *           example: "2a4c6e8g0i..."
 *     ResendOtpRequest:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           example: "juan@example.com"
 *     ResendOtpResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "OTP reenviado"
 */
const express = require("express");
const router = express.Router();
const {
  register,
  login,
  resendOtp,
  validateOtp,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout,
} = require("../controllers/authController");

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Cierra sesión e invalida el refreshToken
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: "juan@example.com"
 *     responses:
 *       200:
 *         description: Sesión cerrada correctamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Sesión cerrada correctamente"
 *       400:
 *         description: Email requerido
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error cerrando sesión
 */
router.post("/logout", logout);

/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     summary: Refresca el JWT usando el refreshToken
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: "juan@example.com"
 *               refreshToken:
 *                 type: string
 *                 example: "<refresh_token>"
 *     responses:
 *       200:
 *         description: Nuevo JWT y refresh token emitidos
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               token: "<nuevo_jwt>"
 *               refreshToken: "<nuevo_refresh_token>"
 *       400:
 *         description: Datos faltantes
 *       401:
 *         description: Refresh token inválido
 *       500:
 *         description: Error refrescando token
 */
router.post("/refresh-token", refreshToken);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Solicita reseteo de contraseña (envía OTP al email)
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: "juan@example.com"
 *     responses:
 *       200:
 *         description: OTP enviado al email
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "OTP enviado al email para resetear contraseña"
 *       400:
 *         description: Email inválido
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error solicitando reseteo
 */
router.post("/forgot-password", forgotPassword);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Resetea la contraseña usando OTP
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: "juan@example.com"
 *               code:
 *                 type: string
 *                 example: "123456"
 *               newPassword:
 *                 type: string
 *                 example: "nuevaPassword123"
 *     responses:
 *       200:
 *         description: Contraseña actualizada correctamente
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Contraseña actualizada correctamente"
 *               refreshToken: "1c2d3e4f5a..."
 *       400:
 *         description: Código inválido o expirado
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error reseteando contraseña
 */
router.post("/reset-password", resetPassword);

/**
 * @swagger
 * /api/auth/validate-otp:
 *   post:
 *     summary: Valida el código OTP y retorna el token JWT
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ValidateOtpRequest'
 *           example:
 *             email: "juan@example.com"
 *             code: "123456"
 *     responses:
 *       200:
 *         description: Validación exitosa, token generado
 *         content:
 *           application/json:
 *             examples:
 *               validacionExitosa:
 *                 summary: Validación exitosa y token generado
 *                 value:
 *                   success: true
 *                   user:
 *                     _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                     email: "juan@example.com"
 *                     name: "Juan Pérez"
 *                     photo: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *                     clasesAgendadas: []
 *                     clasesAsistidas: []
 *                   token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                   refreshToken: "3b9a25afc3..."
 *       400:
 *         description: Código inválido, expirado o datos faltantes
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error validando OTP
 */
router.post("/validate-otp", validateOtp);

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registra un nuevo usuario y envía OTP
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             email: "juan@example.com"
 *             password: "123456"
 *             name: "Juan Pérez"
 *     responses:
 *       200:
 *         description: Usuario creado y OTP enviado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegisterResponse'
 *             example:
 *               success: true
 *               message: "Usuario creado. OTP enviado."
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: Usuario ya existe
 *       500:
 *         description: Error en el registro
 */
router.post("/register", register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login de usuario verificado
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             email: "juan@example.com"
 *             password: "123456"
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *             example:
 *               success: true
 *               user:
 *                 _id: "64f8c2e2a1b2c3d4e5f6a7b8"
 *                 email: "juan@example.com"
 *                 name: "Juan Pérez"
 *                 photo: "https://res.cloudinary.com/demo/image/upload/v1234567890/perfil.jpg"
 *                 clasesAgendadas: []
 *                 clasesAsistidas: []
 *               token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *               refreshToken: "9f1d73c4e1..."
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Usuario o contraseña incorrectos
 *       403:
 *         description: Usuario no verificado
 *       500:
 *         description: Error en el login
 */
router.post("/login", login);

/**
 * @swagger
 * /api/auth/resend-otp:
 *   post:
 *     summary: Reenvía el OTP a un usuario no verificado
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResendOtpRequest'
 *           example:
 *             email: "juan@example.com"
 *     responses:
 *       200:
 *         description: OTP reenviado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ResendOtpResponse'
 *             example:
 *               success: true
 *               message: "OTP reenviado"
 *       400:
 *         description: Email faltante, formato inválido o usuario ya verificado
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error reenviando OTP
 */
router.post("/resend-otp", resendOtp);

module.exports = router;
