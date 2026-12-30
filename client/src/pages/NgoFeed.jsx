import { useState, useEffect } from 'react';
import API from '../api/axios';
import socket from '../socket';

const NgoFeed = () => {
  const [foods, setFoods] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [foodFilter, setFoodFilter] = useState('all');
  const [claimMsg, setClaimMsg] = useState('');
  const [liveAlert, setLiveAlert] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [claimingId, setClaimingId] = useState(null);

  const fetchData = async () => {
    setErrorMsg('');
    const errors = [];

    try {
      const { data } = await API.get('/food');
      setFoods(Array.isArray(data) ? data : []);
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || err.message;
      errors.push(`/food (${status || 'err'}): ${msg}`);
    }

    try {
      const { data } = await API.get('/claims/my-claims');
      setMyClaims(Array.isArray(data) ? data : []);
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || err.message;
      errors.push(`/claims/my-claims (${status || 'err'}): ${msg}`);
    }

    if (errors.length > 0) {
      setErrorMsg(errors.join(' | '));
    }
  };

  useEffect(() => {
    fetchData();

    socket.connect();
    socket.emit('joinRole', 'ngo');

    const onFoodCreated = (payload) => {
      setLiveAlert(payload.message || 'New surplus food posted!');
      fetchData();
    };
    const onFoodUnavailable = () => {
      fetchData();
    };
    const onPickupCompleted = (payload) => {
      setLiveAlert(payload.message || 'Pickup verified!');
      fetchData();
    };

    socket.on('food:created', onFoodCreated);
    socket.on('food:unavailable', onFoodUnavailable);
    socket.on('pickup:completed', onPickupCompleted);

    return () => {
      socket.off('food:created', onFoodCreated);
      socket.off('food:unavailable', onFoodUnavailable);
      socket.off('pickup:completed', onPickupCompleted);
      socket.disconnect();
    };
  }, []);

  const handleClaim = async (foodId) => {
    setClaimingId(foodId);
    setErrorMsg('');
    try {
      const { data } = await API.post(`/claims/${foodId}`);
      setClaimMsg(`Claimed! Your Pickup OTP is: ${data.claim.pickupOtp}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Claim failed');
    } finally {
      setClaimingId(null);
    }
  };

  const filteredFoods =
    foodFilter === 'all'
      ? foods
      : foods.filter((item) => item.foodType === foodFilter);

  return (
    <div style={styles.container}>
      <h2>Available Surplus Food</h2>

      {liveAlert && (
        <div style={styles.liveBanner}>
          <span>🔔 {liveAlert}</span>
          <button
            type="button"
            onClick={() => setLiveAlert('')}
            style={styles.closeLiveBtn}
          >
            ×
          </button>
        </div>
      )}

      <div style={styles.filterRow}>
        {['all', 'veg', 'non-veg', 'mixed'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFoodFilter(type)}
            style={{
              ...styles.filterBtn,
              backgroundColor: foodFilter === type ? '#16a34a' : '#e5e7eb',
              color: foodFilter === type ? '#fff' : '#111827',
            }}
          >
            {type === 'all' ? 'All' : type}
          </button>
        ))}
      </div>

      {errorMsg && <div style={styles.errorAlert}>{errorMsg}</div>}

      {claimMsg && (
        <div style={styles.alert}>
          <span>{claimMsg}</span>
          <button
            type="button"
            onClick={() => setClaimMsg('')}
            style={styles.closeBtn}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      )}

      {filteredFoods.length === 0 ? (
        <p>No available food listings right now.</p>
      ) : (
        <div style={styles.grid}>
          {filteredFoods.map((item) => (
            <div key={item._id} style={styles.card}>
              <h4>{item.title}</h4>
              <p><strong>Type:</strong> {item.foodType} | <strong>Qty:</strong> {item.quantity} servings</p>
              <p><strong>Donor:</strong> {item.donorId?.name} ({item.donorId?.phone})</p>
              <p><strong>Address:</strong> {item.address}</p>
              <p><strong>Deadline:</strong> {new Date(item.pickupDeadline).toLocaleString()}</p>
              <button
                disabled={claimingId === item._id}
                onClick={() => handleClaim(item._id)}
                style={styles.claimBtn}
              >
                {claimingId === item._id ? 'Claiming...' : 'Claim Pickup'}
              </button>
            </div>
          ))}
        </div>
      )}

      <h3 style={{ marginTop: '36px' }}>My Claimed Pickups</h3>
      {myClaims.length === 0 ? (
        <p>No claims yet.</p>
      ) : (
        <div style={styles.grid}>
          {myClaims.map((claim) => {
            const isDone =
              claim.status === 'completed' || claim.status === 'picked_up';
            return (
              <div key={claim._id} style={styles.card}>
                <h4>{claim.foodId?.title || 'Food Listing'}</h4>
                <p><strong>Address:</strong> {claim.foodId?.address || 'N/A'}</p>
                <p>
                  <strong>Status:</strong>{' '}
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#fff',
                      backgroundColor: isDone ? '#16a34a' : '#d97706',
                    }}
                  >
                    {claim.status}
                  </span>
                </p>
                <p style={{ color: '#d97706', fontWeight: 'bold' }}>
                  Pickup OTP: {claim.pickupOtp}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '900px', margin: '30px auto', padding: '0 20px' },
  liveBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#dbeafe', color: '#1e40af', borderRadius: '6px', marginBottom: '12px', fontWeight: 'bold' },
  closeLiveBtn: { background: 'transparent', border: 'none', fontSize: '18px', fontWeight: 'bold', color: '#1e40af', cursor: 'pointer' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' },
  filterBtn: { padding: '6px 12px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', textTransform: 'capitalize' },
  errorAlert: { padding: '12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', marginBottom: '16px', fontWeight: 'bold' },
  alert: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '6px', marginBottom: '16px', fontWeight: 'bold' },
  closeBtn: { background: 'transparent', border: 'none', fontSize: '18px', fontWeight: 'bold', color: '#166534', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px', marginTop: '12px' },
  card: { padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' },
  claimBtn: { marginTop: '8px', padding: '8px 14px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
};

export default NgoFeed;