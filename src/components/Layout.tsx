import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const home = user?.role === 'DRIVER' ? '/driver' : '/passenger';

  return (
    <div className="app">
      <nav className="navbar">
        <Link to={home} className="navbar-brand">
          🚗 UberClone
        </Link>
        <div className="navbar-links">
          <Link to={home}>Dashboard</Link>
          <Link to="/history">Historial</Link>
        </div>
        <div className="navbar-user">
          <span>
            {user?.firstName} {user?.lastName}
            <span className="navbar-role"> · {user?.role === 'DRIVER' ? 'Conductor' : 'Pasajero'}</span>
          </span>
          <button className="btn btn-outline btn-sm" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </nav>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
