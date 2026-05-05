const service = require('./notificacion.service');

exports.getNotificaciones = async (req, res) => {
    try {
        const usuario_id = req.user?.id_usuario; // Asumiendo que el middleware de auth pone el user en req.user
        
        if (!usuario_id) {
            return res.status(401).json({ error: "Usuario no autenticado" });
        }

        // Ejecutar detección antes de devolver la lista
        await service.detectarExcesoGastos(usuario_id);

        const notificaciones = await service.obtenerNotificaciones(usuario_id);
        res.json(notificaciones);
    } catch (error) {
        console.error("Error al obtener notificaciones:", error);
        res.status(500).json({ error: "Error al obtener notificaciones" });
    }
};

exports.marcarLeida = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await service.marcarComoLeida(id);
        res.json(result);
    } catch (error) {
        console.error("Error al marcar como leída:", error);
        res.status(500).json({ error: "Error al actualizar notificación" });
    }
};
