import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MindBridge Mental Health API Documentation',
      version: '1.0.0',
      description: 'Production-ready REST API for MindBridge Backend (Express, Prisma, MySQL, Gemini, GAD-7 Diagnostics)',
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./server/src/routes/*.ts', './server/src/routes/**/*.ts'],
};

export const swaggerSpec = swaggerJSDoc(options);
