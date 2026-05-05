const db = require('../../config/database');

/**
 * Procesa el mensaje del usuario y genera una respuesta basada en su situación financiera
 */
exports.procesarMensaje = async (usuario_id, mensaje) => {
    try {
        const msg = mensaje.toLowerCase();
        let respuesta = "";
        let tipo = 'CONSEJO';

        // 1. Obtener datos financieros del usuario para dar contexto
        const [ingresos] = await db.query(
            "SELECT SUM(monto) as total FROM ingresos WHERE usuario_id_usuario = ?", [usuario_id]
        );
        const [gastos] = await db.query(
            "SELECT SUM(monto) as total FROM gastos WHERE usuario_id_usuario = ?", [usuario_id]
        );
        const [metas] = await db.query(
            "SELECT COUNT(*) as total, SUM(monto_actual) as ahorrado, SUM(valor_objetivo) as objetivo FROM metas_ahorro WHERE usuario_id_usuario = ?", [usuario_id]
        );

        const totalIngresos = ingresos[0].total || 0;
        const totalGastos = gastos[0].total || 0;
        const balance = totalIngresos - totalGastos;

        // 2. Lógica de respuesta simplificada
        if (msg.includes("hola") || msg.includes("buenos días") || msg.includes("buenas tardes")) {
            respuesta = "¡Hola! Soy tu asistente de IA Finance. Puedo ayudarte a analizar tus gastos, ver tus metas o darte consejos financieros. ¿En qué te ayudo hoy?";
            tipo = 'FAQ';
        } 
        else if (msg.includes("resumen") || msg.includes("estado") || msg.includes("saldo")) {
            respuesta = `Tu situación actual: Has tenido $${totalIngresos.toLocaleString()} en ingresos y $${totalGastos.toLocaleString()} en gastos. Tu balance actual es de $${balance.toLocaleString()}. ${balance < 0 ? "¡Cuidado! Estás gastando más de lo que recibes." : "Vas por buen camino."}`;
        }
        else if (msg.includes("meta") || msg.includes("ahorro")) {
            if (metas[0].total > 0) {
                respuesta = `Tienes ${metas[0].total} metas de ahorro activas. Has ahorrado $${parseFloat(metas[0].ahorrado || 0).toLocaleString()} de un objetivo total de $${parseFloat(metas[0].objetivo || 0).toLocaleString()}.`;
            } else {
                respuesta = "Aún no tienes metas de ahorro registradas. ¡Te recomiendo crear una para empezar a planificar tu futuro!";
            }
        }
        else if (msg.includes("consejo") || msg.includes("ayuda")) {
            const consejos = [
                "Intenta ahorrar al menos el 10% de tus apoyos socioeconómicos.",
                "Revisa tus gastos en 'Alimentación', a veces pequeños antojos suman una gran cantidad.",
                "Usa el transporte público o camina cuando sea posible para reducir gastos de transporte.",
                "Antes de comprar algo, pregúntate: ¿Realmente lo necesito o solo lo quiero?",
                "Registra cada gasto, por pequeño que sea, para tener un control real de tu dinero."
            ];
            respuesta = consejos[Math.floor(Math.random() * consejos.length)];
        }
        else {
            respuesta = "No estoy seguro de entenderte del todo. Prueba preguntándome por tu 'resumen', tus 'metas' o pídeme un 'consejo'.";
            tipo = 'FAQ';
        }

        // 3. Guardar la interacción en la base de datos (según sena(2).sql)
        await db.query(
            "INSERT INTO interacciones_bot_finanzas (tipo, contenido, fecha_interaccion, ultima_actualizacion, usuario_id_usuario) VALUES (?, ?, CURDATE(), NOW(), ?)",
            [tipo, `Usuario: ${mensaje} | Bot: ${respuesta}`, usuario_id]
        );

        return { respuesta };
    } catch (error) {
        console.error("Error en procesarMensaje:", error);
        throw error;
    }
};
