# Online Course Sales System

## Overview
This is a full-stack web application for selling online courses. It features a React-based frontend and a Node.js/Express backend with SQLite database.

## Technology Stack
- **Frontend**: React (Vite), React Router, Custom CSS
- **Backend**: Node.js, Express, Better-SQLite3
- **Authentication**: JWT, MySQL/SQLite (via Better-SQLite3)

## Prerequisites
- Node.js (v18 or higher recommended)
- npm

## Project Structure
```
/
├── backend/    # Express API Server and Database
└── frontend/   # React Client Application
```

## Getting Started

### 1. Run with Docker (Recommended)
The easiest way to run the system is using Docker Compose.

```bash
docker-compose up --build
```
- **Frontend**: `http://localhost`
- **Backend**: `http://localhost:3000`

### 2. Manual Setup (Dev)

#### Setup Backend
The backend handles the API and database.

```bash
cd backend
npm install
node server.js
```
The server will start on `http://localhost:3000`.

#### Setup Frontend
The frontend is the user interface.

```bash
cd frontend
npm install
npm run dev
```
The application will be available at `http://localhost:5173`.

## Key Features
- **Browse Courses**: View available courses with details.
- **User Authentication**: Register and login to access premium features.
- **Purchase Flow**: Authenticated users can "enroll" in courses (mock purchase).

## Developer Notes
- **Database**: The SQLite database file is located at `backend/courses.db`.
- **Auth**: JWT tokens are stored in `localStorage`.
- **Configuration**: API URL is currently hardcoded to `http://localhost:3000` in frontend components.
