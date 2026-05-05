import "../../css/agregar_meta.css"
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

const Agregar_meta = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: "",
        descripcion: "",
        monto_objetivo: "",
        fecha_limite: ""
    });
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Validaciones RN
        if (!formData.nombre || !formData.monto_objetivo || !formData.fecha_limite) {
            setError("Todos los campos obligatorios deben ser completados.");
            return;
        }

        const monto = parseFloat(formData.monto_objetivo);
        if (isNaN(monto) || monto <= 0) {
            setError("El monto debe ser un valor numérico positivo mayor a cero.");
            return;
        }

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const fechaMeta = new Date(formData.fecha_limite);
        if (fechaMeta <= hoy) {
            setError("La fecha límite debe ser posterior a la fecha actual.");
            return;
        }

        try {
            // Simulamos el envío al backend. En producción usar fetch o axios.
            console.log("Enviando meta:", formData);
            
            const response = await fetch("/api/metas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    usuario_id: 1 // TODO: Obtener del contexto de autenticación
                })
            });

            if (response.ok) {
                alert("Meta creada exitosamente");
                navigate("/Metas_de_ahorro");
            } else {
                const data = await response.json();
                setError(data.error || "Error al crear la meta");
            }
        } catch (err) {
            console.error("ERROR DE FETCH:", err);
            setError("Error de conexión con el servidor");
        }
    };

    return (
        <section className="formulario-meta">
            <h2>Crear meta de ahorro</h2>

            <form className="formulario" onSubmit={handleSubmit}>
                {error && <div className="alert alert-danger p-2 mb-3 small">{error}</div>}
                
                <label>Nombre del ahorro *:</label>
                <input 
                    type="text" 
                    name="nombre"
                    placeholder="Ej: Ahorro para Computador" 
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                />

                <label>Descripción del ahorro:</label>
                <textarea 
                    name="descripcion"
                    placeholder="Ingresar descripción opcional"
                    value={formData.descripcion}
                    onChange={handleChange}
                ></textarea>

                <label>Monto objetivo ($) *:</label>
                <input 
                    type="number" 
                    name="monto_objetivo"
                    placeholder="Ej: 1500000" 
                    value={formData.monto_objetivo}
                    onChange={handleChange}
                    required
                />

                <label>Fecha límite *:</label>
                <input 
                    type="date" 
                    name="fecha_limite"
                    value={formData.fecha_limite}
                    onChange={handleChange}
                    required
                />

                <div className="d-flex gap-2 mt-3">
                    <button type="submit" className="btn-crear">Crear Meta</button>
                    <Link to="/Metas_de_ahorro" className="btn-cancelar text-decoration-none text-center d-flex align-items-center justify-content-center">
                        Cancelar
                    </Link>
                </div>
            </form>
        </section>
    );
};

export default Agregar_meta;