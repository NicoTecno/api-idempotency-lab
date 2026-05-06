const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// "Base de datos" temporal para guardar las claves procesadas
const idempotencyCache = new Map();

app.post('/api/pay', async (req, res) => {
    const key = req.header('x-idempotency-key');
    const { simulateLag } = req.body;

    console.log(`[Recibido] Key: ${key || 'Ninguna'}`);

    // Simular latencia de red
    if (simulateLag) {
        await new Promise(r => setTimeout(r, 2500));
    }

    // LÓGICA DE IDEMPOTENCIA
    if (key && idempotencyCache.has(key)) {
        console.log(`🛡️ Idempotencia activada para la clave: ${key}`);
        // Devolvemos la respuesta que ya teníamos guardada
        return res.status(200).json(idempotencyCache.get(key));
    }

    // Simulación de procesamiento de pago
    const result = { 
        status: "✅ PAGO EXITOSO", 
        transactionId: Math.floor(Math.random() * 1000000),
        timestamp: new Date().toISOString(),
        message: "El pago ha sido procesado por el banco."
    };

    // Si hay una clave, guardamos el resultado para futuras peticiones iguales
    if (key) {
        idempotencyCache.set(key, result);
    }

    res.status(201).json(result);
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`
    🚀 Servidor del Laboratorio corriendo en http://localhost:${PORT}
    Protección de Idempotencia lista para testear.
    `);
});