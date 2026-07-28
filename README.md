# Calculation App (NeoCalc)

A premium, full-stack calculator application featuring a Java Spring Boot backend and a React + TypeScript frontend. It is styled with a modern, dark glassmorphism theme and features automatic offline failover capabilities.

## Architecture & Tech Stack

- **Backend**: Java 21, Spring Boot 3.3.0, Maven. Uses Dijkstra's Shunting-yard algorithm to evaluate parenthesized standard and scientific mathematical expressions.
- **Frontend**: React (v18), TypeScript, Vite. Utilizes CSS variables for system-aligned Dark and Light theme states.
- **Offline Reliability**: Features a client-side JavaScript replica of the math evaluation engine. It polls the server's health status and automatically transitions to local evaluations if the Spring Boot server is unreachable, persisting calculation logs to `localStorage`.
- **Infrastructure**: Containerized with Docker and Docker Compose.
- **Continuous Integration**: GitHub Actions CI workflow verifying both Maven tests and Vite production builds.

---

## Directory Structure

```
├── backend/                  # Spring Boot REST API
│   ├── src/                  # Java Sources & Unit/Integration Tests
│   ├── pom.xml               # Maven Dependencies
│   └── Dockerfile            # Multi-stage JDK 21 packaging config
├── frontend/                 # React + TypeScript SPA UI
│   ├── src/                  # React Components & Hooks
│   ├── package.json          # Node Dependencies
│   └── Dockerfile            # Multi-stage Nginx web server config
├── docker-compose.yml        # Orchestration script for local deployment
└── README.md                 # Project user manual
```

---

## API Documentation

The Spring Boot backend exposes the following endpoints (default base URL: `http://localhost:8080`):

### 1. Evaluate Calculation
- **Endpoint**: `POST /api/calculate`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "expression": "sin(90) + sqrt(16) * 2 ^ 3",
    "radians": false
  }
  ```
- **Response Body (Success)**:
  ```json
  {
    "result": 35.0,
    "status": "SUCCESS",
    "message": null
  }
  ```
- **Response Body (Error)**:
  ```json
  {
    "result": null,
    "status": "ERROR",
    "message": "Division by zero"
  }
  ```

### 2. Fetch Calculation History
- **Endpoint**: `GET /api/history`
- **Response Body**:
  ```json
  [
    {
      "expression": "sin(90) + sqrt(16) * 2 ^ 3",
      "result": "33"
    }
  ]
  ```

### 3. Clear History Log
- **Endpoint**: `POST /api/history/clear`
- **Response Body**:
  ```text
  History cleared successfully
  ```

---

## Getting Started

You can run the application locally either natively or via Docker Compose.

### Option A: Running with Docker Compose (Recommended)
This runs the backend on port `8080` and the frontend on port `80` automatically.
1. Make sure you have Docker installed on your system.
2. At the project root, run:
   ```bash
   docker compose up --build
   ```
3. Open your browser and navigate to `http://localhost`.

### Option B: Running Natively
#### 1. Start the Java Backend:
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Build and run the Spring Boot application:
   ```bash
   ./mvnw spring-boot:run
   ```
3. The server will run on `http://localhost:8080`.

#### 2. Start the React Frontend:
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL (usually `http://localhost:5173`) in your browser.
