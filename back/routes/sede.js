/**
 * @swagger
 * tags:
 *   name: Sedes
 *   description: Endpoints para consultar sedes disponibles
 */
const express = require("express");
const router = express.Router();
const { listarSedes } = require("../controllers/sedeController");

/**
 * @swagger
 * /api/sede:
 *   get:
 *     summary: Listar todas las sedes
 *     tags: [Sedes]
 *     responses:
 *       200:
 *         description: Listado de sedes
 *         content:
 *           application/json:
 *             example:
 *               sedes:
 *                 - nombre: "Palermo"
 *                   direccion: "Av. Santa Fe 3253, Palermo, Ciudad Autónoma de Buenos Aires, Argentina"
 *                 - nombre: "Belgrano"
 *                   direccion: "Av. Cabildo 2020, Belgrano, Ciudad Autónoma de Buenos Aires, Argentina"
 *       500:
 *         description: Error listando sedes
 */
router.get("/", listarSedes);

module.exports = router;
