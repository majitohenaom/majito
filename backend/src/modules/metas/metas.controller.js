const service = require('./metas.service');

exports.getMetas = async (req, res) => {
    try {
        const usuario_id = req.user?.id_usuario || req.query.usuario_id; // Soporte temporal si req.user no está listo
        if (!usuario_id) return res.status(401).json({ error: "Usuario no autenticado" });

        const metas = await service.listarMetas(usuario_id);
        res.json(metas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.crearMeta = async (req, res) => {
    console.log("------------------------------------------");
    console.log("RECIBIENDO SOLICITUD POST /api/metas");
    console.log("Datos recibidos:", req.body);
    try {
        const usuario_id = req.user?.id_usuario || req.body.usuario_id;
        console.log("ID de usuario identificado:", usuario_id);
        
        if (!usuario_id) {
            console.log("ERROR: Usuario no identificado");
            return res.status(401).json({ error: "Usuario no autenticado" });
        }

        const result = await service.crearMeta(usuario_id, req.body);
        console.log("META CREADA CON ÉXITO, ID:", result.id);
        res.status(201).json(result);
    } catch (error) {
        console.error("ERROR EN EL CONTROLADOR:", error.message);
        res.status(400).json({ error: error.message });
    }
    console.log("------------------------------------------");
};

exports.actualizarMeta = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario_id = req.user?.id_usuario || req.body.usuario_id;
        if (!usuario_id) return res.status(401).json({ error: "Usuario no autenticado" });

        const result = await service.actualizarMeta(id, usuario_id, req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.eliminarMeta = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario_id = req.user?.id_usuario || req.query.usuario_id;
        if (!usuario_id) return res.status(401).json({ error: "Usuario no autenticado" });

        const result = await service.eliminarMeta(id, usuario_id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.registrarAhorro = async (req, res) => {
    try {
        const usuario_id = req.user?.id_usuario || req.body.usuario_id;
        if (!usuario_id) return res.status(401).json({ error: "Usuario no autenticado" });

        const result = await service.registrarAhorro(usuario_id, req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
