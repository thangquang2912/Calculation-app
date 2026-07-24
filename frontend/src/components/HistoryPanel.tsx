import React from 'react';

interface HistoryItem {
  expression: string;
  result: string;
}

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (expression: string) => void;
  onClear: () => void;
  isOnline: boolean;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onSelect,
  onClear,
  isOnline,
}) => {
  return (
    <div className="glass-panel history-panel">
      <div className="history-header">
        <h2>History</h2>
        {history.length > 0 && (
          <button type="button" className="clear-history-btn" onClick={onClear}>
            Clear
          </button>
        )}
      </div>
      
      <div className="history-list-container">
        {history.length === 0 ? (
          <div className="empty-history">
            <span className="icon">⏳</span>
            <p>No history log yet</p>
            <small style={{ color: 'var(--text-muted)' }}>
              {isOnline ? 'Calculations are synced with server.' : 'Offline storage enabled.'}
            </small>
          </div>
        ) : (
          <div className="history-items-list">
            {history.map((item, index) => (
              <div
                key={`history-${index}`}
                className="history-item"
                onClick={() => onSelect(item.expression)}
                title="Click to reload expression"
              >
                <div className="history-expr">{item.expression}</div>
                <div className="history-res">
                  <span className="equals">=</span> {item.result}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
