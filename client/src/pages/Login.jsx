import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const auth = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setError('');
    setLoading(true);

    try {
      const cleanEmail = email.trim();
      const res = await API.post('/auth/login', {
        email: cleanEmail,
        password,
      });

      const payload = res?.data?.data ?? res?.data ?? {};
      const token = payload.token || res?.data?.token;
      const user =
        payload.user ||
        (payload._id || payload.email
          ? {
              _id: payload._id,
              id: payload._id || payload.id,
              name: payload.name,
              email: payload.email,
              role: payload.role,
            }
          : null);

      if (!token || !user) {
        setError('Invalid login response from server.');
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      if (typeof auth?.setToken === 'function') auth.setToken(token);
      if (typeof auth?.setUser === 'function') auth.setUser(user);

      const target = user.role === 'donor' ? '/donor' : '/ngo';
      window.location.assign(target);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Login failed. Check your email and password.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleLogin} style={styles.form} noValidate>
        <h2 style={styles.heading}>Login</h2>

        {error && <div style={styles.error}>{error}</div>}

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          style={styles.input}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          style={styles.input}
        />

        <button
          type="button"
          onClick={handleLogin}
          disabled={loading}
          style={styles.button}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p style={styles.forgotWrap}>
          <Link to="/forgot-password" style={styles.link}>
            Forgot password?
          </Link>
        </p>

        <p style={styles.footer}>
          Don&apos;t have an account? <Link to="/register" style={styles.link}>Register</Link>
        </p>
      </form>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 60px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  form: {
    width: '100%',
    maxWidth: '380px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '24px',
    borderRadius: '8px',
    border: '1px solid #374151',
    backgroundColor: '#18181b',
    color: '#fff',
  },
  heading: { textAlign: 'center', margin: '0 0 6px' },
  error: {
    padding: '10px',
    borderRadius: '6px',
    backgroundColor: '#7f1d1d',
    color: '#fecaca',
    fontSize: '14px',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid #4b5563',
    backgroundColor: '#27272a',
    color: '#fff',
    fontSize: '14px',
  },
  button: {
    padding: '10px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#16a34a',
    color: '#fff',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '15px',
  },
  forgotWrap: { textAlign: 'center', margin: '2px 0 0', fontSize: '13px' },
  footer: { textAlign: 'center', margin: '4px 0 0', fontSize: '14px' },
  link: { color: '#60a5fa', textDecoration: 'underline' },
};

export default Login;