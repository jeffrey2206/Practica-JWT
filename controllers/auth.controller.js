import { JwtService } from '../services/jwt.service.js';

export class AuthController {
    /**
     * Simula un servidor de autenticación que genera un token.
     */
    static async generateToken(req, res) {
        const { username, password } = req.body;

        // Validar credenciales de forma simulada
        if (username === 'admin' && password === 'admin') {
            const user = {
                id: 'usr_12345',
                name: 'Admin User'
            };
            const token = JwtService.signToken(user);
            return res.status(200).json({ token });
        }

        return res.status(401).json({ error: 'Credenciales inválidas' });
    }
}
