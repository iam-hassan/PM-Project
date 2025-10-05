# Project Management Standards Comparison Platform

A comprehensive web platform for comparing and analyzing project management standards including PMBOK, PRINCE2, ISO21500, and ISO21502.

## 🏗️ Project Structure

```
Project/
├── backend/           # Backend API server
│   ├── server/       # Express.js API
│   ├── books/        # PDF files of PM standards
│   └── output_json/  # Processed data chunks
├── frontend/         # React frontend application
│   └── src/          # Source code
└── README.md         # This file
```

## 🚀 Getting Started

This project is split into two separate services that run independently:

### Option 1: Run Both Services Separately (Recommended)

#### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

Backend will run on `http://localhost:5000`

#### 2. Start the Frontend (in a new terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173`

### Option 2: Run Both Services Together

From the root directory:

```bash
# Install all dependencies
npm run install-all

# Run both services concurrently
npm run dev
```

## 📋 Prerequisites

- **Node.js** v16 or higher
- **PostgreSQL** database or **Supabase** account
- **OpenAI API Key** (for AI-powered features)

## ⚙️ Environment Configuration

### Backend (.env in /backend)

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key

# OpenAI
OPENAI_API_KEY=your_openai_api_key
```

### Frontend (.env in /frontend) - Optional

```env
VITE_API_URL=http://localhost:5000/api
```

## 📖 Documentation

- [Backend Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/README.md)

## 🎯 Features

- **Standards Library**: Browse complete PM standards
- **Smart Search**: AI-powered semantic search
- **Comparison Tool**: Compare multiple standards side-by-side
- **Insights Dashboard**: Analytics and statistics
- **Process Generator**: Create custom PM processes

## 🛠️ Tech Stack

### Backend
- Node.js + Express.js
- PostgreSQL / Supabase
- OpenAI GPT-4
- RESTful API

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router
- Axios

## 📝 Available Scripts (Root Level)

- `npm run dev` - Run both backend and frontend concurrently
- `npm run install-all` - Install dependencies for both services
- `npm run server` - Run backend only
- `npm run client` - Run frontend only
- `npm run build` - Build frontend for production

## 🌐 Default URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Docs**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/health

## 📦 Standards Included

- PMBOK (Project Management Body of Knowledge)
- PRINCE2 (Projects IN Controlled Environments)
- ISO 21500 (Project Management Guidelines)
- ISO 21502 (Project Portfolio Management)

## 🤝 Contributing

See individual README files in `backend/` and `frontend/` folders for development guidelines.

## 📄 License

MIT
