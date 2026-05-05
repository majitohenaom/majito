import "../css/header.css";
import { useEffect, useState } from "react";
import { FaUserCircle, FaCaretDown, FaBell } from "react-icons/fa";
import { Link } from "react-router-dom";

const Header = () => {
  const [hora, setHora] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setHora(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-white p-4 d-flex justify-content-between align-items-center header-fixed">
      <div>
        <h5 className="titulo">Bienvenido, Santiago Vacca</h5>
        <p>Mantente al día en la administración de tus ingresos</p>
      </div>

      <div className="d-flex align-items-center">
        <Link to="/Notificaciones" className="text-white me-4 position-relative">
          <FaBell className="header-icon" />
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.6rem' }}>
            2
          </span>
        </Link>
        <FaUserCircle className="me-2 header-icon" />
        <span>Aprendiz</span>
        <FaCaretDown className="ms-1 me-3 header-icon-small" />
        <span>{hora}</span>
      </div>
    </div>
  );
};

export default Header;

