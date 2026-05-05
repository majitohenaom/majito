import React, { useState, useEffect } from 'react';
import { FaBell, FaExclamationTriangle, FaCheckCircle, FaArrowRight, FaWallet } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import '../../css/Notificaciones.css';

const Notificaciones = () => {
    const [notificaciones, setNotificaciones] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulación de carga de datos desde el backend
        // En una implementación real, aquí se llamaría a fetch('/api/notificaciones')
        const mockNotificaciones = [
            {
                id_notificacion: 1,
                mensaje: "¡Alerta! Tus gastos de este mes ($850,000) han superado tus ingresos registrados ($750,000).",
                tipo: "ADVERTENCIA_FINANCIERA",
                leida: false,
                fecha_creacion: new Date().toISOString(),
                enlace: "/IAFinance"
            },
            {
                id_notificacion: 2,
                mensaje: "Has gastado de más en la categoría Alimentación. Gastado: $200,000, Límite: $150,000.",
                tipo: "ADVERTENCIA_FINANCIERA",
                leida: true,
                fecha_creacion: new Date(Date.now() - 86400000).toISOString(),
                enlace: "/IAFinance"
            }
        ];

        setTimeout(() => {
            setNotificaciones(mockNotificaciones);
            setLoading(false);
        }, 800);
    }, []);

    const marcarLeida = (id) => {
        setNotificaciones(notificaciones.map(n => 
            n.id_notificacion === id ? { ...n, leida: true } : n
        ));
    };

    return (
        <div className="notificaciones-container p-4">
            <div className="header-section mb-4 d-flex align-items-center gap-3">
                <div className="icon-badge">
                    <FaBell className="fs-3 text-primary" />
                </div>
                <div>
                    <h2 className="fw-bold m-0">Centro de Notificaciones</h2>
                    <p className="text-muted m-0">Mantente al tanto de tu salud financiera</p>
                </div>
            </div>

            {loading ? (
                <div className="text-center p-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                </div>
            ) : (
                <div className="notifications-list">
                    {notificaciones.length === 0 ? (
                        <div className="empty-state text-center p-5 card shadow-sm">
                            <FaCheckCircle className="fs-1 text-success mb-3" />
                            <h4>¡Todo en orden!</h4>
                            <p className="text-muted">No tienes alertas financieras pendientes.</p>
                        </div>
                    ) : (
                        notificaciones.map((notif) => (
                            <div 
                                key={notif.id_notificacion} 
                                className={`notification-card card mb-3 shadow-sm border-0 ${notif.leida ? 'leida' : 'no-leida'}`}
                            >
                                <div className="card-body d-flex gap-3">
                                    <div className="notif-icon-wrapper">
                                        {notif.tipo === 'ADVERTENCIA_FINANCIERA' ? (
                                            <FaExclamationTriangle className="text-warning fs-4" />
                                        ) : (
                                            <FaBell className="text-primary fs-4" />
                                        )}
                                    </div>
                                    <div className="flex-grow-1">
                                        <div className="d-flex justify-content-between align-items-start">
                                            <h6 className={`fw-bold mb-1 ${notif.leida ? 'text-muted' : 'text-dark'}`}>
                                                Alerta de Seguimiento
                                            </h6>
                                            <small className="text-muted">
                                                {new Date(notif.fecha_creacion).toLocaleDateString()}
                                            </small>
                                        </div>
                                        <p className="notif-message mb-2">{notif.mensaje}</p>
                                        <div className="d-flex justify-content-between align-items-center">
                                            <Link to={notif.enlace} className="btn-action d-flex align-items-center gap-1">
                                                Revisar Gastos <FaArrowRight size={12} />
                                            </Link>
                                            {!notif.leida && (
                                                <button 
                                                    onClick={() => marcarLeida(notif.id_notificacion)}
                                                    className="btn btn-link btn-sm text-decoration-none"
                                                >
                                                    Marcar como leída
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {!notif.leida && <div className="unread-indicator"></div>}
                            </div>
                        ))
                    )}
                </div>
            )}

            <div className="info-card mt-4 p-3 rounded-3 bg-light border">
                <div className="d-flex gap-2 align-items-center mb-2">
                    <FaWallet className="text-success" />
                    <h6 className="m-0 fw-bold">Consejo Financiero</h6>
                </div>
                <p className="small text-muted mb-0">
                    Recuerda que mantener tus gastos por debajo de tus ingresos es la clave para un ahorro exitoso. 
                    Revisa periódicamente tu presupuesto en el módulo <Link to="/IAFinance">IA Finance</Link>.
                </p>
            </div>
        </div>
    );
};

export default Notificaciones;
