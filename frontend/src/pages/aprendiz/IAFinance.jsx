import "../../css/IAFinance.css"
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Chart from "chart.js/auto";
import { FaPaperPlane, FaWallet, FaRobot, FaUser } from "react-icons/fa";

const IAFinance = () => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  
  const [messages, setMessages] = useState([
    { role: 'bot', text: '¡Hola! Soy tu asistente IA Finance. ¿En qué puedo ayudarte hoy con tus finanzas?' }
  ]);
  const [input, setInput] = useState('');
  const [financialData, setFinancialData] = useState({
    totalAhorrado: 0,
    totalObjetivo: 0,
    totalIngresos: 0,
    totalGastos: 0,
    categorias: []
  });

  useEffect(() => {
    fetchFinancialData();
  }, []);

  useEffect(() => {
    if (financialData.categorias.length > 0) {
      renderChart();
    }
  }, [financialData]);

  const fetchFinancialData = async () => {
    try {
      // TODO: Usar ID real del usuario
      const userId = 1;
      
      const resMetas = await fetch(`/api/metas?usuario_id=${userId}`);
      const metas = await resMetas.json();
      
      const resNotif = await fetch(`/api/notificaciones?usuario_id=${userId}`);
      // Aquí podríamos obtener más datos si hubiera un endpoint consolidado.
      // Por ahora simulamos o calculamos de las metas
      
      const ahorrado = metas.reduce((acc, m) => acc + parseFloat(m.monto_actual || 0), 0);
      const objetivo = metas.reduce((acc, m) => acc + parseFloat(m.valor_objetivo || 0), 0);
      
      setFinancialData(prev => ({
        ...prev,
        totalAhorrado: ahorrado,
        totalObjetivo: objetivo,
        // Simulamos categorías por ahora hasta tener endpoint de gastos
        categorias: [
            { label: 'Transporte', value: 225000 },
            { label: 'Alimentación', value: 150000 },
            { label: 'Otros', value: 80000 }
        ]
      }));
    } catch (err) {
      console.error("Error al cargar datos financieros:", err);
    }
  };

  const renderChart = () => {
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new Chart(chartRef.current, {
      type: "doughnut",
      data: {
        labels: financialData.categorias.map(c => c.label),
        datasets: [
          {
            data: financialData.categorias.map(c => c.value),
            backgroundColor: ["#dc3545", "#28a745", "#0d6efd"],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "bottom" },
        },
      },
    });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    try {
      const response = await fetch("/api/bot/preguntar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: input, usuario_id: 1 })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.respuesta }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Lo siento, tuve un problema de conexión.' }]);
    }
  };

  return (
    <>
      <br />
      <div className="container p-4">
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="ia-card shadow-sm">
              <div className="chat-header p-3 border-bottom bg-light d-flex align-items-center gap-2">
                <FaRobot className="text-primary" size={24} />
                <h5 className="m-0 fw-bold">Asistente IA Finance</h5>
              </div>
              <div className="chat-messages p-3" style={{ height: '400px', overflowY: 'auto' }}>
                {messages.map((msg, idx) => (
                  <div key={idx} className={`d-flex mb-3 ${msg.role === 'user' ? 'justify-content-end' : ''}`}>
                    <div className={`p-3 rounded shadow-sm ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-white border'}`} style={{ maxWidth: '80%' }}>
                      <div className="d-flex align-items-center gap-2 mb-1 small opacity-75">
                        {msg.role === 'user' ? <FaUser /> : <FaRobot />}
                        <span>{msg.role === 'user' ? 'Tú' : 'IA Finance'}</span>
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="chat-input-wrapper p-3 border-top">
                <form className="chat-box" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    className="chat-input"
                    placeholder="Escribe tu consulta financiera aquí..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                  />
                  <button type="submit" className="chat-btn">
                    <FaPaperPlane />
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card meta-card p-3 shadow-sm border-0">
              <h6 className="fw-bold text-uppercase small text-muted mb-3">Resumen de Ahorro</h6>
              <h5 className="fw-bold text-success">Total Ahorrado</h5>
              <h4 className="fw-bold">${financialData.totalAhorrado.toLocaleString()}</h4>
              <div className="progress my-2" style={{ height: '8px' }}>
                <div 
                    className="progress-bar bg-success" 
                    role="progressbar" 
                    style={{ width: `${(financialData.totalAhorrado / financialData.totalObjetivo) * 100}%` }}
                ></div>
              </div>
              <small className="text-muted">
                Objetivo Total: ${financialData.totalObjetivo.toLocaleString()}
              </small>
            </div>

            <div className="card presupuesto-card p-3 mt-4 shadow-sm border-0">
              <h6 className="fw-bold d-flex align-items-center gap-2">
                <FaWallet className="text-primary" /> Mi Presupuesto
              </h6>
              <p className="text-muted small">
                Analiza tus ingresos y gastos para mantener tus finanzas sanas.
              </p>
              <Link to="/Agregar_monto" className="btn btn-sm btn-outline-primary">Registrar Ingreso</Link>
            </div>

            <div className="card categorias-card p-3 mt-4 shadow-sm border-0">
              <h6 className="fw-bold mb-3">Distribución de Gastos</h6>
              <canvas ref={chartRef}></canvas>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default IAFinance;