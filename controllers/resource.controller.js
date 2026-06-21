import * as Sentry from '@sentry/node';

export class ResourceController {
    /**
     * Simula un recurso privado del Microservicio Alpha.
     * Lanza una excepción operacional no controlada que Sentry capturará automáticamente.
     */
    static getAlphaPrivateData(req, res) {
        throw new Error("Conexión perdida con la BDD");
    }

    /**
     * Simula un recurso privado del Microservicio Beta.
     * Captura explícitamente la excepción y añade contexto y tags personalizados antes de reportar.
     */
    static getBetaPrivateData(req, res) {
        try {
            // Simular un fallo operacional local en Service Beta
            throw new Error("Error interno simulado en Service Beta");
        } catch (err) {
            // Capturar la excepción con scope local
            Sentry.withScope((scope) => {
                scope.setTag("service", "service-beta");
                scope.setTag("user_id", req.user?.sub || "unknown");
                scope.setExtra("user_name", req.user?.name || "unknown");
                scope.setExtra("requested_path", req.path);
                
                Sentry.captureException(err);
            });

            return res.status(500).json({
                error: 'Error interno del servidor',
                message: 'Ocurrió un error operacional inesperado en el Microservicio Beta.'
            });
        }
    }
}
