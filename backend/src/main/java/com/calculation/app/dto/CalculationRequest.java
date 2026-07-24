package com.calculation.app.dto;

public class CalculationRequest {
    private String expression;
    private boolean radians;

    public CalculationRequest() {}

    public CalculationRequest(String expression) {
        this.expression = expression;
        this.radians = false;
    }

    public CalculationRequest(String expression, boolean radians) {
        this.expression = expression;
        this.radians = radians;
    }

    public String getExpression() {
        return expression;
    }

    public void setExpression(String expression) {
        this.expression = expression;
    }

    public boolean isRadians() {
        return radians;
    }

    public void setRadians(boolean radians) {
        this.radians = radians;
    }
}
