import { useState, useEffect, useCallback } from 'react';
import Calculator from './components/Calculator';
import HistoryPanel from './components/HistoryPanel';
import { useCalculator } from './hooks/useCalculator';
import { calculatorApi } from './services/calculatorApi';
import type { HistoryItem } from './services/calculatorApi';
import { evaluateLocal } from './utils/mathEvaluator';
import './App.css';

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('calc-theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  const [isScientific, setIsScientific] = useState<boolean>(() => {
    return localStorage.getItem('calc-scientific') === 'true';
  });

  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isRadians, setIsRadians] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const {
    expression,
    setExpression,
    result,
    setResult,
    handleKeyPress,
    handleClear,
    handleDelete,
  } = useCalculator();

  // Load and apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('calc-theme', theme);
  }, [theme]);

  // Load scientific preference
  useEffect(() => {
    localStorage.setItem('calc-scientific', String(isScientific));
  }, [isScientific]);

  // Load persisted screen state on mount
  useEffect(() => {
    const savedExpr = localStorage.getItem('calc-expression');
    const savedRes = localStorage.getItem('calc-result');
    if (savedExpr) setExpression(savedExpr);
    if (savedRes) setResult(savedRes);
    // We only want this to run once on load, so we use empty dependencies
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save screen state on changes
  useEffect(() => {
    localStorage.setItem('calc-expression', expression);
    localStorage.setItem('calc-result', result);
  }, [expression, result]);

  // Synchronize history logs
  const syncHistory = useCallback(async (onlineStatus: boolean) => {
    if (onlineStatus) {
      try {
        const serverHistory = await calculatorApi.getHistory();
        setHistory(serverHistory);
      } catch (err) {
        console.error('Failed to sync history from server:', err);
      }
    } else {
      const localHist = localStorage.getItem('calc-local-history');
      if (localHist) {
        setHistory(JSON.parse(localHist));
      } else {
        setHistory([]);
      }
    }
  }, []);

  // Poll server health
  useEffect(() => {
    const checkServerHealth = async () => {
      const alive = await calculatorApi.checkHealth();
      setIsOnline(alive);
      syncHistory(alive);
    };

    // Check immediately and then poll every 6 seconds
    checkServerHealth();
    const interval = setInterval(checkServerHealth, 6000);
    return () => clearInterval(interval);
  }, [syncHistory]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleEvaluate = async () => {
    if (!expression || !expression.trim()) return;

    if (isOnline) {
      try {
        const response = await calculatorApi.calculate(expression, isRadians);
        if (response.status === 'SUCCESS' && response.result !== null) {
          // Format output to remove trailing decimals if it is an integer
          const resVal = response.result;
          const formatted = resVal === Math.floor(resVal) ? String(resVal) : String(resVal);
          setResult(formatted);
          // Refresh history from server
          const serverHistory = await calculatorApi.getHistory();
          setHistory(serverHistory);
        } else {
          setResult('Error');
        }
      } catch (err) {
        console.error('Online evaluation failed. Falling back to local.', err);
        setIsOnline(false);
        performLocalEvaluation();
      }
    } else {
      performLocalEvaluation();
    }
  };

  const performLocalEvaluation = () => {
    try {
      const resVal = evaluateLocal(expression, isRadians);
      const formatted = resVal === Math.floor(resVal) ? String(resVal) : String(resVal);
      setResult(formatted);

      // Save locally to history
      const newItem: HistoryItem = { expression, result: formatted };
      const updatedHistory = [newItem, ...history].slice(0, 50);
      setHistory(updatedHistory);
      localStorage.setItem('calc-local-history', JSON.stringify(updatedHistory));
    } catch (err: any) {
      setResult('Error');
      console.error(err);
    }
  };

  const handleClearHistory = async () => {
    if (isOnline) {
      try {
        await calculatorApi.clearHistory();
        setHistory([]);
      } catch (err) {
        console.error('Failed to clear server history:', err);
      }
    } else {
      setHistory([]);
      localStorage.removeItem('calc-local-history');
    }
  };

  // Keyboard navigation binding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      if (activeElement && activeElement.tagName === 'INPUT') return;

      const key = e.key;

      if (key >= '0' && key <= '9') {
        handleKeyPress(key);
      } else if (key === '.') {
        handleKeyPress('.');
      } else if (key === '+' || key === '-' || key === '*' || key === '/' || key === '%' || key === '^') {
        handleKeyPress(key);
      } else if (key === '(' || key === ')') {
        handleKeyPress(key);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'Backspace') {
        handleDelete();
      } else if (key === 'Escape') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expression, isOnline, history, handleKeyPress, handleDelete, handleClear]);

  return (
    <div className="app-container">
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '900px' }}>
        <div className="header-bar">
          <div className="title-section">
            <h1>NeoCalc</h1>
            <div className={`connection-indicator ${isOnline ? 'online' : 'offline'}`}>
              <span className="dot"></span>
              <span>{isOnline ? 'Server Engine' : 'Offline Fallback'}</span>
            </div>
          </div>
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>

        <div className="calculator-layout-row" style={{ display: 'flex', gap: '24px', width: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div style={{ flex: '1 1 420px', maxWidth: '480px' }}>
            <Calculator
              expression={expression}
              result={result}
              isScientific={isScientific}
              setIsScientific={setIsScientific}
              isRadians={isRadians}
              setIsRadians={setIsRadians}
              onKeyPress={handleKeyPress}
              onClear={handleClear}
              onDelete={handleDelete}
              onEvaluate={handleEvaluate}
              isOnline={isOnline}
            />
          </div>

          <div style={{ flex: '1 1 280px', maxWidth: '320px' }}>
            <HistoryPanel
              history={history}
              onSelect={(expr) => {
                setExpression(expr);
                setResult('');
              }}
              onClear={handleClearHistory}
              isOnline={isOnline}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
