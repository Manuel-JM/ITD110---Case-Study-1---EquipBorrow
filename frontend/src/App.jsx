import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Catalog from './pages/Catalog';
import Dashboard from './pages/Dashboard';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Apply the theme to the whole document
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [isDarkMode]);

  return (
    <Router>
      {/* Navigation Bar */}
      <nav style={{ backgroundColor: 'var(--nav-bg)', padding: '15px 40px', display: 'flex', alignItems: 'center', gap: '30px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 100, transition: 'background-color 0.3s ease' }}>
        <h2 style={{ margin: 0, marginRight: 'auto', color: 'var(--text-main)', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🎒 <span style={{ fontWeight: '800', letterSpacing: '-0.5px' }}>EquipBorrow</span>
        </h2>
        <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-muted)', fontWeight: '600', fontSize: '1.1rem' }}>📚 Catalog</Link>
        <Link to="/dashboard" style={{ textDecoration: 'none', color: 'var(--text-muted)', fontWeight: '600', fontSize: '1.1rem' }}>⚙️ Dashboard</Link>
        
        {/* DARK MODE TOGGLE BUTTON */}
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          style={{ background: 'var(--bg-main)', border: '1px solid var(--border-color)', padding: '8px 15px', borderRadius: '50px', cursor: 'pointer', color: 'var(--text-main)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          {isDarkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </nav>

      <div style={{ padding: '40px 20px', maxWidth: '1100px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;