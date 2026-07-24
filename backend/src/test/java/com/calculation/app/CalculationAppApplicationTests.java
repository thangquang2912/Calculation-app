package com.calculation.app;

import com.calculation.app.service.CalculatorService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class CalculationAppApplicationTests {

    @Autowired
    private CalculatorService calculatorService;

    @Test
    void contextLoads() {
        assertNotNull(calculatorService);
    }

    @Test
    void testBasicArithmetic() {
        assertEquals(5.0, calculatorService.evaluate("2 + 3"));
        assertEquals(6.0, calculatorService.evaluate("10 - 4"));
        assertEquals(24.0, calculatorService.evaluate("4 * 6"));
        assertEquals(2.5, calculatorService.evaluate("5 / 2"));
        assertEquals(1.0, calculatorService.evaluate("7 % 3"));
        assertEquals(8.0, calculatorService.evaluate("2 ^ 3"));
    }

    @Test
    void testOperatorPrecedence() {
        assertEquals(14.0, calculatorService.evaluate("2 + 3 * 4"));
        assertEquals(20.0, calculatorService.evaluate("(2 + 3) * 4"));
        assertEquals(14.0, calculatorService.evaluate("2 + 3 * 5 - 6 / 2"));
        assertEquals(18.0, calculatorService.evaluate("2 * (3 + 6)"));
        assertEquals(10.0, calculatorService.evaluate("2 + 2 ^ 3"));
    }

    @Test
    void testUnaryMinus() {
        assertEquals(-5.0, calculatorService.evaluate("-5"));
        assertEquals(-2.0, calculatorService.evaluate("3 + -5"));
        assertEquals(8.0, calculatorService.evaluate("3 - -5"));
        assertEquals(-15.0, calculatorService.evaluate("3 * -5"));
        assertEquals(10.0, calculatorService.evaluate("-2 * -5"));
        assertEquals(-8.0, calculatorService.evaluate("-(2 * 4)"));
    }

    @Test
    void testScientificFunctions() {
        // Trigonometry (input is in degrees)
        assertEquals(1.0, calculatorService.evaluate("sin(90)"), 0.001);
        assertEquals(1.0, calculatorService.evaluate("cos(0)"), 0.001);
        assertEquals(0.0, calculatorService.evaluate("tan(0)"), 0.001);

        // Square root and logarithms
        assertEquals(4.0, calculatorService.evaluate("sqrt(16)"));
        assertEquals(2.0, calculatorService.evaluate("log(100)"), 0.001);
        assertEquals(1.0, calculatorService.evaluate("ln(e)"), 0.001);

        // Constants
        assertEquals(Math.PI, calculatorService.evaluate("pi"), 0.001);
    }

    @Test
    void testArithmeticExceptions() {
        assertThrows(ArithmeticException.class, () -> calculatorService.evaluate("5 / 0"));
        assertThrows(ArithmeticException.class, () -> calculatorService.evaluate("5 % 0"));
    }

    @Test
    void testInvalidExpressions() {
        assertThrows(IllegalArgumentException.class, () -> calculatorService.evaluate("2 ++ 3"));
        assertThrows(IllegalArgumentException.class, () -> calculatorService.evaluate("2 + (3 * 4"));
        assertThrows(IllegalArgumentException.class, () -> calculatorService.evaluate("invalid(5)"));
        assertThrows(IllegalArgumentException.class, () -> calculatorService.evaluate("sqrt(-4)"));
        assertThrows(IllegalArgumentException.class, () -> calculatorService.evaluate("log(0)"));
    }
}
