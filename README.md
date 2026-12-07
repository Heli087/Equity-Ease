# Equity Ease

## Stock Portfolio Management Platform

A full-stack application for managing stock portfolios, tracking market data, and receiving intelligent recommendations.

## Features

- Manage stock portfolios and holdings
- Track stock market data
- Receive intelligent stock recommendations
- Search and add stocks to a watchlist
- View portfolio summaries on the dashboard
- User authentication

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Recharts, Axios
- **Backend:** Node.js, Express.js
- **Database:** Firebase Firestore
- **Caching:** Redis (optional, with in-memory fallback)
- **Authentication:** JWT

## Prerequisites

1. Node.js (v14 or later)
2. A Firebase project
3. Redis (optional, for caching)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Heli087/Equity-Ease.git
cd Equity-Ease
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
npm install
```

#### Configure Firebase

Configure your Firebase Admin SDK credentials locally.

Place your Firebase service account key at:

`server/config/serviceAccountKey.json`

**Important:** Never upload your Firebase service account key or other private credentials to GitHub.

#### Environment Variables

Configure your server environment variables in your local `.env` file.

- Set `REDIS_URL` if Redis is running. Default: `redis://localhost:6379`
- Set `ALPHA_VANTAGE_KEY` if you have an API key. This is optional.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open a new terminal and navigate to the client directory:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

### 4. Usage

1. Open `http://localhost:5173`.
2. Register a new account.
3. Go to **Portfolios** and create a portfolio, for example, "Tech Stocks".
4. Open the portfolio and click **Add Stock**.
5. Try stock symbols such as `AAPL`, `TSLA`, or `GOOGL`.
6. Go to **Watchlist** to search for and add stocks.
7. Visit the **Dashboard** to view your portfolio summary.

## Project Structure

```text
Equity-Ease/
├── client/
├── server/
├── package.json
└── README.md
```

## Security

- Keep Firebase service account keys private.
- Keep API keys and secrets in local environment files.
- Never commit `.env` files or private credentials.

## License

This project is developed for educational and portfolio purposes.
