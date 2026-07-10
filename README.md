# ConnectSphere

A production-ready real-time communication platform built for the CodeAlpha Full Stack Development Internship. ConnectSphere combines video conferencing, team chat, collaborative whiteboarding, file sharing, and admin analytics in one premium unified experience.

![Tech Stack](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)
![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-010101?style=flat-square&logo=socket.io)
![WebRTC](https://img.shields.io/badge/WebRTC-Video-FF6600?style=flat-square)

## Features

- **Landing Page** — Premium marketing site with hero, features, pricing, testimonials, FAQ
- **Authentication** — Register, login, forgot/reset password, JWT, role-based access
- **Dashboard** — Instant meetings, join by code, schedule meetings, meeting history
- **Video Calling** — WebRTC mesh, camera/mic, screen share, participant list, meeting chat
- **Whiteboard** — Pen, brush, shapes, arrows, text, undo/redo, color picker, PNG export, real-time sync
- **Realtime Chat** — Socket.io messaging, typing indicators, emoji picker, read status, file attachments
- **File Sharing** — Upload/download images, PDFs, ZIPs, videos, documents with preview
- **Notifications** — Real-time notification panel with read/unread tracking
- **Calendar** — Visual meeting scheduler with monthly calendar view
- **Admin Panel** — User management, meeting oversight, file management, analytics charts
- **Settings** — Profile editing, avatar upload, password change, dark/light theme

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, Vite, Tailwind CSS, Framer Motion, React Router, Axios, Socket.io Client |
| Backend | Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, Multer, Socket.io |
| Real-time | WebRTC (peer-to-peer video), Socket.io (signaling, chat, whiteboard) |
| Storage | Local file storage (default) or Cloudinary (optional) |

## Project Structure

```
ConnectSphere/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handlers
│   ├── middlewares/     # Auth, upload, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── services/        # Socket.io, Cloudinary
│   └── utils/           # Token generation, seeder
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── contexts/    # Auth, Socket, Call, Theme providers
│   │   ├── layouts/     # Dashboard layout
│   │   ├── pages/       # All application pages
│   │   └── services/    # Axios API client
│   └── public/
└── package.json         # Root scripts
```

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Install Dependencies

```bash
npm run install-all
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/connectsphere
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
NODE_ENV=development
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Seed Database (Optional)

```bash
npm run seed
```

This creates demo accounts:
| Email | Password | Role |
|-------|----------|------|
| admin@connectsphere.com | password123 | Admin |
| jane@connectsphere.com | password123 | User |
| john@connectsphere.com | password123 | User |
| sarah@connectsphere.com | password123 | User |

### 4. Run Development Servers

```bash
# Run both frontend and backend
npm run dev

# Or separately:
npm run dev:backend   # http://localhost:5000
npm run dev:frontend  # http://localhost:5173
```

### 5. Build for Production

```bash
cd frontend && npm run build
cd ../backend && npm start
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/meetings` | Create meeting |
| POST | `/api/meetings/join` | Join meeting by ID |
| GET | `/api/chats` | Get user chats |
| POST | `/api/messages` | Send message |
| GET | `/api/files` | List user files |
| POST | `/api/files/upload` | Upload file |
| GET | `/api/notifications` | Get notifications |
| GET | `/api/admin/analytics` | Admin analytics |

## Design System

- **Theme**: Dark/Light mode with glassmorphism
- **Colors**: Purple + Blue gradient palette
- **Typography**: Inter + Outfit fonts
- **Components**: Rounded cards, premium shadows, Framer Motion animations
- **Inspiration**: Zoom, Discord, Slack, Microsoft Teams, Linear, Apple

## License

Built for CodeAlpha Full Stack Development Internship.
