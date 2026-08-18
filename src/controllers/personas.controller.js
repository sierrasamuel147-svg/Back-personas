const { sql, poolPromise } = require("../config/db");


// ======================================================
// GET /api/personas
// Obtener todas las personas
// ======================================================

const getPersonas = async (req, res) => {
    try {
        // ==========================================
        // PAGINACIÓN
        // ==========================================

        let page = parseInt(req.query.page) || 1;
        let limit = parseInt(req.query.limit) || 10;

        if (page < 1) {
            page = 1;
        }

        if (limit < 1) {
            limit = 10;
        }

        // Máximo 100 registros por página
        if (limit > 100) {
            limit = 100;
        }

        const offset = (page - 1) * limit;


        // ==========================================
        // FILTROS
        // ==========================================

        const {
            identificacion,
            nombre,
            apellido,
            email
        } = req.query;


        const pool = await poolPromise;

        // ==========================================
        // REQUEST PARA LOS FILTROS
        // ==========================================

        const request = pool.request();

        let whereConditions = [];


        // ==========================================
        // FILTRO IDENTIFICACION
        // ==========================================

        if (identificacion) {
            whereConditions.push(
                "identificacion LIKE @identificacion"
            );

            request.input(
                "identificacion",
                sql.VarChar(50),
                `%${identificacion}%`
            );
        }


        // ==========================================
        // FILTRO NOMBRE
        // ==========================================

        if (nombre) {
            whereConditions.push(
                "nombre LIKE @nombre"
            );

            request.input(
                "nombre",
                sql.VarChar(100),
                `%${nombre}%`
            );
        }


        // ==========================================
        // FILTRO APELLIDO
        // ==========================================

        if (apellido) {
            whereConditions.push(
                "apellido LIKE @apellido"
            );

            request.input(
                "apellido",
                sql.VarChar(100),
                `%${apellido}%`
            );
        }


        // ==========================================
        // FILTRO EMAIL
        // ==========================================

        if (email) {
            whereConditions.push(
                "email LIKE @email"
            );

            request.input(
                "email",
                sql.VarChar(100),
                `%${email}%`
            );
        }


        // ==========================================
        // WHERE DINÁMICO
        // ==========================================

        let whereClause = "";

        if (whereConditions.length > 0) {
            whereClause = `
                WHERE ${whereConditions.join(" AND ")}
            `;
        }


        // ==========================================
        // TOTAL DE REGISTROS
        // ==========================================

        const countQuery = `
            SELECT COUNT(*) AS total
            FROM persona
            ${whereClause}
        `;

        const countResult = await request.query(countQuery);

        const total = countResult.recordset[0].total;


        // ==========================================
        // CONSULTAR PERSONAS
        // ==========================================

        const dataRequest = pool.request();

        // Volvemos a agregar los filtros
        if (identificacion) {
            dataRequest.input(
                "identificacion",
                sql.VarChar(50),
                `%${identificacion}%`
            );
        }

        if (nombre) {
            dataRequest.input(
                "nombre",
                sql.VarChar(100),
                `%${nombre}%`
            );
        }

        if (apellido) {
            dataRequest.input(
                "apellido",
                sql.VarChar(100),
                `%${apellido}%`
            );
        }

        if (email) {
            dataRequest.input(
                "email",
                sql.VarChar(100),
                `%${email}%`
            );
        }

        dataRequest
            .input("offset", sql.Int, offset)
            .input("limit", sql.Int, limit);


        const result = await dataRequest.query(`
            SELECT
                id,
                identificacion,
                nombre,
                apellido,
                email,
                telefono,
                direccion
            FROM persona

            ${whereClause}

            ORDER BY id

            OFFSET @offset ROWS
            FETCH NEXT @limit ROWS ONLY
        `);


        // ==========================================
        // PAGINACIÓN
        // ==========================================

        const totalPages = Math.ceil(total / limit);


        // ==========================================
        // RESPUESTA
        // ==========================================

        res.status(200).json({
            success: true,

            data: result.recordset,

            pagination: {
                page,
                limit,
                total,
                totalPages,

                hasNextPage: page < totalPages,

                hasPreviousPage: page > 1
            }
        });

    } catch (error) {

        console.error(
            "Error al obtener personas:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
};


// ======================================================
// GET /api/personas/:id
// Obtener una persona por ID
// ======================================================

const getPersonaById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "El id debe ser un número entero positivo"
            });
        }

        const pool = await poolPromise;

        const result = await pool
            .request()
            .input("id", sql.Int, Number(id))
            .query(`
                SELECT
                    id,
                    identificacion,
                    nombre,
                    apellido,
                    email,
                    telefono,
                    direccion
                FROM persona
                WHERE id = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Persona no encontrada"
            });
        }

        res.status(200).json({
            success: true,
            data: result.recordset[0]
        });

    } catch (error) {
        console.error("Error al obtener persona:", error);

        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
};


// ======================================================
// POST /api/personas
// Crear una persona
// ======================================================

const createPersona = async (req, res) => {
    try {
        const {
            identificacion,
            nombre,
            apellido,
            email,
            telefono,
            direccion
        } = req.body;

        // Campos obligatorios
        if (
            !identificacion ||
            !nombre ||
            !apellido ||
            !email
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "identificacion, nombre, apellido y email son obligatorios"
            });
        }

        const pool = await poolPromise;

        const result = await pool
            .request()
            .input(
                "identificacion",
                sql.VarChar(50),
                identificacion
            )
            .input(
                "nombre",
                sql.VarChar(100),
                nombre
            )
            .input(
                "apellido",
                sql.VarChar(100),
                apellido
            )
            .input(
                "email",
                sql.VarChar(100),
                email
            )
            .input(
                "telefono",
                sql.VarChar(20),
                telefono || null
            )
            .input(
                "direccion",
                sql.VarChar(255),
                direccion || null
            )
            .query(`
                INSERT INTO persona
                (
                    identificacion,
                    nombre,
                    apellido,
                    email,
                    telefono,
                    direccion
                )
                OUTPUT
                    INSERTED.id,
                    INSERTED.identificacion,
                    INSERTED.nombre,
                    INSERTED.apellido,
                    INSERTED.email,
                    INSERTED.telefono,
                    INSERTED.direccion
                VALUES
                (
                    @identificacion,
                    @nombre,
                    @apellido,
                    @email,
                    @telefono,
                    @direccion
                )
            `);

        res.status(201).json({
            success: true,
            message: "Persona creada correctamente",
            data: result.recordset[0]
        });

    } catch (error) {
        console.error("Error al crear persona:", error);

        // SQL Server:
        // 2627 = violación de constraint UNIQUE/PRIMARY KEY
        // 2601 = índice UNIQUE duplicado
        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                success: false,
                message:
                    "La identificación o el email ya están registrados"
            });
        }

        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
};


// ======================================================
// PUT /api/personas/:id
// Actualizar una persona
// ======================================================

const updatePersona = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombre,
            apellido,
            email,
            telefono,
            direccion
        } = req.body;

        if (req.body.identificacion !== undefined) {
    return res.status(400).json({
        success: false,
        message: "La identificación no puede modificarse"
    });
}

        // ==========================================
        // Validar ID
        // ==========================================

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "El id debe ser un número entero positivo"
            });
        }

        // ==========================================
        // Validar campos obligatorios
        // ==========================================

        if (
            !nombre ||
            !apellido ||
            !email
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "nombre, apellido y email son obligatorios"
            });
        }

        const pool = await poolPromise;

        // ==========================================
        // Verificar que la persona exista
        // ==========================================

        const existing = await pool
            .request()
            .input("id", sql.Int, Number(id))
            .query(`
                SELECT
                    id,
                    identificacion
                FROM persona
                WHERE id = @id
            `);

        if (existing.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Persona no encontrada"
            });
        }

        // ==========================================
        // Actualizar
        // ==========================================

        const result = await pool
            .request()
            .input("id", sql.Int, Number(id))
            .input(
                "nombre",
                sql.VarChar(100),
                nombre
            )
            .input(
                "apellido",
                sql.VarChar(100),
                apellido
            )
            .input(
                "email",
                sql.VarChar(100),
                email
            )
            .input(
                "telefono",
                sql.VarChar(20),
                telefono || null
            )
            .input(
                "direccion",
                sql.VarChar(255),
                direccion || null
            )
            .query(`
                UPDATE persona
                SET
                    nombre = @nombre,
                    apellido = @apellido,
                    email = @email,
                    telefono = @telefono,
                    direccion = @direccion
                OUTPUT
                    INSERTED.id,
                    INSERTED.identificacion,
                    INSERTED.nombre,
                    INSERTED.apellido,
                    INSERTED.email,
                    INSERTED.telefono,
                    INSERTED.direccion
                WHERE id = @id
            `);

        res.status(200).json({
            success: true,
            message: "Persona actualizada correctamente",
            data: result.recordset[0]
        });

    } catch (error) {
        console.error("Error al actualizar persona:", error);

        // Identificación/email duplicado
        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                success: false,
                message: "El email ya está registrado"
            });
        }

        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
};

const patchPersona = async (req, res) => {
    try {
        const { id } = req.params;

        // ==========================================
        // Validar ID
        // ==========================================

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "El id debe ser un número entero positivo"
            });
        }

        // ==========================================
        // Identificación NO se puede modificar
        // ==========================================

        if (req.body.identificacion !== undefined) {
            return res.status(400).json({
                success: false,
                message: "La identificación no puede modificarse"
            });
        }

        // ==========================================
        // Campos permitidos
        // ==========================================

        const allowedFields = [
            "nombre",
            "apellido",
            "email",
            "telefono",
            "direccion"
        ];

        const fields = Object.keys(req.body);

        // Verificar que todos sean permitidos
        const invalidFields = fields.filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Campos no permitidos",
                fields: invalidFields
            });
        }

        // ==========================================
        // Verificar que haya algo para modificar
        // ==========================================

        if (fields.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Debe enviar al menos un campo para actualizar"
            });
        }

        const pool = await poolPromise;

        // ==========================================
        // Verificar que exista
        // ==========================================

        const existing = await pool
            .request()
            .input("id", sql.Int, Number(id))
            .query(`
                SELECT
                    id,
                    identificacion,
                    nombre,
                    apellido,
                    email,
                    telefono,
                    direccion
                FROM persona
                WHERE id = @id
            `);

        if (existing.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Persona no encontrada"
            });
        }

        // ==========================================
        // Construir UPDATE dinámico
        // ==========================================

        const request = pool
            .request()
            .input("id", sql.Int, Number(id));

        const updates = [];

        if (req.body.nombre !== undefined) {
            updates.push("nombre = @nombre");

            request.input(
                "nombre",
                sql.VarChar(100),
                req.body.nombre
            );
        }

        if (req.body.apellido !== undefined) {
            updates.push("apellido = @apellido");

            request.input(
                "apellido",
                sql.VarChar(100),
                req.body.apellido
            );
        }

        if (req.body.email !== undefined) {
            updates.push("email = @email");

            request.input(
                "email",
                sql.VarChar(100),
                req.body.email
            );
        }

        if (req.body.telefono !== undefined) {
            updates.push("telefono = @telefono");

            request.input(
                "telefono",
                sql.VarChar(20),
                req.body.telefono || null
            );
        }

        if (req.body.direccion !== undefined) {
            updates.push("direccion = @direccion");

            request.input(
                "direccion",
                sql.VarChar(255),
                req.body.direccion || null
            );
        }

        const result = await request.query(`
            UPDATE persona
            SET ${updates.join(", ")}
            OUTPUT
                INSERTED.id,
                INSERTED.identificacion,
                INSERTED.nombre,
                INSERTED.apellido,
                INSERTED.email,
                INSERTED.telefono,
                INSERTED.direccion
            WHERE id = @id
        `);

        res.status(200).json({
            success: true,
            message: "Persona actualizada parcialmente",
            data: result.recordset[0]
        });

    } catch (error) {
        console.error("Error en PATCH persona:", error);

        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                success: false,
                message: "El email ya está registrado"
            });
        }

        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
};

const createPersonasBulk = async (req, res) => {
    const transaction = new sql.Transaction();

    try {
        const { personas } = req.body;

        // ==========================================
        // Validar estructura
        // ==========================================

        if (!Array.isArray(personas)) {
            return res.status(400).json({
                success: false,
                message: "El campo personas debe ser un arreglo"
            });
        }

        if (personas.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Debe enviar al menos una persona"
            });
        }

        // Límite de seguridad
        if (personas.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Máximo 100 personas por inserción masiva"
            });
        }

        // ==========================================
        // Validar cada persona
        // ==========================================

        for (let i = 0; i < personas.length; i++) {

            const persona = personas[i];

            if (
                !persona.identificacion ||
                !persona.nombre ||
                !persona.apellido ||
                !persona.email
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        `La persona en la posición ${i} tiene campos obligatorios faltantes`
                });
            }
        }

        // ==========================================
        // Obtener conexión
        // ==========================================

        const pool = await poolPromise;

        await transaction.begin();

        const insertedPersonas = [];

        // ==========================================
        // Insertar personas
        // ==========================================

        for (const persona of personas) {

            const result = await transaction
                .request()
                .input(
                    "identificacion",
                    sql.VarChar(50),
                    persona.identificacion
                )
                .input(
                    "nombre",
                    sql.VarChar(100),
                    persona.nombre
                )
                .input(
                    "apellido",
                    sql.VarChar(100),
                    persona.apellido
                )
                .input(
                    "email",
                    sql.VarChar(100),
                    persona.email
                )
                .input(
                    "telefono",
                    sql.VarChar(20),
                    persona.telefono || null
                )
                .input(
                    "direccion",
                    sql.VarChar(255),
                    persona.direccion || null
                )
                .query(`
                    INSERT INTO persona
                    (
                        identificacion,
                        nombre,
                        apellido,
                        email,
                        telefono,
                        direccion
                    )
                    OUTPUT
                        INSERTED.id,
                        INSERTED.identificacion,
                        INSERTED.nombre,
                        INSERTED.apellido,
                        INSERTED.email,
                        INSERTED.telefono,
                        INSERTED.direccion
                    VALUES
                    (
                        @identificacion,
                        @nombre,
                        @apellido,
                        @email,
                        @telefono,
                        @direccion
                    )
                `);

            insertedPersonas.push(result.recordset[0]);
        }

        // ==========================================
        // Confirmar transacción
        // ==========================================

        await transaction.commit();

        res.status(201).json({
            success: true,
            message: `${insertedPersonas.length} personas creadas correctamente`,
            data: insertedPersonas
        });

    } catch (error) {

        console.error(
            "Error en inserción masiva:",
            error
        );

        // ==========================================
        // Rollback
        // ==========================================

        try {
            await transaction.rollback();
        } catch (rollbackError) {
            console.error(
                "Error haciendo rollback:",
                rollbackError
            );
        }

        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                success: false,
                message:
                    "Una identificación o email ya está registrado. No se insertó ninguna persona."
            });
        }

        res.status(500).json({
            success: false,
            message: "Error interno del servidor. No se insertó ninguna persona."
        });
    }
};


// ======================================================
// DELETE /api/personas/:id
// Eliminar una persona
// ======================================================

const deletePersona = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "El id debe ser un número entero positivo"
            });
        }

        const pool = await poolPromise;

        const result = await pool
            .request()
            .input("id", sql.Int, Number(id))
            .query(`
                DELETE FROM persona
                OUTPUT
                    DELETED.id,
                    DELETED.identificacion,
                    DELETED.nombre,
                    DELETED.apellido,
                    DELETED.email,
                    DELETED.telefono,
                    DELETED.direccion
                WHERE id = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Persona no encontrada"
            });
        }

        res.status(200).json({
            success: true,
            message: "Persona eliminada correctamente",
            data: result.recordset[0]
        });

    } catch (error) {
        console.error("Error al eliminar persona:", error);

        res.status(500).json({
            success: false,
            message: "Error interno del servidor"
        });
    }
};


module.exports = {
    getPersonas,
    getPersonaById,
    createPersona,
    updatePersona,
    patchPersona,
    createPersonasBulk,
    deletePersona
};