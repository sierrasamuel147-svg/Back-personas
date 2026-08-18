const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "API de Personas",
            version: "1.0.0",
            description: "API REST para gestionar personas"
        },

        servers: [
            {
                url: "http://127.0.0.1:3000",
                description: "Servidor local"
            }
        ]
    },

    apis: [
        "./src/routes/*.js"
    ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;