import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Dashboard() {
  const [borrowings, setBorrowings] = useState([]);

  const fetchBorrowings = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/borrowings');
      if (Array.isArray(response.data)) setBorrowings(response.data);
    } catch (error) {
      console.error("Error fetching borrowings:", error);
    }
  };

  useEffect(() => { fetchBorrowings(); }, []);

  const handleReturn = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/return/${id}`);
      fetchBorrowings();
    } catch (error) {
      alert("Error returning item.");
    }
  };

  // NEW: The Undo Function!
  const handleUndoReturn = async (id) => {
    if (window.confirm("Undo this return? The item will be marked as currently borrowed again.")) {
      try {
        await axios.put(`http://localhost:5000/api/undo-return/${id}`);
        fetchBorrowings();
      } catch (error) {
        alert("Error undoing return.");
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to completely delete this record?")) {
      try {
        await axios.delete(`http://localhost:5000/api/borrowings/${id}`);
        fetchBorrowings();
      } catch (error) {
         alert("Error deleting record.");
      }
    }
  };

  const activeBorrowings = Array.isArray(borrowings) ? borrowings.filter(b => b.status === 'Borrowed').length : 0;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', margin: '0 0 5px 0', color: '#111827' }}>System Dashboard</h1>
          <p style={{ color: '#6b7280', margin: 0, fontSize: '1.1rem' }}>Manage all equipment transactions.</p>
        </div>
        <a href="http://localhost:5000/api/backup" download style={{ textDecoration: 'none' }}>
          <button style={{ padding: '12px 20px', backgroundColor: '#111827', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📥 Download JSON Backup
          </button>
        </a>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', flex: 1, borderLeft: '5px solid #4f46e5' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#6b7280', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Active Borrowings</h3>
          <span style={{ color: '#111827', fontSize: '3rem', fontWeight: '900' }}>{activeBorrowings}</span>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #f3f4f6' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb', textAlign: 'left' }}>
              <th style={{ padding: '15px 25px', color: '#4b5563', fontWeight: 'bold', fontSize: '0.9rem' }}>STUDENT DETAILS</th>
              <th style={{ padding: '15px 25px', color: '#4b5563', fontWeight: 'bold', fontSize: '0.9rem' }}>ITEM</th>
              <th style={{ padding: '15px 25px', color: '#4b5563', fontWeight: 'bold', fontSize: '0.9rem' }}>DATES</th>
              <th style={{ padding: '15px 25px', color: '#4b5563', fontWeight: 'bold', fontSize: '0.9rem' }}>STATUS</th>
              <th style={{ padding: '15px 25px', color: '#4b5563', fontWeight: 'bold', fontSize: '0.9rem', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(borrowings) && borrowings.length > 0 ? borrowings.map((b) => (
              <tr key={b._id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'white'}>
                <td style={{ padding: '15px 25px' }}>
                  <div style={{ fontWeight: 'bold', color: '#111827' }}>{b.studentName}</div>
                  <div style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '3px' }}>ID: {b.studentId}</div>
                  <div style={{ color: '#4f46e5', fontSize: '0.85rem', marginTop: '3px' }}>{b.email}</div>
                </td>
                <td style={{ padding: '15px 25px', color: '#374151', fontWeight: '500' }}>{b.equipmentName}</td>
                <td style={{ padding: '15px 25px' }}>
                  <div style={{ color: '#374151', fontSize: '0.9rem' }}><strong>Out:</strong> {b.borrowDate ? new Date(b.borrowDate).toLocaleDateString() : 'N/A'}</div>
                  <div style={{ color: '#dc2626', fontSize: '0.9rem', marginTop: '3px' }}><strong>Due:</strong> {b.returnDate ? new Date(b.returnDate).toLocaleDateString() : 'N/A'}</div>
                </td>
                <td style={{ padding: '15px 25px' }}>
                  <span style={{ 
                    padding: '6px 12px', 
                    borderRadius: '50px', 
                    fontSize: '0.85rem', 
                    fontWeight: 'bold',
                    backgroundColor: b.status === 'Returned' ? '#dcfce3' : '#fef3c7', 
                    color: b.status === 'Returned' ? '#166534' : '#92400e' 
                  }}>
                    {b.status}
                  </span>
                </td>
                <td style={{ padding: '15px 25px', textAlign: 'right' }}>
                  {b.status === 'Borrowed' ? (
                    <button onClick={() => handleReturn(b._id)} style={{ marginRight: '10px', padding: '8px 15px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>✓ Return</button>
                  ) : (
                    // NEW: The orange Undo button shows up if the status is Returned
                    <button onClick={() => handleUndoReturn(b._id)} style={{ marginRight: '10px', padding: '8px 15px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>↩ Undo</button>
                  )}
                  <button onClick={() => handleDelete(b._id)} style={{ padding: '8px 15px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>🗑 Delete</button>
                </td>
              </tr>
            )) : <tr><td colSpan="5" style={{textAlign: 'center', padding: '40px', color: '#6b7280', fontSize: '1.1rem'}}>No borrowing records found in the database.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}