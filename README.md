# Práctica Calificada: Autenticación Stateless y Simulación de Microservicios con JWT
**Departamento de Ciencias de la Computación | Arquitectura de Seguridad Avanzada**

Este proyecto implementa un sistema desacoplado de autenticación y autorización stateless utilizando Node.js, Express y JSON Web Tokens (JWT). Se simula un entorno distribuido en el cual un componente centralizado (servidor de identidad) firma tokens utilizando criptografía asimétrica (llave privada, algoritmo RS256), mientras que múltiples servicios independientes (Alpha y Beta) verifican de forma autónoma la autenticidad de los tokens utilizando únicamente la llave pública, evitando consultas redundantes al servidor de identidad.

---

## Estructura del Proyecto

*   `config/env.js`: Carga y expone las variables de entorno, incluyendo las llaves privadas y públicas.
*   `controllers/`:
    *   `auth.controller.js`: Genera tokens JWT simulando validación de credenciales.
    *   `resource.controller.js`: Contiene los endpoints privados de los servicios Alpha y Beta.
*   `middlewares/auth.middleware.js`: Extrae y valida el token Bearer, manejando expiración y algoritmos inválidos de forma robusta.
*   `routes/`: Rutas para la autenticación (`/auth`) y recursos privados (`/`).
*   `services/jwt.service.js`: Capa de servicios para la firma (llave privada) y verificación (llave pública) de JWT con soporte para RS256 y HS256.
*   `keypair.sh`: Script para generar el par de llaves criptográficas (private.pem y public.pem) vía OpenSSL.

---

## Requisitos y Preparación del Entorno

1.  **Instalar dependencias**:
    ```bash
    npm install
    ```
2.  **Generar el par de llaves**:
    Ejecute el script `keypair.sh` mediante Git Bash o ejecute directamente los comandos OpenSSL correspondientes:
    ```bash
    openssl genrsa -out private.pem 2048
    openssl rsa -in private.pem -pubout -out public.pem
    ```
3.  **Configurar variables de entorno**:
    Copie el archivo `.env.example` a un nuevo archivo `.env` y asegúrese de que apunte a las rutas correctas de las llaves generadas:
    ```env
    PORT=3000
    JWT_SECRET=mi_secreto_super_seguro
    JWT_ALGORITHM=RS256
    PRIVATE_KEY_PATH=./private.pem
    PUBLIC_KEY_PATH=./public.pem
    ```

---

## Investigación Teórica: Integración de Refresh Tokens

### 1. ¿De qué manera la implementación teórica de un Refresh Token solucionaría la experiencia del usuario sin comprometer la seguridad de los servicios distribuidos?

Cuando los tokens de acceso (Access Tokens) tienen una vida útil muy corta (por ejemplo, 1 minuto en esta práctica), el usuario se vería obligado a iniciar sesión constantemente, lo que resulta en una experiencia de usuario deficiente. 

La integración de un **Refresh Token** soluciona esto de la siguiente manera:
*   **Experiencia de Usuario FlUIDA**: El Refresh Token tiene una expiración más larga (días o semanas). Cuando el Access Token expira, el cliente realiza de manera automática y transparente (ej. mediante un interceptor de peticiones) una llamada al servidor de identidad enviando el Refresh Token para obtener un nuevo Access Token válido, sin interrumpir ni requerir la intervención del usuario.
*   **Seguridad en Servicios Distribuidos (Stateless)**:
    *   Los microservicios (como Alpha y Beta) siguen operando de forma completamente stateless. Solo reciben, decodifican y validan el Access Token de corta duración usando la llave pública local (RS256). Nunca interactúan con una base de datos ni realizan llamadas de red al servidor de identidad.
    *   Si un Access Token es interceptado, el riesgo es sumamente acotado en el tiempo (máximo 1 minuto).
    *   La validación pesada y el control de estado de las sesiones (como revocación de tokens, listas negras o rotación de Refresh Tokens) se centralizan en el Servidor de Identidad únicamente cuando se solicita un refresco del token de acceso.

### 2. ¿En qué lugar del ecosistema (Cliente o Servidor) se debería almacenar y gestionar el ciclo de vida del Refresh Token según las buenas prácticas analizadas sobre la persistencia de cookies seguras?

De acuerdo con los estándares de seguridad web modernos, el Refresh Token debe ser almacenado en el **lado del Servidor** a través del navegador utilizando una **Cookie Segura** configurada con las siguientes directivas:

1.  **`HttpOnly`**: Esto impide que cualquier script ejecutado en el cliente (JavaScript) tenga acceso a la cookie, mitigando por completo la extracción del Refresh Token mediante ataques de Cross-Site Scripting (XSS).
2.  **`Secure`**: Garantiza que la cookie solo viaje cifrada a través del protocolo HTTPS, protegiendo el token contra ataques de interceptación de red (Man-in-the-Middle).
3.  **`SameSite=Strict` o `SameSite=Lax`**: Protege la aplicación contra ataques de falsificación de peticiones en sitios cruzados (CSRF) al evitar que la cookie se envíe en solicitudes iniciadas por sitios web externos maliciosos.
4.  **`Path=/auth/refresh`**: Configurar el alcance de la cookie específicamente al endpoint de refresco minimiza la exposición del token, impidiendo que el navegador envíe la cookie en peticiones dirigidas a otros microservicios o endpoints de recursos generales.

**Conclusión**: El Refresh Token jamás debe almacenarse en `localStorage` o `sessionStorage` del cliente, puesto que estas API son accesibles por código JS y altamente vulnerables a ataques XSS.
