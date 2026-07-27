const API_BASE = 'http://localhost:8080/api';


export interface HistoryItem {
  expression: string;
  result: string;
}

export interface CalculationResponse {
  result: number | null;
  status: 'SUCCESS' | 'ERROR';
  message: string | null;
}

export const calculatorApi = {
  /**
   * Sends expression to Spring Boot server for execution.
   */
  calculate: async (expression: string, radians: boolean = false): Promise<CalculationResponse> => {
    const response = await fetch(`${API_BASE}/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expression, radians }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Fetches latest history log from the server.
   */
  getHistory: async (): Promise<HistoryItem[]> => {
    const response = await fetch(`${API_BASE}/history`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Requests server to clear the history log.
   */
  clearHistory: async (): Promise<void> => {
    const response = await fetch(`${API_BASE}/history/clear`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  },

  /**
   * Health check to check if Spring Boot backend is active.
   */
  checkHealth: async (): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 2000); // 2 seconds timeout

      const response = await fetch(`${API_BASE}/history`, {
        signal: controller.signal,
      });
      clearTimeout(id);
      
      return response.ok;
    } catch {
      return false;
    }
  },
};
