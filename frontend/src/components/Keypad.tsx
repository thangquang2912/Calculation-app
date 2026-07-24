import React from 'react';

interface KeypadProps {
  onKeyPress: (value: string) => void;
  onClear: () => void;
  onDelete: () => void;
  onEvaluate: () => void;
  isScientific: boolean;
}

const Keypad: React.FC<KeypadProps> = ({
  onKeyPress,
  onClear,
  onDelete,
  onEvaluate,
  isScientific,
}) => {
  // Scientific keys list
  const sciKeys = [
    { label: 'sin', value: 'sin(', type: 'fn' },
    { label: 'cos', value: 'cos(', type: 'fn' },
    { label: 'tan', value: 'tan(', type: 'fn' },
    { label: 'sqrt', value: 'sqrt(', type: 'fn' },
    { label: 'log', value: 'log(', type: 'fn' },
    { label: 'ln', value: 'ln(', type: 'fn' },
    { label: '(', value: '(', type: 'fn' },
    { label: ')', value: ')', type: 'fn' },
    { label: '^', value: '^', type: 'op' },
    { label: 'π', value: 'pi', type: 'num' },
    { label: 'e', value: 'e', type: 'num' },
  ];

  // Standard keys list
  const stdKeys = [
    { label: 'C', value: 'C', type: 'action' },
    { label: 'DEL', value: 'DEL', type: 'action' },
    { label: '%', value: '%', type: 'op' },
    { label: '÷', value: '/', type: 'op' },
    { label: '7', value: '7', type: 'num' },
    { label: '8', value: '8', type: 'num' },
    { label: '9', value: '9', type: 'num' },
    { label: '×', value: '*', type: 'op' },
    { label: '4', value: '4', type: 'num' },
    { label: '5', value: '5', type: 'num' },
    { label: '6', value: '6', type: 'num' },
    { label: '-', value: '-', type: 'op' },
    { label: '1', value: '1', type: 'num' },
    { label: '2', value: '2', type: 'num' },
    { label: '3', value: '3', type: 'num' },
    { label: '+', value: '+', type: 'op' },
    { label: '0', value: '0', type: 'num' },
    { label: '.', value: '.', type: 'num' },
    { label: '=', value: '=', type: 'equal' },
  ];

  const handleKeyClick = (key: { label: string; value: string; type: string }) => {
    if (key.value === 'C') {
      onClear();
    } else if (key.value === 'DEL') {
      onDelete();
    } else if (key.value === '=') {
      onEvaluate();
    } else {
      onKeyPress(key.value);
    }
  };

  return (
    <div className={`keypad-grid ${isScientific ? 'scientific' : 'standard'}`}>
      {isScientific &&
        sciKeys.map((key, index) => (
          <button
            key={`sci-${index}`}
            type="button"
            className={`btn btn-${key.type}`}
            onClick={() => handleKeyClick(key)}
          >
            {key.label}
          </button>
        ))}
      
      {stdKeys.map((key, index) => {
        // Equal key has a span across columns in grid
        const isZero = key.label === '0';
        const isEquals = key.label === '=';
        
        let gridClass = '';
        if (isZero && !isScientific) {
          // Zero spans 2 columns in standard layout
          gridClass = 'span-2';
        }
        
        return (
          <button
            key={`std-${index}`}
            type="button"
            className={`btn btn-${key.type} ${gridClass}`}
            onClick={() => handleKeyClick(key)}
          >
            {key.label}
          </button>
        );
      })}
    </div>
  );
};

export default Keypad;
