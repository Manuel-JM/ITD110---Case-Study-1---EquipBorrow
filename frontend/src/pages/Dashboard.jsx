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
          <h1 style={{ fontSize: '2.5rem', margin: '0 0 5px 0', color: 'var(--text-main)' }}>System Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1.1rem' }}>Manage all equipment transactions.</p>
        </div>
        <a href="http://localhost:5000/api/backup" download style={{ textDecoration: 'none' }}>
          <button style={{ padding: '12px 20px', backgroundColor: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📥 Download JSON Backup
          </button>
        </a>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', flex: 1, borderLeft: '5px solid var(--accent-primary)' }}>
          <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Active Borrowings</h3>
          <span style={{ color: 'var(--text-main)', fontSize: '3rem', fontWeight: '900' }}>{activeBorrowings}</span>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
              <th style={{ padding: '15px 25px', color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '0.9rem' }}>STUDENT DETAILS</th>
              <th style={{ padding: '15px 25px', color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '0.9rem' }}>ITEM</th>
              <th style={{ padding: '15px 25px', color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '0.9rem' }}>DATES</th>
              <th style={{ padding: '15px 25px', color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '0.9rem' }}>STATUS</th>
              <th style={{ padding: '15px 25px', color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '0.9rem', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(borrowings) && borrowings.length > 0 ? borrowings.map((b) => {
              
              // 🐛 THE OVERDUE LOGIC: Check if it's currently borrowed AND past today's date
              const isOverdue = b.status === 'Borrowed' && new Date(b.returnDate) < new Date();

              return (
              <tr key={b._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '15px 25px' }}>
                  <div style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{b.studentName}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '3px' }}>ID: {b.studentId}</div>
                  <div style={{ color: 'var(--accent-primary)', fontSize: '0.85rem', marginTop: '3px' }}>{b.email}</div>
                </td>
                <td style={{ padding: '15px 25px', color: 'var(--text-main)', fontWeight: '500' }}>{b.equipmentName}</td>
                <td style={{ padding: '15px 25px' }}>
                  <div style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}><strong>Out:</strong> {b.borrowDate ? new Date(b.borrowDate).toLocaleDateString() : 'N/A'}</div>
                  <div style={{ color: '#ef4444', fontSize: '0.9rem', marginTop: '3px' }}><strong>Due:</strong> {b.returnDate ? new Date(b.returnDate).toLocaleDateString() : 'N/A'}</div>
                </td>
                <td style={{ padding: '15px 25px' }}>
                  <span style={{ 
                    padding: '6px 12px', borderRadius: '50px', fontSize: '0.85rem', fontWeight: 'bold',
                    // Dynamic background and text color based on status!
                    backgroundColor: b.status === 'Returned' ? 'rgba(16, 185, 129, 0.2)' : isOverdue ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)', 
                    color: b.status === 'Returned' ? '#10b981' : isOverdue ? '#ef4444' : '#f59e0b' 
                  }}>
                    {/* Display 'Overdue!' if late, otherwise show the normal status */}
                    {isOverdue ? 'Overdue' : b.status}
                  </span>
                </td>
                <td style={{ padding: '15px 25px' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'nowrap' }}>
                    {b.status === 'Borrowed' ? (
                      <button onClick={() => handleReturn(b._id)} style={{ whiteSpace: 'nowrap', padding: '8px 15px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>✓ Return</button>
                    ) : (
                      <button onClick={() => handleUndoReturn(b._id)} style={{ whiteSpace: 'nowrap', padding: '8px 15px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>↩ Undo</button>
                    )}
                    <button onClick={() => handleDelete(b._id)} style={{ whiteSpace: 'nowrap', padding: '8px 15px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>🗑 Delete</button>
                  </div>
                </td>
              </tr>
            )}) : <tr><td colSpan="5" style={{textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '1.1rem'}}>No borrowing records found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}