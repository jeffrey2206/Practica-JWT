import { JwtService } from '../services/jwt.service.js';

export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).json({ 
            error: 'Token no provisto', 
            message: 'No se incluyó el token de autorización en la petición.' 
        });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({ 
            error: 'Formato de token inválido', 
            message: 'El formato esperado es "Bearer <token>".' 
        });
    }

    const token = parts[1];

    try {
        const decoded = JwtService.verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        // --- ERRORES LÓGICOS (No se reportan a Sentry como fallos operativos/crashes) ---
        // Estos son comportamientos de seguridad esperados en la aplicación.
        // Se retornan directamente códigos HTTP 401 o 403 con un JSON descriptivo.
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                error: 'Token expirado', 
                message: 'El token de acceso ha expirado.' 
            });
        }
        if (error.message === 'invalid algorithm') {
            return res.status(401).json({ 
                error: 'Algoritmo no válido', 
                message: 'El algoritmo de firma del token no está permitido.' 
            });
        }
        if (error.message === 'invalid signature') {
            return res.status(401).json({ 
                error: 'Firma inválida', 
                message: 'La firma del token no pudo ser verificada.' 
            });
        }
        return res.status(401).json({ 
            error: 'Token inválido', 
            message: error.message || 'El token provisto no es válido.' 
        });
    }
};
