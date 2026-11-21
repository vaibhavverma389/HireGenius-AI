# AI-Powered Job Portal and Intelligent Recruitment Platform

A production-grade, enterprise-architected MERN stack intelligent recruitment ecosystem featuring Google Gemini AI integrations, real-time Socket.IO notifications, role-based dashboards (Candidate, Recruiter, Admin), ATS resume scoring, explainable job recommendations, AI mock interviews, and automated recruitment workflows.

---

## 🏛 System Architecture Overview

```
                      ┌─────────────────────────────────────────┐
                      │             React 19 + Vite             │
                      │          Tailwind CSS + Lucide          │
                      │        (Candidate/Recruiter/Admin)      │
                      └────────────────────┬────────────────────┘
                                           │ HTTP / REST & WebSocket
                                           ▼
                      ┌─────────────────────────────────────────┐
                      │          Node.js + Express.js           │
                      │          Socket.IO + Nodemailer         │
                      │        Security (Helmet/CORS/JWT)       │
                      └─────┬──────────────────┬───────────┬────┘
                            │                  │           │
                            ▼                  ▼           ▼
              ┌──────────────────┐   ┌───────────────┐  ┌──────────────────┐
              │  MongoDB Atlas   │   │ Google Gemini │  │    Cloudinary    │
              │ 16 Collections   │   │  Pro / Flash  │  │  Storage Engine  │
              └──────────────────┘   └───────────────┘  └──────────────────┘
```

---

## 📂 Monorepo Structure

```
ai-job-portal/
├── backend/
│   ├── src/
│   │   ├── config/             # DB, Environment, Cloudinary, Gemini, Socket
│   │   ├── controllers/        # Business logic controllers per domain
│   │   ├── middleware/         # Auth, Roles, Error, Rate Limiting, Uploads
│   │   ├── models/             # 16 Mongoose Schemas & Indexes
│   │   ├── routes/             # RESTful API Endpoints
│   │   ├── services/           # AI, Email, Notification, Matching services
│   │   ├── sockets/            # Real-time event handlers
│   │   ├── utils/              # JWT, API Responses, Loggers, Sanitizers
│   │   └── server.js           # Express App + HTTP/Socket Server entry point
│   ├── .env.example            # Backend environment blueprint
│   └── package.json            # Backend dependencies & scripts
│
├── frontend/
│   ├── src/
│   │   ├── assets/             # Images, icons, static assets
│   │   ├── components/         # Reusable atomic UI & shared widgets
│   │   ├── context/            # Auth, Socket, Theme, Notification contexts
│   │   ├── hooks/              # Custom reactive hooks
│   │   ├── layouts/            # Navbar, Sidebar, Footer, Dashboards
│   │   ├── pages/              # Candidate, Recruiter, Admin, Public views
│   │   ├── services/           # Axios API clients & endpoints
│   │   └── utils/              # Formatters, constants, helpers
│   ├── .env.example            # Frontend environment blueprint
│   ├── index.html              # HTML5 entry
│   ├── tailwind.config.js      # Styling design system tokens
│   └── package.json            # Frontend dependencies & scripts
│
├── .gitignore
└── README.md
```

---

## 🛠 Prerequisites

- **Node.js**: `v18.0.0` or higher (tested on `v24.19.0`)
- **NPM**: `v9.0.0` or higher
- **MongoDB Atlas** Account & Cluster Connection URI
- **Google Gemini API Key** (from Google AI Studio)
- **Cloudinary Account** (Cloud name, API Key, API Secret)
- **SMTP Credentials** (Gmail App Password or SendGrid/Ethereal for Nodemailer)
