# PulseChat — Real-Time MERN Chat Application

A real-time chat application built with **MongoDB, Express, React, Node.js, and Socket.IO**.

## Features

- JWT authentication (register, login, persistent session)
- Real-time 1-on-1 direct messaging and group chats via Socket.IO
- Live online/offline presence indicators and typing indicators
- Read receipts (`readBy`) and unread message counters
- File and image attachments (`multer` upload + static `/uploads`)
- Responsive desktop & mobile layout

## Getting Started

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/mern-chat-app` (or update `server/.env`).

### 2. Run the Backend (`server/`)
```bash
cd server
npm install
npm run dev
```

### 3. Run the Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in two browser windows/profiles, register two users, and start chatting in real time!
