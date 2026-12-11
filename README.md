# Talkspace
 
Private, real-time conversations between two people.
 
**Live demo:** https://talkspace-beta.vercel.app/
 
 
## Contents
[Overview](#overview) · [Features](#features) · [Tech stack](#tech-stack) · [Architecture](#architecture) · [Structure](#project-structure) · [API](#api) · [Setup](#getting-started) · [Deployment](#deployment) · [Security](#security) · [Roadmap](#roadmap)
 
## Overview
Talkspace is a one-to-one chat web app. People create an account, find each other, and exchange text and photos that arrive instantly. It works on phones, split screens and desktops.
 
## Features
- **Accounts:** sign up, log in, stay logged in for 7 days
- **Messaging:** one-to-one text and photos (up to 5 MB), emoji picker, multi-line messages
- **Live updates:** online status, typing indicator, sent and seen ticks
- **Inbox:** unread counts, last-message preview, recent chats first, people search
- **Details panel:** contact bio and shared photos
- **Profile:** edit name, bio and photo
- **Responsive:** one panel on phones, two on tablets, optional third on wide screens
 
## Tech stack
| Area | Tools |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS 4, React Router 7, Context API |
| Client libraries | Axios, Socket.io client, Lucide icons, Sonner |
| Backend | Node.js, Express 5, Socket.io 4 |
| Database | MongoDB Atlas with Mongoose 8 |
| Auth | JSON Web Tokens, bcryptjs |
| Images | Cloudinary |
| Hosting | Vercel (frontend), Render (backend) |
 
## Architecture
```
Browser (React)
  |-- HTTPS (Axios) ------> Express API ----> MongoDB
  |                              |----------> Cloudinary
  |<-- WebSocket (Socket.io) ----|
```
1. A message is sent to the API.
2. The server saves it, uploading any image to Cloudinary first.
3. Socket.io delivers it to the receiver's open tabs.
4. Opening the chat marks it seen and updates the sender's ticks.
 
## Project structure
```
talkspace/
├── client/
│   └── src/
│       ├── app/           App and routes
│       ├── features/
│       │   ├── auth/      Login, signup, auth state
│       │   ├── chat/      Sidebar, chat window, composer, details
│       │   └── profile/   Profile editing
│       ├── components/    Avatar, logo
│       └── lib/           API client, helpers, brand name
└── server/
    ├── config/            Database and Cloudinary
    ├── controllers/       Request logic
    ├── middleware/        Route protection
    ├── models/            User and Message
    ├── routes/            API routes
    ├── socket/            Live events
    └── server.js          Entry point
```
 
## Data models
| Model | Fields |
|---|---|
| User | email, fullName, password (hashed), profilePic, bio, timestamps |
| Message | senderId, receiverId, text, image, seen, timestamps |
 
## API
Protected routes need the login token in a `token` header.
 
| Method | Route | Purpose | Protected |
|---|---|---|---|
| GET | `/api/status` | Health check | No |
| POST | `/api/auth/signup` | Create account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/auth/check` | Current user | Yes |
| PUT | `/api/auth/update-profile` | Edit profile | Yes |
| GET | `/api/messages/users` | People, previews, unread counts | Yes |
| GET | `/api/messages/:id` | Conversation with a user | Yes |
| POST | `/api/messages/send/:id` | Send a message | Yes |
| PUT | `/api/messages/seen/:id` | Mark as seen | Yes |
 
**Socket events:** `getOnlineUsers`, `newMessage`, `typing`, `messagesSeen`
 
## Getting started
You need Node.js 22.12 or newer, a MongoDB Atlas cluster and a Cloudinary account.
 
```bash
git clone https://github.com/RahulPatil-15/talkspace.git
cd talkspace
```
 
Copy each `.env.example` to `.env` and fill it in.
 
| File | Variables |
|---|---|
| `server/.env` | `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `PORT`, `CLIENT_URL` (production) |
| `client/.env` | `VITE_BACKEND_URL` |
 
```bash
# terminal 1
cd server && npm install && npm run dev
 
# terminal 2
cd client && npm install && npm run dev
```
 
## Deployment
| Part | Host | Settings |
|---|---|---|
| Backend | Render | Root `server`, build `npm install`, start `npm start` |
| Frontend | Vercel | Root `client`, variable `VITE_BACKEND_URL` |
 
Set `CLIENT_URL` on Render to the frontend address, without a trailing slash.
 
## Security
- Passwords are hashed and never returned by the API
- Socket connections are verified with the login token
- Only the receiver can mark messages as seen
- Secrets live in environment variables
 
## Known limitations
- No email verification or password reset
- No rate limiting
- All registered users can see each other
- Messages are not end-to-end encrypted
- Whole conversations load at once
- No automated tests
