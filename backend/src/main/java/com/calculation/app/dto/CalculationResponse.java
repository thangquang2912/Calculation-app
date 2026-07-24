package com.calculation.app.dto;

public class CalculationResponse {
    private Double result;
    private String status;
    private String message;

    public CalculationResponse() {}

    public CalculationResponse(Double result, String status, String message) {
        this.result = result;
        this.status = status;
        this.message = message;
    }

    public static CalculationResponse success(Double result) {
        return new CalculationResponse(result, "SUCCESS", null);
    }

    public static CalculationResponse error(String message) {
        return new CalculationResponse(null, "ERROR", message);
    }

    public Double getResult() {
        return result;
    }

    public void setResult(Double result) {
        this.result = result;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
