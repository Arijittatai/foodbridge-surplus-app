import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const hideAuthBadge = pathname === '/login' || pathname === '/register';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardPath = user?.role === 'donor' ? '/donor' : '/ngo';
  const dashboardLabel = user?.role === 'donor' ? 'Donor Dashboard' : 'Food Feed';

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>
        🍲 FoodBridge
      </Link>

      <div style={styles.right}>
        {!hideAuthBadge && user && (
          <>
            <Link to={dashboardPath} style={styles.link}>
              {dashboardLabel}
            </Link>
            <span style={styles.greeting}>Hi, {user.name}</span>
            <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#16a34a',
    color: '#fff',
  },
  brand: {
    color: '#fff',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '20px',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  link: {
    color: '#fff',
    textDecoration: 'none',
    fontWeight: '500',
  },
  greeting: {
    fontSize: '15px',
  },
  logoutBtn: {
    padding: '6px 14px',
    backgroundColor: '#dc2626',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
};

export default Navbar;