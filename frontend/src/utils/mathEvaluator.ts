export const evaluateLocal = (expression: string, radians: boolean = false): number => {
  if (!expression || !expression.trim()) {
    throw new Error('Expression cannot be empty');
  }

  const cleaned = expression
    .replace(/\s+/g, '')
    .replace(/pi/gi, String(Math.PI))
    .replace(/e/gi, String(Math.E));

  const tokens = tokenize(cleaned);
  const postfix = shuntingYard(tokens);
  return evaluatePostfix(postfix, radians);
};

const tokenize = (expr: string): string[] => {
  const tokens: string[] = [];
  let i = 0;
  const len = expr.length;

  const isOperatorChar = (c: string) => ['+', '-', '*', '/', '^', '%'].includes(c);

  while (i < len) {
    const c = expr[i];

    if (/\d/.test(c) || c === '.') {
      let numStr = '';
      while (i < len && (/\d/.test(expr[i]) || expr[i] === '.')) {
        numStr += expr[i];
        i++;
      }
      tokens.push(numStr);
    } else if (/[a-zA-Z]/.test(c)) {
      let funcStr = '';
      while (i < len && /[a-zA-Z]/.test(expr[i])) {
        funcStr += expr[i];
        i++;
      }
      const func = funcStr.toLowerCase();
      if (['sin', 'cos', 'tan', 'sqrt', 'log', 'ln'].includes(func)) {
        tokens.push(func);
      } else {
        throw new Error(`Unknown function: ${func}`);
      }
    } else if (c === '(' || c === ')') {
      tokens.push(c);
      i++;
    } else if (isOperatorChar(c)) {
      // Handle Unary Minus
      if (c === '-') {
        let isUnary = false;
        if (tokens.length === 0) {
          isUnary = true;
        } else {
          const prev = tokens[tokens.length - 1];
          if (prev === '(' || isOperatorChar(prev)) {
            isUnary = true;
          }
        }
        if (isUnary) {
          tokens.push('u-');
          i++;
          continue;
        }
      }
      tokens.push(c);
      i++;
    } else {
      throw new Error(`Invalid character: ${c}`);
    }
  }
  return tokens;
};

const shuntingYard = (tokens: string[]): string[] => {
  const output: string[] = [];
  const stack: string[] = [];

  const precedence = (op: string): number => {
    if (op === '+' || op === '-') return 1;
    if (op === '*' || op === '/' || op === '%') return 2;
    if (op === '^') return 3;
    if (op === 'u-') return 4;
    return 0;
  };

  const isLeftAssociative = (op: string): boolean => {
    return op !== '^' && op !== 'u-';
  };

  const isFunction = (t: string) => ['sin', 'cos', 'tan', 'sqrt', 'log', 'ln'].includes(t);
  const isOperator = (t: string) => ['+', '-', '*', '/', '^', '%'].includes(t);

  for (const token of tokens) {
    if (!isNaN(Number(token))) {
      output.push(token);
    } else if (isFunction(token) || token === 'u-' || token === '(') {
      stack.push(token);
    } else if (token === ')') {
      while (stack.length > 0 && stack[stack.length - 1] !== '(') {
        output.push(stack.pop()!);
      }
      if (stack.length === 0) {
        throw new Error('Mismatched parentheses');
      }
      stack.pop(); // pop '('
      if (stack.length > 0 && isFunction(stack[stack.length - 1])) {
        output.push(stack.pop()!);
      }
    } else if (isOperator(token)) {
      while (
        stack.length > 0 &&
        stack[stack.length - 1] !== '(' &&
        (isFunction(stack[stack.length - 1]) ||
          stack[stack.length - 1] === 'u-' ||
          precedence(stack[stack.length - 1]) > precedence(token) ||
          (precedence(stack[stack.length - 1]) === precedence(token) && isLeftAssociative(token)))
      ) {
        output.push(stack.pop()!);
      }
      stack.push(token);
    }
  }

  while (stack.length > 0) {
    const op = stack.pop()!;
    if (op === '(' || op === ')') {
      throw new Error('Mismatched parentheses');
    }
    output.push(op);
  }

  return output;
};

const evaluatePostfix = (postfix: string[], radians: boolean): number => {
  const stack: number[] = [];

  const isFunction = (t: string) => ['sin', 'cos', 'tan', 'sqrt', 'log', 'ln'].includes(t);

  for (const token of postfix) {
    if (!isNaN(Number(token))) {
      stack.push(Number(token));
    } else if (token === 'u-') {
      if (stack.length === 0) throw new Error('Invalid expression');
      stack.push(-stack.pop()!);
    } else if (isFunction(token)) {
      if (stack.length === 0) throw new Error('Invalid expression');
      const arg = stack.pop()!;
      let res = 0;
      switch (token) {
        case 'sin':
          res = Math.sin(radians ? arg : (arg * Math.PI) / 180);
          break;
        case 'cos':
          res = Math.cos(radians ? arg : (arg * Math.PI) / 180);
          break;
        case 'tan':
          res = Math.tan(radians ? arg : (arg * Math.PI) / 180);
          break;
        case 'sqrt':
          if (arg < 0) throw new Error('Square root of negative number');
          res = Math.sqrt(arg);
          break;
        case 'log':
          if (arg <= 0) throw new Error('Logarithm of non-positive number');
          res = Math.log10(arg);
          break;
        case 'ln':
          if (arg <= 0) throw new Error('Natural logarithm of non-positive number');
          res = Math.log(arg);
          break;
      }
      stack.push(res);
    } else {
      if (stack.length < 2) throw new Error('Invalid expression');
      const right = stack.pop()!;
      const left = stack.pop()!;
      let res = 0;
      switch (token) {
        case '+':
          res = left + right;
          break;
        case '-':
          res = left - right;
          break;
        case '*':
          res = left * right;
          break;
        case '/':
          if (right === 0) throw new Error('Division by zero');
          res = left / right;
          break;
        case '%':
          if (right === 0) throw new Error('Modulo by zero');
          res = left % right;
          break;
        case '^':
          res = Math.pow(left, right);
          break;
      }
      stack.push(res);
    }
  }

  if (stack.length !== 1) {
    throw new Error('Invalid expression structure');
  }

  return stack[0];
};
