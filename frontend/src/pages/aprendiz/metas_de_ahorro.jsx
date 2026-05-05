import "../../css/metas_de_ahorro.css"
import { Link } from "react-router-dom";
import { FaEdit, FaTrash, FaPlusCircle, FaPiggyBank } from "react-icons/fa";
import { useEffect, useState } from "react";

const Metas_de_ahorro = () => {
  const [metas, setMetas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetas();
  }, []);

  const fetchMetas = async () => {
    try {

      const response = await fetch("/api/metas?usuario_id=1");
      const data = await response.json();
      setMetas(data);
      setLoading(false);
    } catch (error) {
      console.error("Error al cargar metas:", error);
      setLoading(false);
    }
  };

  const eliminarMeta = async (id) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta meta?")) {
      try {
        const response = await fetch(`/api/metas/${id}?usuario_id=1`, {
          method: "DELETE"
        });
        if (response.ok) {
          setMetas(metas.filter(m => m.id_ahorro !== id));
        }
      } catch (error) {
        console.error("Error al eliminar meta:", error);
      }
    }
  };

  return (
    <section className="contenido p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold m-0">Mis Metas de Ahorro</h2>
        <div className="d-flex gap-2">
          <Link to="/Agregar_meta" className="btn btn-primary d-flex align-items-center gap-2">
            <FaPlusCircle /> Nueva Meta
          </Link>
          <Link to="/Agregar_monto" className="btn btn-success d-flex align-items-center gap-2">
            <FaPlusCircle /> Añadir Ahorro
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-5">Cargando metas...</div>
      ) : (
        <div className="grid">
          {metas.length === 0 ? (
            <div className="card text-center p-5 border-dashed w-100 grid-full-width">
              <FaPiggyBank size={50} className="text-muted mb-3" />
              <h4>No tienes metas registradas</h4>
              <p className="text-muted">¡Empieza hoy mismo a planificar tu futuro!</p>
            </div>
          ) : (
            metas.map((meta) => (
              <div key={meta.id_ahorro} className="card shadow-sm border-0">
                <div className="card-header bg-transparent border-0 pt-3">
                  <h3 className="h5 fw-bold text-primary">{meta.meta}</h3>
                </div>
                <div className="card-body">
                  <div className="progress mb-3" style={{ height: '10px' }}>
                    <div
                      className="progress-bar bg-success"
                      role="progressbar"
                      style={{ width: `${(meta.monto_actual / meta.valor_objetivo) * 100}%` }}
                    ></div>
                  </div>
                  <p className="mb-1"><strong>Ahorrado:</strong> ${parseFloat(meta.monto_actual || 0).toLocaleString()}</p>
                  <p className="mb-1"><strong>Objetivo:</strong> ${parseFloat(meta.valor_objetivo).toLocaleString()}</p>
                  <p className="mb-1 small text-muted"><strong>Fecha Límite:</strong> {new Date(meta.fecha_objetivo).toLocaleDateString()}</p>
                  {meta.descripcion && <p className="mt-2 small italic text-muted">{meta.descripcion}</p>}
                </div>
                <div className="card-footer bg-transparent border-0 pb-3 d-flex gap-2">
                  <Link to={`/Editar_meta/${meta.id_ahorro}`} className="btn btn-outline-primary btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-1">
                    <FaEdit /> Editar
                  </Link>
                  <button onClick={() => eliminarMeta(meta.id_ahorro)} className="btn btn-outline-danger btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-1">
                    <FaTrash /> Borrar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
};

export default Metas_de_ahorro;