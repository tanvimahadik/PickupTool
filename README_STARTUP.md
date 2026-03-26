# Interview System - Startup Guide

## Quick Start (Windows)

### Option 1: Use the Startup Script
Double-click `start-dev.bat` in the root directory. This will automatically start both backend and frontend servers.

### Option 2: Manual Start

**Terminal 1 - Backend Server:**
```bash
cd backend
npm start
```
The backend will run on: http://localhost:5000

**Terminal 2 - Frontend React App:**
```bash
cd cipt-frontend
npm start
```
The frontend will run on: http://localhost:3000

## Project Structure

```
Website-react/
├── backend/              # Node.js + Express Backend
│   ├── server.js        # Main server file
│   ├── package.json
│   └── ...
├── cipt-frontend/       # React Frontend
│   ├── src/
│   ├── package.json
│   └── ...
├── interview_admin/     # Admin Portal
│   └── admin-portal/
└── start-dev.bat       # Quick startup script
```

## Important Notes

1. **Backend must start first** - The frontend depends on the backend API
2. **Default Ports:**
   - Backend: `http://localhost:5000`
   - Frontend: `http://localhost:3000`
3. **Database:** SQLite database is at `backend/users.db`
4. **Environment Variables:** Check `backend/.env` for configuration

## Common Issues

### "Cannot find module" Error
- Make sure you're in the correct directory
- Backend server is in `backend/` folder
- Frontend is in `cipt-frontend/` folder

### Port Already in Use
```bash
# Kill process on port 5000 (Backend)
npx kill-port 5000

# Kill process on port 3000 (Frontend)
npx kill-port 3000
```

### Dependencies Not Installed
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd cipt-frontend
npm install
```

## Features

- ✅ User Authentication (Login/Register)
- ✅ Video Interview Recording
- ✅ AI-Powered Analysis (Eye Contact, Emotion, Posture)
- ✅ PDF Report Generation
- ✅ User Profile with Analytics
- ✅ Interview History
- ✅ Performance Trends
- ✅ Downloadable Reports

## API Endpoints

- `POST /login` - User login
- `POST /register` - User registration
- `GET /check-session` - Check if user is logged in
- `GET /user-info` - Get user profile data
- `GET /api/user-interviews` - Get user's interview history
- `GET /api/user-reports` - Get user's PDF reports
- `POST /upload-answer` - Upload interview video
- `POST /generate-report` - Generate PDF report

## Tech Stack

**Backend:**
- Node.js + Express
- SQLite Database
- AWS S3 for video storage
- Python for AI analysis

**Frontend:**
- React.js
- React Router
- Axios for API calls
- CSS3 for styling

## Support

For issues or questions, check the documentation or contact support.
