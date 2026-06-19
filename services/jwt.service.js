import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export class JwtService {
    /**
     * Firma un token JWT basándose en el algoritmo configurado.
     * @param {Object} payload - Los datos del usuario a incluir en el token.
     * @returns {string} El token JWT generado.
     */
    static signToken(user) {
        const payload = {
            sub: user.id,
            name: user.name,
            exp: Math.floor(Date.now() / 1000) + 60 // exactamente 1 minuto en el futuro
        };

        const isRsa = config.ALGORITHM === 'RS256' && config.PRIVATE_KEY;
        const key = isRsa ? config.PRIVATE_KEY : config.JWT_SECRET;
        const options = {
            algorithm: isRsa ? 'RS256' : 'HS256'
        };

        return jwt.sign(payload, key, options);
    }

    /**
     * Verifica un token JWT basándose en el algoritmo configurado.
     * @param {string} token - El token JWT a verificar.
     * @returns {Object|null} El payload decodificado o null si es inválido.
     */
    static verifyToken(token) {
        const isRsa = config.ALGORITHM === 'RS256' && config.PUBLIC_KEY;
        const key = isRsa ? config.PUBLIC_KEY : config.JWT_SECRET;
        const options = {
            algorithms: [isRsa ? 'RS256' : 'HS256']
        };

        try {
            return jwt.verify(token, key, options);
        } catch (error) {
            // Propagamos el error para que el middleware pueda diferenciar los tipos de excepciones
            throw error;
        }
    }
}
