import React from 'react';
import Keypad from './Keypad';

interface CalculatorProps {
  expression: string;
  result: string;
  isScientific: boolean;
  setIsScientific: (sci: boolean) => void;
  isRadians: boolean;
  setIsRadians: (rad: boolean) => void;
  onKeyPress: (value: string) => void;
  onClear: () => void;
  onDelete: () => void;
  onEvaluate: () => void;
  isOnline: boolean;
}

const Calculator: React.FC<CalculatorProps> = ({
  expression,
  result,
  isScientific,
  setIsScientific,
  isRadians,
  setIsRadians,
  onKeyPress,
  onClear,
  onDelete,
  onEvaluate,
  isOnline,
}) => {
  return (
    <div className="glass-panel calculator-body">
      {/* Top screen display */}
      <div className="display-screen">
        <div className="expression-row">
          {expression || <span className="placeholder-text">0</span>}
        </div>
        <div className="result-row">
          {result && <span className="equals-sign">=</span>}
          {result || '0'}
        </div>
      </div>

      {/* Mode selectors */}
      <div className="control-bar">
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`mode-toggle-btn ${isScientific ? 'active' : ''}`}
            onClick={() => setIsScientific(!isScientific)}
          >
            🧬 Scientific
          </button>
          {isScientific && (
            <button
              type="button"
              className="mode-toggle-btn active"
              onClick={() => setIsRadians(!isRadians)}
            >
              {isRadians ? '📐 Rad' : '📐 Deg'}
            </button>
          )}
        </div>
        <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
          {isOnline ? '● Online Mode' : '○ Local Offline'}
        </div>
      </div>

      {/* Numerical and operators keypad */}
      <Keypad
        onKeyPress={onKeyPress}
        onClear={onClear}
        onDelete={onDelete}
        onEvaluate={onEvaluate}
        isScientific={isScientific}
      />
    </div>
  );
};

export default Calculator;
