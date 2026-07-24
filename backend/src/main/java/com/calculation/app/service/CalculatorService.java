package com.calculation.app.service;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class CalculatorService {

    public double evaluate(String expression) {
        return evaluate(expression, false);
    }

    public double evaluate(String expression, boolean radians) {
        if (expression == null || expression.trim().isEmpty()) {
            throw new IllegalArgumentException("Expression cannot be empty");
        }
        
        // Clean expression and replace constants
        String cleaned = expression.replaceAll("\\s+", "")
                                   .replaceAll("(?i)pi", String.valueOf(Math.PI))
                                   .replaceAll("(?i)e", String.valueOf(Math.E));
        
        List<String> tokens = tokenize(cleaned);
        List<String> postfix = shuntingYard(tokens);
        return evaluatePostfix(postfix, radians);
    }

    private List<String> tokenize(String expr) {
        List<String> tokens = new ArrayList<>();
        int i = 0;
        int len = expr.length();
        
        while (i < len) {
            char c = expr.charAt(i);
            
            if (Character.isDigit(c) || c == '.') {
                StringBuilder sb = new StringBuilder();
                while (i < len && (Character.isDigit(expr.charAt(i)) || expr.charAt(i) == '.')) {
                    sb.append(expr.charAt(i));
                    i++;
                }
                tokens.add(sb.toString());
            } else if (Character.isLetter(c)) {
                StringBuilder sb = new StringBuilder();
                while (i < len && Character.isLetter(expr.charAt(i))) {
                    sb.append(expr.charAt(i));
                    i++;
                }
                String func = sb.toString().toLowerCase();
                if (func.equals("sin") || func.equals("cos") || func.equals("tan") || 
                    func.equals("sqrt") || func.equals("log") || func.equals("ln")) {
                    tokens.add(func);
                } else {
                    throw new IllegalArgumentException("Unknown function or variable: " + func);
                }
            } else if (c == '(' || c == ')') {
                tokens.add(String.valueOf(c));
                i++;
            } else if (isOperator(c)) {
                // Handle unary minus: if '-' is preceded by an operator, '(' or is at the start of expression
                if (c == '-') {
                    boolean isUnary = false;
                    if (tokens.isEmpty()) {
                        isUnary = true;
                    } else {
                        String prev = tokens.get(tokens.size() - 1);
                        if (prev.equals("(") || isOperator(prev.charAt(0))) {
                            isUnary = true;
                        }
                    }
                    if (isUnary) {
                        tokens.add("u-");
                        i++;
                        continue;
                    }
                }
                tokens.add(String.valueOf(c));
                i++;
            } else {
                throw new IllegalArgumentException("Invalid character in expression: " + c);
            }
        }
        return tokens;
    }

    private boolean isOperator(char c) {
        return c == '+' || c == '-' || c == '*' || c == '/' || c == '^' || c == '%';
    }

    private List<String> shuntingYard(List<String> tokens) {
        List<String> output = new ArrayList<>();
        Stack<String> stack = new Stack<>();
        
        for (String token : tokens) {
            if (isNumber(token)) {
                output.add(token);
            } else if (isFunction(token)) {
                stack.push(token);
            } else if (token.equals("u-")) {
                stack.push(token);
            } else if (token.equals("(")) {
                stack.push(token);
            } else if (token.equals(")")) {
                while (!stack.isEmpty() && !stack.peek().equals("(")) {
                    output.add(stack.pop());
                }
                if (stack.isEmpty()) {
                    throw new IllegalArgumentException("Mismatched parentheses");
                }
                stack.pop(); // Remove '('
                
                if (!stack.isEmpty() && isFunction(stack.peek())) {
                    output.add(stack.pop());
                }
            } else if (isOperator(token.charAt(0))) {
                while (!stack.isEmpty() && !stack.peek().equals("(") && 
                       (isFunction(stack.peek()) || stack.peek().equals("u-") ||
                        precedence(stack.peek()) > precedence(token) ||
                        (precedence(stack.peek()) == precedence(token) && isLeftAssociative(token)))) {
                    output.add(stack.pop());
                }
                stack.push(token);
            }
        }
        
        while (!stack.isEmpty()) {
            String op = stack.pop();
            if (op.equals("(") || op.equals(")")) {
                throw new IllegalArgumentException("Mismatched parentheses");
            }
            output.add(op);
        }
        
        return output;
    }

    private boolean isNumber(String token) {
        try {
            Double.parseDouble(token);
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    private boolean isFunction(String token) {
        return token.equals("sin") || token.equals("cos") || token.equals("tan") || 
               token.equals("sqrt") || token.equals("log") || token.equals("ln");
    }

    private int precedence(String op) {
        switch (op) {
            case "+":
            case "-":
                return 1;
            case "*":
            case "/":
            case "%":
                return 2;
            case "^":
                return 3;
            case "u-":
                return 4;
            default:
                return 0;
        }
    }

    private boolean isLeftAssociative(String op) {
        return !op.equals("^") && !op.equals("u-");
    }

    private double evaluatePostfix(List<String> postfix, boolean radians) {
        Stack<Double> stack = new Stack<>();
        
        for (String token : postfix) {
            if (isNumber(token)) {
                stack.push(Double.parseDouble(token));
            } else if (token.equals("u-")) {
                if (stack.isEmpty()) {
                    throw new IllegalArgumentException("Invalid expression");
                }
                stack.push(-stack.pop());
            } else if (isFunction(token)) {
                if (stack.isEmpty()) {
                    throw new IllegalArgumentException("Invalid expression");
                }
                double arg = stack.pop();
                double result;
                switch (token) {
                    case "sin":
                        result = Math.sin(radians ? arg : Math.toRadians(arg));
                        break;
                    case "cos":
                        result = Math.cos(radians ? arg : Math.toRadians(arg));
                        break;
                    case "tan":
                        result = Math.tan(radians ? arg : Math.toRadians(arg));
                        break;
                    case "sqrt":
                        if (arg < 0) throw new IllegalArgumentException("Square root of negative number");
                        result = Math.sqrt(arg);
                        break;
                    case "log":
                        if (arg <= 0) throw new IllegalArgumentException("Logarithm of non-positive number");
                        result = Math.log10(arg);
                        break;
                    case "ln":
                        if (arg <= 0) throw new IllegalArgumentException("Natural logarithm of non-positive number");
                        result = Math.log(arg);
                        break;
                    default:
                        throw new IllegalArgumentException("Unknown function: " + token);
                }
                stack.push(result);
            } else {
                if (stack.size() < 2) {
                    throw new IllegalArgumentException("Invalid expression");
                }
                double right = stack.pop();
                double left = stack.pop();
                double result;
                switch (token) {
                    case "+":
                        result = left + right;
                        break;
                    case "-":
                        result = left - right;
                        break;
                    case "*":
                        result = left * right;
                        break;
                    case "/":
                        if (right == 0) {
                            throw new ArithmeticException("Division by zero");
                        }
                        result = left / right;
                        break;
                    case "%":
                        if (right == 0) {
                            throw new ArithmeticException("Modulo by zero");
                        }
                        result = left % right;
                        break;
                    case "^":
                        result = Math.pow(left, right);
                        break;
                    default:
                        throw new IllegalArgumentException("Unknown operator: " + token);
                }
                stack.push(result);
            }
        }
        
        if (stack.size() != 1) {
            throw new IllegalArgumentException("Invalid expression structure");
        }
        
        return stack.pop();
    }
}
