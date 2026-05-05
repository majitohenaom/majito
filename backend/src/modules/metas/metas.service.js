const db = require('../../config/database');

/**
 * Obtener todas las metas de un usuario
 */
exports.listarMetas = async (usuario_id) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM metas_ahorro WHERE usuario_id_usuario = ? ORDER BY ultima_actualizacion DESC",
            [usuario_id]
        );
        return rows;
    } catch (error) {
        console.error("Error en listarMetas:", error);
        throw error;
    }
};

/**
 * Crear una nueva meta
 */
exports.crearMeta = async (usuario_id, data) => {
    const { nombre, monto_objetivo, fecha_limite, descripcion } = data;

    // Validación de monto
    if (!monto_objetivo || isNaN(monto_objetivo) || parseFloat(monto_objetivo) <= 0) {
        throw new Error("El monto de la meta debe ser un valor numérico positivo mayor a cero.");
    }

    // Validación de campos obligatorios
    if (!nombre || !fecha_limite) {
        throw new Error("El nombre y la fecha límite son obligatorios.");
    }

    // Validación de fecha futura
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaMeta = new Date(fecha_limite);
    if (fechaMeta <= hoy) {
        throw new Error("La fecha límite debe ser posterior a la fecha actual.");
    }

    console.log("Intentando insertar en DB:", { usuario_id, nombre, monto_objetivo, fecha_limite });

    try {
        const [result] = await db.query(
            "INSERT INTO metas_ahorro (usuario_id_usuario, meta, valor_objetivo, fecha_objetivo) VALUES (?, ?, ?, ?)",
            [usuario_id, nombre, parseFloat(monto_objetivo), fecha_limite]
        );
        console.log("Inserción exitosa!");
        return { id: result.insertId, message: "Meta creada exitosamente" };
    } catch (error) {
        console.error("DETALLE DEL ERROR EN DB:", error.sqlMessage || error.message);
        throw error;
    }
};

/**
 * Actualizar una meta existente
 */
exports.actualizarMeta = async (id_meta, usuario_id, data) => {
    const { nombre, monto_objetivo, monto_actual, fecha_limite, descripcion } = data;

    try {
        await db.query(
            `UPDATE metas_ahorro SET 
                meta = ?, 
                valor_objetivo = ?, 
                monto_actual = ?,
                fecha_objetivo = ?
            WHERE id_ahorro = ? AND usuario_id_usuario = ?`,
            [nombre, monto_objetivo, monto_actual || 0, fecha_limite, id_meta, usuario_id]
        );
        return { success: true };
    } catch (error) {
        console.error("Error en actualizarMeta:", error);
        throw error;
    }
};

/**
 * Eliminar una meta
 */
exports.eliminarMeta = async (id_meta, usuario_id) => {
    try {
        await db.query("DELETE FROM metas_ahorro WHERE id_ahorro = ? AND usuario_id_usuario = ?", [id_meta, usuario_id]);
        return { success: true };
    } catch (error) {
        console.error("Error en eliminarMeta:", error);
        throw error;
    }
};

/**
 * Registrar un ahorro (Ingreso de apoyo socioeconómico vinculado a una meta)
 */
exports.registrarAhorro = async (usuario_id, data) => {
    const { id_ahorro, monto } = data;

    if (!monto || isNaN(monto) || parseFloat(monto) <= 0) {
        throw new Error("El monto a ahorrar debe ser un valor positivo.");
    }

    try {
        // 1. Registrar en la tabla de ingresos
        await db.query(
            "INSERT INTO ingresos (usuario_id_usuario, monto, fecha_registro) VALUES (?, ?, CURDATE())",
            [usuario_id, monto]
        );

        // 2. Actualizar el monto_actual de la meta
        if (id_ahorro) {
            await db.query(
                "UPDATE metas_ahorro SET monto_actual = monto_actual + ?, ultima_actualizacion = NOW() WHERE id_ahorro = ? AND usuario_id_usuario = ?",
                [monto, id_ahorro, usuario_id]
            );
        }

        return { success: true };
    } catch (error) {
        console.error("Error en registrarAhorro:", error);
        throw error;
    }
};
