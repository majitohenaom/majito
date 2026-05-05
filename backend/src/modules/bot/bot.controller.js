const service = require('./bot.service');

exports.preguntar = async (req, res) => {
    try {
        const usuario_id = req.user?.id_usuario || req.body.usuario_id;
        const { mensaje } = req.body;

        if (!usuario_id) return res.status(401).json({ error: "Usuario no autenticado" });
        if (!mensaje) return res.status(400).json({ error: "El mensaje es obligatorio" });

        const result = await service.procesarMensaje(usuario_id, mensaje);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
