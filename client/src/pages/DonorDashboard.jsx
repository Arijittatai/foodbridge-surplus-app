import { useState, useEffect } from 'react';
import API from '../api/axios';
import socket from '../socket';

const DonorDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    foodType: 'veg',
    quantity: '',
    address: '',
    pickupDeadline: '',
  });
  const [msg, setMsg] = useState('');
  const [liveAlert, setLiveAlert] = useState('');
  const [otpInputs, setOtpInputs] = useState({});
  const [claimIds, setClaimIds] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [verifyingId, setVerifyingId] = useState(null);

  const fetchMyPosts = async () => {
    try {
      const { data } = await API.get('/food/my-posts');
      setPosts(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyPosts();

    socket.connect();
    socket.emit('joinRole', 'donor');

    const handleClaimed = (payload) => {
      setLiveAlert(payload.message || 'A food listing was claimed!');
      fetchMyPosts();
    };

    socket.on('food:claimed', handleClaimed);

    return () => {
      socket.off('food:claimed', handleClaimed);
      socket.disconnect();
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setSubmitting(true);
    try {
      await API.post('/food', formData);
      setMsg('Food listing posted successfully!');
      setFormData({
        title: '',
        description: '',
        foodType: 'veg',
        quantity: '',
        address: '',
        pickupDeadline: '',
      });
      fetchMyPosts();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error posting food');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/food/${id}`);
      fetchMyPosts();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete');
    }
  };

  const loadClaimForPost = async (foodId) => {
    try {
      const { data } = await API.get(`/claims/food/${foodId}`);
      setClaimIds((prev) => ({ ...prev, [foodId]: data._id }));
      setMsg(`Claim loaded for NGO: ${data.ngoId?.name || 'Verified NGO'}`);
    } catch (err) {
      alert(err.response?.data?.message || 'No active claim found');
    }
  };

  const handleVerifyOtp = async (foodId) => {
    const claimId = claimIds[foodId];
    const otp = otpInputs[foodId];
    if (!claimId || !otp) {
      return alert('Age "Load Claim" click koro, tarpor 4-digit OTP dao');
    }

    setVerifyingId(foodId);
    try {
      await API.patch(`/claims/${claimId}/complete`, { otp });
      setMsg('Pickup verified! Status updated to picked_up.');
      setOtpInputs((prev) => ({ ...prev, [foodId]: '' }));
      setClaimIds((prev) => {
        const copy = { ...prev };
        delete copy[foodId];
        return copy;
      });
      fetchMyPosts();
    } catch (err) {
      alert(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div style={styles.container}>
      <h2>Donor Dashboard</h2>

      {liveAlert && (
        <div style={styles.liveBanner}>
          <span>🔔 {liveAlert}</span>
          <button
            type="button"
            onClick={() => setLiveAlert('')}
            style={styles.closeBtn}
          >
            ×
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <h3>Post Surplus Food</h3>
        {msg && <p style={{ color: '#16a34a', fontWeight: 'bold' }}>{msg}</p>}
        <input
          name="title"
          placeholder="Title (e.g., Veg Biryani - 20 plates)"
          value={formData.title}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <input
          name="description"
          placeholder="Short description (optional)"
          value={formData.description}
          onChange={handleChange}
          style={styles.input}
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <select
            name="foodType"
            value={formData.foodType}
            onChange={handleChange}
            style={{ ...styles.input, flex: 1 }}
          >
            <option value="veg">Veg</option>
            <option value="non-veg">Non-Veg</option>
            <option value="mixed">Mixed</option>
          </select>
          <input
            name="quantity"
            type="number"
            placeholder="Quantity (servings)"
            value={formData.quantity}
            onChange={handleChange}
            required
            style={{ ...styles.input, flex: 1 }}
          />
        </div>
        <input
          name="address"
          placeholder="Pickup Address"
          value={formData.address}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <label style={{ fontSize: '13px', color: '#555' }}>Pickup Deadline:</label>
        <input
          name="pickupDeadline"
          type="datetime-local"
          value={formData.pickupDeadline}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <button type="submit" disabled={submitting} style={styles.button}>
          {submitting ? 'Posting...' : 'Post Food'}
        </button>
      </form>

      <h3 style={{ marginTop: '32px' }}>My Posts</h3>
      {posts.length === 0 ? (
        <p>No food listings posted yet.</p>
      ) : (
        <div style={styles.grid}>
          {posts.map((item) => (
            <div key={item._id} style={styles.card}>
              <h4 style={{ margin: '0 0 8px', overflowWrap: 'anywhere' }}>{item.title}</h4>
              <p style={styles.cardText}><strong>Type:</strong> {item.foodType} | <strong>Qty:</strong> {item.quantity} servings</p>
              <p style={styles.cardText}><strong>Address:</strong> {item.address}</p>
              <p style={styles.cardText}><strong>Deadline:</strong> {new Date(item.pickupDeadline).toLocaleString()}</p>
              <p style={styles.cardText}>
                <strong>Status:</strong>{' '}
                <span style={styles.badge(item.status)}>{item.status}</span>
              </p>

              {item.status === 'available' && (
                <button onClick={() => handleDelete(item._id)} style={styles.deleteBtn}>
                  Delete
                </button>
              )}

              {item.status === 'claimed' && (
                <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => loadClaimForPost(item._id)}
                    style={{ padding: '6px 8px', fontSize: '12px', cursor: 'pointer' }}
                  >
                    {claimIds[item._id] ? 'Claim Loaded ✓' : 'Load Claim'}
                  </button>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="4-digit OTP"
                      value={otpInputs[item._id] || ''}
                      onChange={(e) =>
                        setOtpInputs((prev) => ({ ...prev, [item._id]: e.target.value }))
                      }
                      style={{ width: '95px', padding: '6px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    <button
                      type="button"
                      disabled={verifyingId === item._id}
                      onClick={() => handleVerifyOtp(item._id)}
                      style={{
                        flex: 1,
                        padding: '6px 10px',
                        backgroundColor: '#16a34a',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                      }}
                    >
                      {verifyingId === item._id ? 'Verifying...' : 'Verify'}
                    </button>
                  </div>
                </div>
              )}

              {item.status === 'picked_up' && (
                <p style={{ marginTop: '8px', fontSize: '12px', color: '#16a34a', fontWeight: 'bold' }}>
                  Pickup Completed ✓
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '800px', margin: '30px auto', padding: '0 20px' },
  liveBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#fef3c7', color: '#92400e', borderRadius: '6px', marginBottom: '14px', fontWeight: 'bold' },
  closeBtn: { background: 'transparent', border: 'none', fontSize: '18px', fontWeight: 'bold', color: '#92400e', cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#fafafa' },
  input: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '14px' },
  button: { padding: '10px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px', marginTop: '12px' },
  card: {
    minWidth: 0,
    width: '100%',
    boxSizing: 'border-box',
    overflow: 'hidden',
    overflowWrap: 'anywhere',
    wordBreak: 'break-word',
    padding: '16px',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
  },
  cardText: {
    margin: '6px 0',
    overflowWrap: 'anywhere',
    wordBreak: 'break-word',
  },
  deleteBtn: { marginTop: '8px', padding: '6px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  badge: (status) => ({
    padding: '2px 8px',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '12px',
    backgroundColor: status === 'available' ? '#16a34a' : status === 'claimed' ? '#d97706' : '#6b7280',
  }),
};

export default DonorDashboard;