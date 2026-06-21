import dotenv from 'dotenv';
dotenv.config();

import * as Sentry from '@sentry/node';

// Inicializar Sentry con variables de entorno
Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: 1.0,
});
