# FitPlanHub - Fitness Plans Platform

A full-stack web application where certified trainers can create and sell fitness plans, and users can subscribe to these plans and follow their favorite trainers.

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 14+
- Virtual environment activated

### Backend Setup

1. **Activate virtual environment:**
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

2. **Install dependencies (if not already installed):**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Start the backend server:**
   ```powershell
   python run.py
   ```
   Server will run on http://localhost:5000

### Frontend Setup

1. **Navigate to client folder:**
   ```powershell
   cd client
   ```

2. **Install dependencies (if not already installed):**
   ```powershell
   npm install
   ```

3. **Start the frontend:**
   ```powershell
   npm start
   ```
   App will open at http://localhost:3000

## Features

- User authentication (signup/login)
- Trainers can create, edit, and delete fitness plans
- Users can subscribe to plans and follow trainers
- Personalized feed showing subscribed plans
- User profiles with fitness metrics (age, weight, height, etc.)

## Tech Stack

- **Backend**: FastAPI, SQLAlchemy, SQLite
- **Frontend**: React, React Router, Axios

## Database

The database is SQLite (`fitplanhub.db`) and is automatically created on first run.
