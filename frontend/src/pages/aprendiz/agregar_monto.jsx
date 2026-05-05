import "../../css/agregar_monto.css"
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const Agregar_monto = () => {
    const navigate = useNavigate();
    const [metas, setMetas] = useState([]);
    const [formData, setFormData] = useState({
        monto: "",
        id_ahorro: ""
    });
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMetas();
    }, []);

    const fetchMetas = async () => {
        try {
            const response = await fetch("/api/metas?usuario_id=1");
            const data = await response.json();
            setMetas(data);
        } catch (err) {
            console.error("Error al cargar metas:", err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.monto || parseFloat(formData.monto) <= 0) {
            setError("Por favor ingresa un monto válido mayor a cero.");
            return;
        }

        try {
            const response = await fetch("/api/metas/ahorro", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    usuario_id: 1 // TODO: Obtener de auth
                })
            });

            if (response.ok) {
                alert("Ahorro registrado y meta actualizada correctamente.");
                navigate("/Metas_de_ahorro");
            } else {
                const data = await response.json();
                setError(data.error || "Error al registrar el monto");
            }
        } catch (err) {
            setError("Error de conexión");
        }
    };

    return (
        <div className="main-content">
            <section className="formulario-monto">
                <h2>Registrar Apoyo Socioeconómico</h2>
                <p className="text-muted">Ingresa el monto de tu apoyo y vincúlalo a una meta de ahorro si lo deseas.</p>

                <form className="formulario" onSubmit={handleSubmit}>
                    {error && <div className="alert alert-danger p-2 mb-3 small">{error}</div>}

                    <label style={{ fontSize: "15px" }}>
                        Monto del apoyo socioeconómico ($):
                    </label>
                    <input
                        type="number"
                        name="monto"
                        placeholder="Ej: 100000"
                        style={{ fontSize: "17px" }}
                        value={formData.monto}
                        onChange={handleChange}
                        required
                    />

                    <label>Vincular a una meta de ahorro (Opcional):</label>
                    <select 
                        name="id_ahorro"
                        style={{ fontSize: "17px" }}
                        value={formData.id_ahorro}
                        onChange={handleChange}
                    >
                        <option value="">No vincular (Solo registro de ingreso)</option>
                        {metas.map(meta => (
                            <option key={meta.id_ahorro} value={meta.id_ahorro}>
                                {meta.meta} (Faltan: ${meta.valor_objetivo - meta.monto_actual})
                            </option>
                        ))}
                    </select>

                    <div className="d-flex gap-2 mt-4">
                        <button type="submit" className="btn-añadir">Registrar Ahorro</button>
                        <Link to="/Metas_de_ahorro" className="btn btn-outline-secondary d-flex align-items-center justify-content-center flex-grow-1 text-decoration-none">
                            Volver
                        </Link>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default Agregar_monto;