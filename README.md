# AuraFit Tracker

A complete, production-ready MERN stack desktop-oriented fitness tracking application. Users can record, view, search, edit, delete, and analyze their workout logs with dynamic calorie calculation, data analytics, and CSV export functionality.

## Features

- **Authentication Module**: Secure sign up and login using JSON Web Tokens (JWT) and passwords hashed with bcrypt.
- **Dynamic Calorie Burn Calculator**: Real-time estimations based on workout types, intensities, and durations using typical MET values.
- **Analytics Dashboard**: Responsive cards with aggregated totals and interactive Recharts data charts (Area and Pie).
- **Fitness History Log**: Paginated search, sorting (by date, duration, or calories), and filters.
- **CSV Data Export**: Easily export workout histories to standard CSV spreadsheets.
- **Dark/Light Mode**: Toggleable styles for optimal viewing.

---

## Technology Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React.js, Vite
- **Database**: MongoDB with Mongoose
- **Styling**: Material UI (MUI) and Emotion
- **Charts**: Recharts
- **Forms & Dates**: React Hook Form, Day.js

---

## Directory Structure

```text
fitness-tracker/
├── backend/
│   ├── config/             # Database connection setup
│   ├── controllers/        # Express controllers (auth, activities)
│   ├── middleware/         # Route guarding (JWT validator)
│   ├── models/             # Mongoose Schemas (User, Activity)
│   ├── routes/             # API Router endpoints
│   ├── .env                # Server configuration variables
│   ├── server.js           # Server application bootstrap
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/     # Reusable UI elements (Navbar, Sidebar, forms, modals)
    │   ├── context/        # React global state (AuthContext, ActivityContext)
    │   ├── pages/          # Main page components (Dashboard, Login, History)
    │   ├── services/       # Axios API request clients
    │   ├── utils/          # Calorie equations and constants
    │   ├── App.jsx         # Layout wrappers, theme rules, router
    │   └── main.jsx
    ├── index.html
    └── package.json
```

---

## Prerequisites

Ensure you have the following installed on your system:
- **Node.js** (v18 or higher recommended)
- **MongoDB** (running locally on `mongodb://localhost:27017` or a remote Atlas connection URI)

---

## Setup and Installation

Follow these steps to run the application locally.

### 1. Database Connection

Make sure your local MongoDB service is running:
- **Windows**: Start the MongoDB Service (`net start MongoDB` or via Services app).

### 2. Configure Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install backend dependencies:
   ```bash
   npm install
   ```
3. Verify your configuration in the `.env` file (automatically created for you):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/fitness-tracker
   JWT_SECRET=supersecretjwtkeyforfitnesstracker123!
   NODE_ENV=development
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend should start on `http://localhost:5000` with the log:
   `MongoDB Connected: 127.0.0.1`

### 3. Configure Frontend

1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
4. Open your web browser and navigate to the URL provided in the console (typically `http://localhost:5173`).

---

## Production Build

If you want to package the frontend for production, run:
```bash
cd frontend
npm run build
```
This compiles assets into a `dist/` directory, optimized and ready to be hosted by any static provider or served by the Express server.
