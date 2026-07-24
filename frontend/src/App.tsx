import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('calc-theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('calc-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="app-container">
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '900px' }}>
        <div className="header-bar">
          <div className="title-section">
            <h1>NeoCalc</h1>
            <div className="connection-indicator online">
              <span className="dot"></span>
              <span>Online</span>
            </div>
          </div>
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
        
        <div className="calculator-layout-row" style={{ display: 'flex', gap: '24px', width: '100%', flexWrap: 'wrap' }}>
          {/* Calculator Screen & Keypad container placeholder */}
          <div style={{ flex: '2 1 400px' }}>
            <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', minHeight: '300px' }}>
              <p style={{ color: 'var(--text-secondary)' }}>Calculator Component Loading...</p>
            </div>
          </div>
          
          {/* History log panel container placeholder */}
          <div style={{ flex: '1 1 280px' }}>
            <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', minHeight: '300px' }}>
              <p style={{ color: 'var(--text-secondary)' }}>History log Loading...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
