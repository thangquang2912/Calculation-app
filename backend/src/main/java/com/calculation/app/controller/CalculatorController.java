package com.calculation.app.controller;

import com.calculation.app.dto.CalculationRequest;
import com.calculation.app.dto.CalculationResponse;
import com.calculation.app.service.CalculatorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allows connections from any origin (e.g. React local client)
public class CalculatorController {

    private final CalculatorService calculatorService;
    private final List<HistoryItem> history = Collections.synchronizedList(new ArrayList<>());

    @Autowired
    public CalculatorController(CalculatorService calculatorService) {
        this.calculatorService = calculatorService;
    }

    @PostMapping("/calculate")
    public CalculationResponse calculate(@RequestBody CalculationRequest request) {
        if (request == null || request.getExpression() == null) {
            return CalculationResponse.error("Expression is missing");
        }
        
        try {
            double result = calculatorService.evaluate(request.getExpression(), request.isRadians());
            
            // Format result to remove trailing decimals if it's an integer
            String formattedResult;
            if (result == (long) result) {
                formattedResult = String.format("%d", (long) result);
            } else {
                formattedResult = String.format("%s", result);
            }
            
            // Save to history
            history.add(0, new HistoryItem(request.getExpression(), formattedResult));
            
            // Limit history size to 50 items
            if (history.size() > 50) {
                history.remove(history.size() - 1);
            }
            
            return CalculationResponse.success(result);
        } catch (ArithmeticException | IllegalArgumentException e) {
            return CalculationResponse.error(e.getMessage());
        } catch (Exception e) {
            return CalculationResponse.error("An unexpected error occurred: " + e.getMessage());
        }
    }

    @GetMapping("/history")
    public List<HistoryItem> getHistory() {
        return new ArrayList<>(history);
    }

    @PostMapping("/history/clear")
    public String clearHistory() {
        history.clear();
        return "History cleared successfully";
    }

    // Inner static class to represent history items
    public static class HistoryItem {
        private String expression;
        private String result;

        public HistoryItem() {}

        public HistoryItem(String expression, String result) {
            this.expression = expression;
            this.result = result;
        }

        public String getExpression() {
            return expression;
        }

        public void setExpression(String expression) {
            this.expression = expression;
        }

        public String getResult() {
            return result;
        }

        public void setResult(String result) {
            this.result = result;
        }
    }
}
