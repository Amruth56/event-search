# Event Search System

A full-stack web application for searching through event log data efficiently using Django REST API and React.js frontend.

## Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

## Backend Setup

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Initialize Database

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Run Development Server

```bash
python manage.py runserver
```

Backend will be available at: `http://localhost:8000`

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`
