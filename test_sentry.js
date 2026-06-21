// Usamos el fetch global incorporado en Node v22


const BASE_URL = 'http://localhost:3000';

async function runTests() {
    console.log('--- INICIANDO PRUEBAS DE SISTEMA DE ERRORES SENTRY ---');

    // 1. Obtener Token Válido
    console.log('\n[1] Solicitando token válido para admin...');
    const authRes = await fetch(`${BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'admin' })
    });
    const authData = await authRes.json();
    const token = authData.token;
    console.log('-> Token recibido con éxito.');

    // 2. Probar Error Lógico (Token Inválido)
    console.log('\n[2] Probando error lógico: Solicitando Service Alpha con token malformado/inválido...');
    const logicalRes = await fetch(`${BASE_URL}/v1/service-alpha/private`, {
        headers: { 'Authorization': 'Bearer token_invalido_de_prueba' }
    });
    console.log(`-> Status recibido: ${logicalRes.status}`);
    console.log('-> JSON recibido:', await logicalRes.json());

    // 3. Probar Error Operacional en Service Alpha (Captura automática)
    console.log('\n[3] Probando error operacional automático: Solicitando Service Alpha con token válido...');
    const alphaRes = await fetch(`${BASE_URL}/v1/service-alpha/private`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`-> Status recibido: ${alphaRes.status}`);
    console.log('-> JSON recibido:', await alphaRes.json());

    // 4. Probar Error Operacional en Service Beta (Captura explícita con tags/contexto)
    console.log('\n[4] Probando error operacional explícito: Solicitando Service Beta con token válido...');
    const betaRes = await fetch(`${BASE_URL}/v1/service-beta/private`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`-> Status recibido: ${betaRes.status}`);
    console.log('-> JSON recibido:', await betaRes.json());

    console.log('\n--- PRUEBAS COMPLETADAS ---');
}

runTests().catch(console.error);
