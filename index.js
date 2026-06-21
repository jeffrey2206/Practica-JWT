import './src/instrument.js';
import express from 'express';
import { config } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import resourceRoutes from './routes/resource.routes.js';
import * as Sentry from '@sentry/node';

const app = express();

app.use(express.json());

// TODO: Montar las rutas.
// 1. Usar /auth para authRoutes.
// 2. Usar /api para resourceRoutes (o directamente en la raíz).

app.use('/auth', authRoutes);
app.use('/', resourceRoutes);

// Sentry error handler (must be after all controllers/routes and before custom error handler)
Sentry.setupExpressErrorHandler(app);

// Custom operational error-handling middleware
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        error: 'Error interno del servidor',
        message: err.message || 'Ha ocurrido un error inesperado en el servidor.'
    });
});

app.listen(config.PORT, () => {
    console.log(`Server running on http://localhost:${config.PORT}`);
});

