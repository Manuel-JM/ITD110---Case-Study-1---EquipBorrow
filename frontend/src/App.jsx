import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Catalog from './pages/Catalog';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      {/* Floating White Navigation Bar */}
      <nav style={{ backgroundColor: 'white', padding: '15px 40px', display: 'flex', alignItems: 'center', gap: '30px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 100 }}>
        <h2 style={{ margin: 0, marginRight: 'auto', color: '#111827', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🎒 <span style={{ fontWeight: '800', letterSpacing: '-0.5px' }}>EquipBorrow</span>
        </h2>
        <Link to="/" style={{ textDecoration: 'none', color: '#4b5563', fontWeight: '600', fontSize: '1.1rem', transition: 'color 0.2s' }}>📚 Catalog</Link>
        <Link to="/dashboard" style={{ textDecoration: 'none', color: '#4b5563', fontWeight: '600', fontSize: '1.1rem', transition: 'color 0.2s' }}>⚙️ Dashboard</Link>
      </nav>

      {/* Main Content Area */}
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