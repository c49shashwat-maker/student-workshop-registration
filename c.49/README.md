# Student Skill & Workshop Registration System

A full-stack web application for managing skill workshops and student registrations, built with **React (Vite)**, **Node.js**, **Express**, and **MongoDB (Mongoose)**.

## Repository Structure

```text
├── .env.example
├── README.md
├── server/                 # Express + Mongoose REST API (ES Modules)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── index.js
│       ├── config/db.js
│       ├── middleware/errorHandler.js
│       ├── models/
│       │   ├── Registration.js
│       │   └── Workshop.js
│       ├── routes/workshopRoutes.js
│       └── validators/workshopValidators.js
└── client/                 # React + Vite frontend
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        ├── main.jsx
        ├── styles.css
        └── components/
            ├── ConfirmDialog.jsx
            ├── RegistrationForm.jsx
            ├── RegistrationsModal.jsx
            ├── ToastBanner.jsx
            └── WorkshopForm.jsx
            └── WorkshopList.jsx
```

## Local Development Setup

### Prerequisites
- Node.js 20+ and npm
- A running MongoDB instance (local MongoDB or MongoDB Atlas connection string)

### 1. Backend (`/server`)
```bash
cd server
cp .env.example .env
# Edit .env and set MONGODB_URI, PORT, and CLIENT_URL
npm install
npm run dev
```

### 2. Frontend (`/client`)
```bash
cd client
cp .env.example .env
# Edit .env if your API is not on http://localhost:5000
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and MongoDB connection state |
| `GET` | `/api/workshops` | List all workshops with registered count & students |
| `POST` | `/api/workshops` | Create a new workshop |
| `DELETE` | `/api/workshops/:id` | Delete a workshop and cascade-delete its registrations |
| `POST` | `/api/workshops/:id/register` | Atomically register a student (prevents overbooking & duplicates) |
| `GET` | `/api/workshops/:id/registrations` | List registered students for a workshop |

---

## Smoke Test Verification (`curl`)

With the server running on `http://localhost:5000`:

```bash
# 1. Health check
curl -s http://localhost:5000/api/health

# 2. Create a workshop
curl -s -X POST http://localhost:5000/api/workshops \
  -H "Content-Type: application/json" \
  -d '{"workshopName":"React & Node Bootcamp","trainerName":"Dr. Ananya Sharma","date":"2026-12-25","availableSeats":2}'

# 3. List workshops (copy the returned _id into WORKSHOP_ID)
curl -s http://localhost:5000/api/workshops

# 4. Register a student (replace <WORKSHOP_ID>)
curl -s -X POST http://localhost:5000/api/workshops/<WORKSHOP_ID>/register \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Rohan Verma","rollNumber":"CS2026-042"}'

# 5. Verify duplicate roll number returns 409 Conflict
curl -i -X POST http://localhost:5000/api/workshops/<WORKSHOP_ID>/register \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Rohan Verma","rollNumber":"CS2026-042"}'

# 6. Get registered students for the workshop
curl -s http://localhost:5000/api/workshops/<WORKSHOP_ID>/registrations

# 7. Delete the workshop and its registrations
curl -s -X DELETE http://localhost:5000/api/workshops/<WORKSHOP_ID>
```

---

## Deployment Guide

### Step 1: MongoDB Atlas
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with a strong password and `readWrite` permissions.
3. Under **Network Access**, allow access from your backend host (or `0.0.0.0/0` if your host uses dynamic IPs).
4. Copy the connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/workshop_registration?retryWrites=true&w=majority`).

### Step 2: Backend Hosting (Render)
1. Push this repository to GitHub (the root [render.yaml](render.yaml) blueprint is preconfigured for Render).
2. Create a new **Blueprint** or **Web Service** on [Render](https://render.com/) connected to your repository.
3. Verify settings (auto-filled if using `render.yaml`):
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `CLIENT_URL` = your Vercel frontend URL (e.g., `https://your-app.vercel.app`)
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `200 OK`.

### Step 3: Frontend Hosting (Vercel)
1. Import the same GitHub repository in [Vercel](https://vercel.com/).
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com`
4. Deploy. Update `CLIENT_URL` on Render if your final Vercel domain differs, then redeploy Render.
