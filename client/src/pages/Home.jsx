import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Turn Surplus Food into Hope</h1>
      <p style={styles.subtitle}>
        Connect weddings, restaurants, and canteens with nearby NGOs & volunteers to prevent food waste in real time.
      </p>
      <div style={styles.actions}>
        <Link to="/register" style={styles.primaryBtn}>Donate / Claim Food</Link>
        <Link to="/login" style={styles.secondaryBtn}>Login</Link>
      </div>
    </div>
  );
};

const styles = {
  container: { textAlign: 'center', padding: '80px 20px', maxWidth: '650px', margin: '0 auto' },
  title: { fontSize: '36px', color: '#111827', marginBottom: '16px' },
  subtitle: { fontSize: '17px', color: '#4b5563', lineHeight: '1.6', marginBottom: '32px' },
  actions: { display: 'flex', justifyContent: 'center', gap: '16px' },
  primaryBtn: { padding: '12px 24px', backgroundColor: '#16a34a', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold' },
  secondaryBtn: { padding: '12px 24px', backgroundColor: '#e5e7eb', color: '#111827', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold' },
};

export default Home;