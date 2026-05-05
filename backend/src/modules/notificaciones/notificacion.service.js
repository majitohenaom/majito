const db = require('../../config/database');

/**
 * Obtener todas las notificaciones de un usuario
 */
exports.obtenerNotificaciones = async (usuario_id) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM notificacion WHERE usuario_id_usuario = ? ORDER BY fecha_creacion DESC",
            [usuario_id]
        );
        return rows;
    } catch (error) {
        console.error("Error en obtenerNotificaciones:", error);
        throw error;
    }
};

/**
 * Marcar una notificación como leída
 */
exports.marcarComoLeida = async (id_notificacion) => {
    try {
        await db.query(
            "UPDATE notificacion SET leida = TRUE WHERE id_notificacion = ?",
            [id_notificacion]
        );
        return { success: true };
    } catch (error) {
        console.error("Error en marcarComoLeida:", error);
        throw error;
    }
};

/**
 * Lógica central para detectar excesos de gastos y generar notificaciones
 * Se basa en:
 * 1. Comparar Gastos vs Ingresos Totales (mes actual)
 * 2. Comparar Gastos por Categoría vs Presupuesto Estimado
 */
exports.detectarExcesoGastos = async (usuario_id) => {
    try {
        const mesActual = new Date().getMonth() + 1;
        const anioActual = new Date().getFullYear();

        // 1. Obtener ingresos totales del mes
        const [ingresos] = await db.query(
            "SELECT SUM(monto) as total_ingresos FROM ingresos WHERE usuario_id_usuario = ? AND MONTH(fecha_registro) = ? AND YEAR(fecha_registro) = ?",
            [usuario_id, mesActual, anioActual]
        );
        const totalIngresos = ingresos[0].total_ingresos || 0;

        // 2. Obtener gastos totales del mes
        const [gastos] = await db.query(
            "SELECT SUM(monto) as total_gastos FROM gastos WHERE usuario_id_usuario = ? AND MONTH(fecha_registro) = ? AND YEAR(fecha_registro) = ?",
            [usuario_id, mesActual, anioActual]
        );
        const totalGastos = gastos[0].total_gastos || 0;

        // --- REGLA 1: GASTOS > INGRESOS ---
        if (totalGastos > totalIngresos && totalIngresos > 0) {
            const mensaje = `¡Alerta! Tus gastos de este mes ($${totalGastos}) han superado tus ingresos registrados ($${totalIngresos}).`;
            await this.crearNotificacionSiNoExiste(usuario_id, mensaje, 'EXCESO_GLOBAL');
        }

        // --- REGLA 2: GASTOS POR CATEGORÍA > PRESUPUESTO ---
        const [presupuestos] = await db.query(
            "SELECT categoria, monto_limite FROM presupuesto_categoria WHERE usuario_id_usuario = ? AND mes_periodo = ? AND anio_periodo = ?",
            [usuario_id, mesActual, anioActual]
        );

        for (const pres of presupuestos) {
            const [gastoCat] = await db.query(
                "SELECT SUM(monto) as total_cat FROM gastos WHERE usuario_id_usuario = ? AND categoria = ? AND MONTH(fecha_registro) = ? AND YEAR(fecha_registro) = ?",
                [usuario_id, pres.categoria, mesActual, anioActual]
            );
            const totalCat = gastoCat[0].total_cat || 0;

            if (totalCat > pres.monto_limite) {
                const mensaje = `Has gastado de más en la categoría ${pres.categoria}. Gastado: $${totalCat}, Límite: $${pres.monto_limite}.`;
                await this.crearNotificacionSiNoExiste(usuario_id, mensaje, `EXCESO_CAT_${pres.categoria}`);
            }
        }

        return { success: true };
    } catch (error) {
        console.error("Error en detectarExcesoGastos:", error);
        throw error;
    }
};

/**
 * Crea una notificación si no existe una similar reciente (para no saturar)
 */
exports.crearNotificacionSiNoExiste = async (usuario_id, mensaje, tipo_ref) => {
    try {
        // Verificar si ya se envió una alerta similar hoy
        const [existe] = await db.query(
            "SELECT id_notificacion FROM notificacion WHERE usuario_id_usuario = ? AND mensaje = ? AND DATE(fecha_creacion) = CURDATE()",
            [usuario_id, mensaje]
        );

        if (existe.length === 0) {
            await db.query(
                "INSERT INTO notificacion (usuario_id_usuario, mensaje, tipo, enlace) VALUES (?, ?, 'ADVERTENCIA_FINANCIERA', '/IAFinance')",
                [usuario_id, mensaje]
            );
        }
    } catch (error) {
        console.error("Error en crearNotificacionSiNoExiste:", error);
    }
};
