# SigmaGPT

A full-stack AI chat web application built with React, Vite, Node.js, Express, MongoDB, and the NVIDIA NIM Chat Completions API.

## Features

- User authentication (Register / Login / JWT-protected routes)
- Multi-thread chat history stored per user in MongoDB
- Multiple assistant modes (`SigmaGPT`, `SigmaGPT Code`, `SigmaGPT Tutor`, `SigmaGPT Creative`)
- Markdown and syntax-highlighted code rendering with dark/light theme support

## Project Structure

```text
SigmaGPT/
├── backend/        # Express API server, MongoDB models, auth & chat routes
├── fronted/        # React + Vite frontend
├── .env.example    # Backend environment variable template
└── .gitignore      # Git ignore rules (excludes node_modules, .env, dist)
```

## Local Setup

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in the project root (or inside `backend/`) and fill in your values:

```env
NVIDIA_API_KEY=your_nvidia_api_key_here
mongoDB_URL=your_mongodb_connection_string_here
JWT_SECRET=your_strong_random_jwt_secret_here
PORT=8080
```

Optionally copy `fronted/.env.example` to `fronted/.env` if your backend runs on a different URL:

```env
VITE_API_URL=http://localhost:8080/api
```

### 2. Run the Backend

```bash
cd backend
npm install
npm run dev
```

### 3. Run the Frontend

```bash
cd fronted
npm install
npm run dev
```

## Deployment Guide

GitHub hosts your source code, while full-stack apps with an Express backend and MongoDB database are deployed to cloud platforms connected to this repository:

- **Backend (Render / Railway):**
  - Root Directory: `backend`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Environment Variables: `NVIDIA_API_KEY`, `mongoDB_URL`, `JWT_SECRET`
- **Frontend (Vercel / Netlify / Render Static Site):**
  - Root Directory: `fronted`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_URL=https://your-backend-url.onrender.com/api`
