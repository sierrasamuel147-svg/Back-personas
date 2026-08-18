const express = require("express");

const {
    getPersonas,
    getPersonaById,
    createPersona,
    updatePersona,
    patchPersona,
    createPersonasBulk,
    deletePersona
} = require("../controllers/personas.controller");

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Persona:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         identificacion:
 *           type: string
 *           example: "1234567890"
 *         nombre:
 *           type: string
 *           example: "Carlos"
 *         apellido:
 *           type: string
 *           example: "Ramírez"
 *         email:
 *           type: string
 *           format: email
 *           example: "carlos@gmail.com"
 *         telefono:
 *           type: string
 *           nullable: true
 *           example: "3001234567"
 *         direccion:
 *           type: string
 *           nullable: true
 *           example: "Calle 10 #20-30"
 *
 *     PersonaInput:
 *       type: object
 *       required:
 *         - identificacion
 *         - nombre
 *         - apellido
 *         - email
 *       properties:
 *         identificacion:
 *           type: string
 *           example: "1234567890"
 *         nombre:
 *           type: string
 *           example: "Carlos"
 *         apellido:
 *           type: string
 *           example: "Ramírez"
 *         email:
 *           type: string
 *           format: email
 *           example: "carlos@gmail.com"
 *         telefono:
 *           type: string
 *           nullable: true
 *           example: "3001234567"
 *         direccion:
 *           type: string
 *           nullable: true
 *           example: "Calle 10 #20-30"
 */

/**
 * @swagger
 * /api/personas:
 *   get:
 *     summary: Obtener personas con filtros y paginación
 *     description: Obtiene una lista de personas permitiendo aplicar filtros y paginación.
 *     tags:
 *       - Personas
 *
 *     parameters:
 *
 *       - in: query
 *         name: page
 *         required: false
 *         description: Número de página
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         example: 1
 *
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Cantidad de registros por página
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         example: 10
 *
 *       - in: query
 *         name: identificacion
 *         required: false
 *         description: Filtrar por identificación
 *         schema:
 *           type: string
 *         example: "1001"
 *
 *       - in: query
 *         name: nombre
 *         required: false
 *         description: Filtrar por nombre
 *         schema:
 *           type: string
 *         example: "Carlos"
 *
 *       - in: query
 *         name: apellido
 *         required: false
 *         description: Filtrar por apellido
 *         schema:
 *           type: string
 *         example: "Gomez"
 *
 *       - in: query
 *         name: email
 *         required: false
 *         description: Filtrar por email
 *         schema:
 *           type: string
 *         example: "gmail"
 *
 *     responses:
 *
 *       200:
 *         description: Lista de personas obtenida correctamente
 *
 *       500:
 *         description: Error interno del servidor
 */
router.get("/", getPersonas);
router.get("/", getPersonas);


/**
 * @swagger
 * /api/personas/{id}:
 *   get:
 *     summary: Obtener una persona por ID
 *     tags:
 *       - Personas
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Persona encontrada
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Persona no encontrada
 */
router.get("/:id", getPersonaById);


/**
 * @swagger
 * /api/personas:
 *   post:
 *     summary: Crear una persona
 *     tags:
 *       - Personas
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PersonaInput'
 *     responses:
 *       201:
 *         description: Persona creada correctamente
 *       400:
 *         description: Datos obligatorios faltantes
 *       409:
 *         description: Identificación o email duplicado
 */
router.post("/", createPersona);

/**
 * @swagger
 * /api/personas/bulk:
 *   post:
 *     summary: Crear múltiples personas
 *     description: Inserta múltiples personas en una sola operación. La operación utiliza una transacción, por lo que si una persona falla, ninguna será insertada.
 *     tags:
 *       - Personas
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - personas
 *             properties:
 *               personas:
 *                 type: array
 *                 maxItems: 100
 *                 items:
 *                   type: object
 *                   required:
 *                     - identificacion
 *                     - nombre
 *                     - apellido
 *                     - email
 *                   properties:
 *                     identificacion:
 *                       type: string
 *                       example: "1001"
 *                     nombre:
 *                       type: string
 *                       example: "Carlos"
 *                     apellido:
 *                       type: string
 *                       example: "Ramírez"
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: "carlos@gmail.com"
 *                     telefono:
 *                       type: string
 *                       example: "3001234567"
 *                     direccion:
 *                       type: string
 *                       example: "Calle 10 #20-30"
 *
 *     responses:
 *       201:
 *         description: Personas creadas correctamente
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: Identificación o email duplicado
 */
router.post("/bulk", createPersonasBulk);



/**
 * @swagger
 * /api/personas/{id}:
 *   put:
 *     summary: Actualizar una persona
 *     tags:
 *       - Personas
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PersonaInput'
 *     responses:
 *       200:
 *         description: Persona actualizada correctamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Persona no encontrada
 *       409:
 *         description: Identificación o email duplicado
 */
router.put("/:id", updatePersona);


/**
 * @swagger
 * /api/personas/{id}:
 *   delete:
 *     summary: Eliminar una persona
 *     tags:
 *       - Personas
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Persona eliminada correctamente
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Persona no encontrada
 */
router.delete("/:id", deletePersona);

/**
 * @swagger
 * /api/personas/{id}:
 *   patch:
 *     summary: Actualizar parcialmente una persona
 *     description: Permite modificar uno o varios campos de una persona. La identificación no puede modificarse.
 *     tags:
 *       - Personas
 *
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la persona
 *         schema:
 *           type: integer
 *         example: 1
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Carlos Alberto"
 *               apellido:
 *                 type: string
 *                 example: "Ramírez"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "carlos@gmail.com"
 *               telefono:
 *                 type: string
 *                 nullable: true
 *                 example: "3009999999"
 *               direccion:
 *                 type: string
 *                 nullable: true
 *                 example: "Carrera 20 #30-40"
 *
 *     responses:
 *       200:
 *         description: Persona actualizada correctamente
 *       400:
 *         description: Datos inválidos o intento de modificar identificación
 *       404:
 *         description: Persona no encontrada
 *       409:
 *         description: Email duplicado
 */
router.patch("/:id", patchPersona);

router.patch("/:id", patchPersona);



module.exports = router;