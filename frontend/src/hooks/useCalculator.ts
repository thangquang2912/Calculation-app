import { useState } from 'react';

export const useCalculator = () => {
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const handleKeyPress = (value: string) => {
    // If there is an existing result, and the user presses a number, we reset the expression
    if (result && !isNaN(Number(value)) && result !== 'Error') {
      setExpression(value);
      setResult('');
      return;
    }
    
    // If there is an existing result, and the user presses an operator, we continue calculation from the result
    if (result && ['+', '-', '*', '/', '^', '%'].includes(value) && result !== 'Error') {
      setExpression(result + ' ' + value + ' ');
      setResult('');
      return;
    }

    // Standard behavior: append key press
    setExpression((prev) => {
      // Add spacing around operators for better readability
      if (['+', '-', '*', '/', '^', '%'].includes(value)) {
        return prev + ' ' + value + ' ';
      }
      return prev + value;
    });
  };

  const handleClear = () => {
    setExpression('');
    setResult('');
  };

  const handleDelete = () => {
    setExpression((prev) => {
      if (!prev) return '';
      
      const trimmed = prev.trim();
      // If expression ends with a space (due to operator padding), delete the operator and its spaces
      if (prev.endsWith(' ')) {
        // e.g. "12 + " -> split by spaces, remove last item
        const tokens = trimmed.split(' ');
        tokens.pop();
        if (tokens.length === 0) return '';
        return tokens.join(' ') + ' ';
      }
      
      // Check if it ends with a function call (e.g. "sin(", "cos(", "sqrt(")
      const functions = ['sin(', 'cos(', 'tan(', 'sqrt(', 'log(', 'ln('];
      for (const func of functions) {
        if (prev.endsWith(func)) {
          return prev.substring(0, prev.length - func.length);
        }
      }
      
      // Standard: remove last character
      return prev.substring(0, prev.length - 1);
    });
  };

  return {
    expression,
    setExpression,
    result,
    setResult,
    handleKeyPress,
    handleClear,
    handleDelete,
  };
};
