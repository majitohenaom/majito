const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const authRoutes = require("./modules/auth/auth.routes");
const adminRoutes = require("./modules/admin/admin.routes");
const aprendizRoutes = require("./modules/aprendiz/aprendiz.routes");
const notificacionRoutes = require("./modules/notificaciones/notificacion.routes");
const metasRoutes = require("./modules/metas/metas.routes");
const botRoutes = require("./modules/bot/bot.routes");

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/aprendiz", aprendizRoutes);
app.use("/api/notificaciones", notificacionRoutes);
app.use("/api/metas", metasRoutes);
app.use("/api/bot", botRoutes);

app.get("/api/test", (req, res) => {
    res.json({ message: "Backend conectado correctamente" });
});

// NUEVO: Manejador de rutas no encontradas (404) para diagnóstico
app.use((req, res) => {
    console.log(`404 - Ruta no encontrada: ${req.method} ${req.url}`);
    res.status(404).json({ 
        error: "Ruta no encontrada en el servidor",
        path: req.url,
        method: req.method
    });
});

module.exports = app;
