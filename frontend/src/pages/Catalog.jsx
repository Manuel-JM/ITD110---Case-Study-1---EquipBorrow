import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Catalog() {
  const [equipment, setEquipment] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [borrowDate, setBorrowDate] = useState(today);
  const [returnDate, setReturnDate] = useState(nextWeek);

  const fetchEquipment = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/equipment');
      if (Array.isArray(response.data)) setEquipment(response.data);
    } catch (error) {
      console.error("Error fetching equipment:", error);
    }
  };

  useEffect(() => { fetchEquipment(); }, []);

  const handleBorrow = async () => {
    if (!studentName || !studentId || !email || !borrowDate || !returnDate) {
      alert("⚠️ Please fill in all required fields!");
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/borrow', { 
        studentName, studentId, email, equipmentId: selectedItem.equipmentId, borrowDate, returnDate 
      });
      alert("✅ Item borrowed successfully!");
      setSelectedItem(null);
      setStudentName('');
      setStudentId('');
      setEmail('');
      fetchEquipment(); 
    } catch (error) {
      alert("Error borrowing item. Ensure your backend is running.");
    }
  };

  const filteredEq = Array.isArray(equipment) ? equipment.filter(eq => {
    const nameMatch = eq.name ? eq.name.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    const catMatch = eq.category ? eq.category.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    return nameMatch || catMatch;
  }) : [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', margin: '0 0 10px 0', color: 'var(--text-main)' }}>Available Equipment</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1.1rem' }}>Click an item to check availability and borrow.</p>
        </div>
        <input 
          type="text" 
          placeholder="🔍 Search items..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '300px', padding: '12px 20px', borderRadius: '50px', border: '1px solid var(--border-color)', fontSize: '1rem' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
        {filteredEq.length > 0 ? filteredEq.map((item) => (
          <div 
            key={item._id || item.equipmentId} 
            onClick={() => item.availableQuantity > 0 && setSelectedItem(item)}
            style={{ 
              backgroundColor: 'var(--bg-card)', borderRadius: '16px', overflow: 'hidden', 
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', transition: 'all 0.3s ease', 
              border: `1px solid var(--border-color)`,
              borderTop: `4px solid var(--accent-primary)`, /* Cool colorful top accent! */
              cursor: item.availableQuantity > 0 ? 'pointer' : 'not-allowed',
              opacity: item.availableQuantity === 0 ? 0.6 : 1
            }}
          >
            <div style={{ height: '200px', backgroundColor: 'var(--bg-main)', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
              <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <span style={{ position: 'absolute', top: '15px', right: '15px', backgroundColor: 'var(--accent-primary)', padding: '5px 12px', borderRadius: '50px', fontSize: '0.85rem', fontWeight: 'bold', color: 'white' }}>
                {item.category}
              </span>
            </div>
            
            <div style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', margin: '0 0 15px 0', color: 'var(--text-main)' }}>{item.name}</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Availability:</span>
                <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: item.availableQuantity > 0 ? '#dcfce3' : '#fee2e2', color: item.availableQuantity > 0 ? '#166534' : '#991b1b', fontWeight: 'bold' }}>
                  {item.availableQuantity === 0 ? 'Out of Stock' : `${item.availableQuantity} / ${item.totalQuantity} Left`}
                </span>
              </div>
            </div>
          </div>
        )) : <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>No items match your search...</p>}
      </div>

      {selectedItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
          <div style={{ backgroundColor: 'var(--bg-card)', padding: '30px', borderRadius: '20px', width: '90%', maxWidth: '500px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-main)' }}>Borrow Equipment</h2>
              <button onClick={() => setSelectedItem(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)' }}>✖</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '5px' }}>FULL NAME</label>
                <input type="text" value={studentName} onChange={e => setStudentName(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '5px' }}>STUDENT ID</label>
                  <input type="text" value={studentId} onChange={e => setStudentId(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '5px' }}>EMAIL ADDRESS</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '5px' }}>DATE BORROWED</label>
                  <input type="date" value={borrowDate} onChange={e => setBorrowDate(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '5px' }}>EXPECTED RETURN</label>
                  <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
              </div>
              <button onClick={handleBorrow} style={{ marginTop: '10px', width: '100%', padding: '14px', backgroundColor: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer' }}>
                Confirm Borrowing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}