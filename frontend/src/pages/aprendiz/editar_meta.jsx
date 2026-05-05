import "../../css/editar_meta.css"
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";

const Editar_meta = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: "",
        descripcion: "",
        monto_objetivo: "",
        monto_actual: "",
        fecha_limite: ""
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMetaDetails();
    }, [id]);

    const fetchMetaDetails = async () => {
        try {
            const response = await fetch(`/api/metas?usuario_id=1`);
            const data = await response.json();
            const meta = data.find(m => m.id_ahorro === parseInt(id));
            
            if (meta) {
                const fecha = new Date(meta.fecha_objetivo).toISOString().split('T')[0];
                setFormData({
                    nombre: meta.meta,
                    descripcion: meta.descripcion,
                    monto_objetivo: meta.valor_objetivo,
                    monto_actual: meta.monto_actual,
                    fecha_limite: fecha
                });
            } else {
                setError("Meta no encontrada");
            }
            setLoading(false);
        } catch (err) {
            setError("Error al cargar los detalles de la meta");
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const monto = parseFloat(formData.monto_objetivo);
        if (isNaN(monto) || monto <= 0) {
            setError("El monto objetivo debe ser un valor numérico positivo mayor a cero.");
            return;
        }

        try {
            const response = await fetch(`/api/metas/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    usuario_id: 1 // TODO: Obtener del contexto de autenticación
                })
            });

            if (response.ok) {
                alert("Meta actualizada exitosamente");
                navigate("/Metas_de_ahorro");
            } else {
                const data = await response.json();
                setError(data.error || "Error al actualizar la meta");
            }
        } catch (err) {
            setError("Error de conexión con el servidor");
        }
    };

    if (loading) return <div className="text-center p-5">Cargando...</div>;

    return (
        <section className="formulario-editar">
            <h2>Editar Meta: {formData.nombre}</h2>

            <form className="formulario" onSubmit={handleSubmit}>
                {error && <div className="alert alert-danger p-2 mb-3 small">{error}</div>}
                
                <label>Nombre del ahorro:</label>
                <input 
                    type="text" 
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                />

                <label>Descripción del ahorro:</label>
                <textarea 
                    name="descripcion"
                    value={formData.descripcion || ""}
                    onChange={handleChange}
                ></textarea>

                <label>Monto objetivo ($):</label>
                <input 
                    type="number" 
                    name="monto_objetivo"
                    value={formData.monto_objetivo}
                    onChange={handleChange}
                    required
                />

                <label>Monto ahorrado actualmente ($):</label>
                <input 
                    type="number" 
                    name="monto_actual"
                    value={formData.monto_actual}
                    onChange={handleChange}
                />

                <label>Fecha límite:</label>
                <input 
                    type="date" 
                    name="fecha_limite"
                    value={formData.fecha_limite}
                    onChange={handleChange}
                    required
                />

                <div className="d-flex gap-2 mt-3">
                    <button type="submit" className="btn-actualizar">Guardar Cambios</button>
                    <Link to="/Metas_de_ahorro" className="btn-cancelar text-decoration-none text-center d-flex align-items-center justify-content-center">
                        Cancelar
                    </Link>
                </div>
            </form>
        </section>
    );
};

export default Editar_meta;