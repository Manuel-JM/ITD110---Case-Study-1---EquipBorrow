import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Catalog() {
  const [equipment, setEquipment] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // State to control the pop-up modal
  const [selectedItem, setSelectedItem] = useState(null);

  // Form State
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  
  // Set default dates (Today, and Return Date 7 days from now)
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
    // UPDATED: Added borrowDate to the safety net requirements!
    if (!studentName || !studentId || !email || !borrowDate || !returnDate) {
      alert("⚠️ Please fill in all required fields!");
      return;
    }
    
    try {
      await axios.post('http://localhost:5000/api/borrow', { 
        studentName, 
        studentId, 
        email, 
        equipmentId: selectedItem.equipmentId,
        borrowDate, // Sending the editable date to the backend
        returnDate 
      });
      
      alert("✅ Item borrowed successfully!");
      
      // Close modal and clear form
      setSelectedItem(null);
      setStudentName('');
      setStudentId('');
      setEmail('');
      
      fetchEquipment(); // Refresh inventory numbers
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
      {/* Header & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', margin: '0 0 10px 0', color: '#111827' }}>Available Equipment</h1>
          <p style={{ color: '#6b7280', margin: 0, fontSize: '1.1rem' }}>Click an item to check availability and borrow.</p>
        </div>
        <input 
          type="text" 
          placeholder="🔍 Search items..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '300px', padding: '12px 20px', borderRadius: '50px', border: '1px solid #d1d5db', fontSize: '1rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
        />
      </div>

      {/* Equipment Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
        {filteredEq.length > 0 ? filteredEq.map((item) => (
          <div 
            key={item._id || item.equipmentId} 
            // Clicking the card opens the modal if in stock
            onClick={() => item.availableQuantity > 0 && setSelectedItem(item)}
            style={{ 
              backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', 
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', transition: 'transform 0.2s', 
              border: '1px solid #f3f4f6',
              cursor: item.availableQuantity > 0 ? 'pointer' : 'not-allowed',
              opacity: item.availableQuantity === 0 ? 0.6 : 1
            }}
          >
            <div style={{ height: '200px', backgroundColor: '#f9fafb', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
              <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <span style={{ position: 'absolute', top: '15px', right: '15px', backgroundColor: 'rgba(255,255,255,0.9)', padding: '5px 12px', borderRadius: '50px', fontSize: '0.85rem', fontWeight: 'bold', color: '#374151', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                {item.category}
              </span>
            </div>
            
            <div style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', margin: '0 0 15px 0', color: '#111827' }}>{item.name}</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Availability:</span>
                <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: item.availableQuantity > 0 ? '#dcfce3' : '#fee2e2', color: item.availableQuantity > 0 ? '#166534' : '#991b1b', fontWeight: 'bold' }}>
                  {item.availableQuantity === 0 ? 'Out of Stock' : `${item.availableQuantity} / ${item.totalQuantity} Left`}
                </span>
              </div>
            </div>
          </div>
        )) : <p style={{ color: '#6b7280', fontSize: '1.2rem' }}>No items match your search...</p>}
      </div>

      {/* THE POP-UP MODAL */}
      {selectedItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '20px', width: '90%', maxWidth: '500px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#111827' }}>Borrow Equipment</h2>
              <button onClick={() => setSelectedItem(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#9ca3af' }}>✖</button>
            </div>

            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', padding: '15px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
              <img src={selectedItem.imageUrl} alt={selectedItem.name} style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
              <div>
                <h4 style={{ margin: '0 0 5px 0', color: '#111827' }}>{selectedItem.name}</h4>
                <span style={{ fontSize: '0.85rem', padding: '3px 8px', borderRadius: '5px', backgroundColor: '#dcfce3', color: '#166534', fontWeight: 'bold' }}>
                  {selectedItem.availableQuantity} Available
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#4b5563', marginBottom: '5px' }}>FULL NAME</label>
                <input type="text" value={studentName} onChange={e => setStudentName(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
              </div>
              
              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#4b5563', marginBottom: '5px' }}>STUDENT ID</label>
                  <input type="text" value={studentId} onChange={e => setStudentId(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#4b5563', marginBottom: '5px' }}>EMAIL ADDRESS</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#4b5563', marginBottom: '5px' }}>DATE BORROWED</label>
                  {/* UPDATED: Unlocked and styled correctly! */}
                  <input type="date" value={borrowDate} onChange={e => setBorrowDate(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', borderColor: '#4f46e5' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#4b5563', marginBottom: '5px' }}>EXPECTED RETURN</label>
                  <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', borderColor: '#4f46e5' }} />
                </div>
              </div>

              <button onClick={handleBorrow} style={{ marginTop: '10px', width: '100%', padding: '14px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer' }}>
                Confirm Borrowing
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}