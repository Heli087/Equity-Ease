# Equity-Ease
<<<<<<< HEAD
# Stock Portfolio Management Platform

A full-stack application for managing stock portfolios, tracking real-time market data, and receiving intelligent recommendations.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Recharts, Axios
- **Backend**: Node.js, Express.js
- **Database**: Firebase Firestore
- **Caching**: Redis (optional, with in-memory fallback)
- **Authentication**: JWT

## Prerequisites

1.  **Node.js** (v14+)
2.  **Redis** (Optional, for caching efficiency)
3.  **Firebase Project**: You need a `serviceAccountKey.json` file.

## Setup Instructions

### 1. Backend Setup

1.  Navigate to the server directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  **Configure Firebase**:
    -   Place your Firebase Admin SDK private key file in `server/config/serviceAccountKey.json`.
4.  **Environment Variables**:
    -   Check `server/.env`.
    -   Set `REDIS_URL` if you have Redis running (default: `redis://localhost:6379`).
    -   Set `ALPHA_VANTAGE_KEY` if you have one (optional).
5.  Start the server:
    ```bash
    npm run dev
    ```
    Server runs on `http://localhost:5000`.

### 2. Frontend Setup

1.  Navigate to the client directory:
    ```bash
    cd ../client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    Client runs on `http://localhost:5173`.

### 3. Usage

1.  Open `http://localhost:5173`.
2.  Register a new account.
3.  Go to **Portfolios** -> Create a Portfolio (e.g., "Tech Stocks").
4.  Opening the portfolio -> Click **Add Stock**.
    -   Try symbols like `AAPL`, `TSLA`, `GOOGL`.
5.  Go to **Watchlist** -> Search and add stocks.
6.  Go to **Dashboard** to see your summary.
=======
# Equity-Ease
>>>>>>> 7c78c92031af20e7eb262c5b4a2bd051d2e00863
