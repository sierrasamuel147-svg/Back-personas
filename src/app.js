const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const personasRoutes = require("./routes/personas.routes");

const app = express();

app.use(helmet());

app.use(cors({
    origin: "*"
}));

app.use(express.json());


// ==========================================
// Swagger
// ==========================================

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);


// ==========================================
// Ruta principal
// ==========================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "API de personas funcionando correctamente"
    });
});


// ==========================================
// Personas
// ==========================================

app.use("/api/personas", personasRoutes);


// ==========================================
// Endpoint no encontrado
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint no encontrado"
    });
});


// ==========================================
// Error global
// ==========================================

app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        success: false,
        message: "Error interno del servidor"
    });
});

module.exports = app;