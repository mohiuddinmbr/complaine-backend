# 🏛️ Citizen Complaint Portal — Backend API

> A robust, transparent, and high-performance civic technology backend built with **Node.js, Express, MongoDB (Mongoose), and JWT Auth**. Enables citizens to report civic problems, track resolutions, upvote local issues, provide post-resolution satisfaction feedback, and equips municipal officers with dynamic priority scoring, duplicate detection, CSV data exports, and AI-powered operational daily briefings.

---

## 🚀 Key Features

1. **🔐 Authentication & Role-Based Access Control**:
   - Secure password hashing using `bcryptjs` (salt rounds: 10).
   - Signed JSON Web Tokens (JWT) with 7-day expiration.
   - Dual-role authorization: `citizen` and `officer` (admin).

2. **⚡ Dynamic Complaint Priority Scoring**:
   - Automatically computed server-side on retrieval:
     $$\text{Priority Score} = (\text{Upvotes} \times 2) + \text{Days Since Created}$$
   - Tiered badges:
     - **Low**: Score $< 5$
     - **Medium**: $5 \le \text{Score} \le 15$
     - **High**: $16 \le \text{Score} \le 30$
     - **Critical**: $\text{Score} > 30$

3. **🔍 Duplicate Complaint Detection**:
   - Query pending & in-progress complaints by Category and Area before filing (`GET /api/complaints?category=...&area=...&status=pending,in-progress`) to prevent redundant filings and encourage upvotes.

4. **👍 Upvoting & Anti-Spam Toggle**:
   - Citizens can upvote public complaints to increase priority.
   - Built-in tracking (`upvotedBy`) allows one vote per user with instant toggle capability.

5. **⭐ Citizen Feedback Resolution Loop**:
   - Marking a complaint as `resolved` triggers a `feedbackPending: true` state for the filing citizen.
   - Citizens rate resolution from 1 to 5 stars with optional feedback comments (`PATCH /api/complaints/:id/feedback`).
   - Aggregates real-time satisfaction scores for municipal officer analytics.

6. **🤖 AI Daily Operational Briefing**:
   - Officer dashboard endpoint (`POST /api/ai/officer-summary`) aggregates real-time complaint counts, overdue items, category distribution, and hotspot areas.
   - Integrates with **Google Gemini API** or **Claude API**, backed by a deterministic municipal operations briefing engine.

7. **📊 CSV Data Export for Municipal Governance**:
   - Officer endpoint (`GET /api/complaints/export`) converts filtered complaints into a standard `.csv` download stream with full audit metadata.

8. **📸 Photo Upload Support**:
   - Multi-part form handling with `multer` supporting JPEG, PNG, and WebP formats up to 5MB.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (v18+)
- **Web Framework**: Express.js
- **Database & ODM**: MongoDB with Mongoose
- **Security & Auth**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`
- **File Handling**: `multer`
- **Data Export**: `json2csv`
- **AI Integrations**: Google Gemini API (`@google/genai` / REST) & Anthropic Claude API

---

## 📂 Project Structure

```
hackathon-backend/
├── server.js                     # Express app, middlewares, and server entry
├── package.json                  # Dependencies and scripts
├── .env.example                  # Template environment variables
├── .env                          # Local environment variables (gitignored)
├── uploads/                      # Uploaded complaint photo storage
├── tests/
│   └── api.test.js               # Automated end-to-end API test suite
└── src/
    ├── config/
    │   ├── db.js                 # MongoDB connection handler (Local & Atlas)
    │   └── ai.js                 # AI summary provider (Gemini / Claude / Heuristic fallback)
    ├── controllers/
    │   ├── authController.js     # Signup, login, profile (/me)
    │   ├── complaintController.js# Complaints CRUD, upvote, status, feedback, CSV export, stats
    │   └── aiController.js       # AI officer daily briefing handler
    ├── middleware/
    │   ├── auth.js               # JWT verification & role authorization (protect, authorize)
    │   ├── errorHandler.js       # Centralized error handler & status mapper
    │   └── upload.js             # Multer image upload filter and storage config
    ├── models/
    │   ├── User.js               # Citizen & Officer user schema
    │   └── Complaint.js          # Complaint schema + dynamic priority virtuals
    ├── routes/
    │   ├── authRoutes.js         # /api/auth
    │   ├── complaintRoutes.js    # /api/complaints
    │   └── aiRoutes.js           # /api/ai
    ├── seed/
    │   └── seedData.js           # Demo accounts and realistic civic complaint datasets
    └── utils/
        ├── csvExporter.js        # json2csv transformation utility
        └── priorityCalculator.js # Mathematical formula and tier categorization
```

---

## ⚙️ Quick Start Guide

### 1. Installation
```bash
cd hackathon-backend
npm install
```

### 2. Configure Environment (`.env`)
Create a `.env` file from the provided `.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/citizen_complaint_db?retryWrites=true&w=majority
JWT_SECRET=super_secret_jwt_key_citizen_portal_2026
JWT_EXPIRE=7d
CORS_ORIGIN=*

# Optional AI API Key (Gemini or Claude):
GEMINI_API_KEY=
ANTHROPIC_API_KEY=
```

### 3. Seed Demo Data
Populate demo officers, citizens, and realistic civic complaints across various categories and priority tiers:
```bash
npm run seed
```

**Pre-seeded Demo Accounts:**
| Role | Email | Password | Department / Description |
| :--- | :--- | :--- | :--- |
| **Officer** | `officer@civic.gov` | `password123` | Municipal Infrastructure & Road Works |
| **Admin / Chief Officer** | `admin@civic.gov` | `password123` | City Operations & Sanitation |
| **Citizen 1** | `citizen@example.com` | `password123` | Alex Rivera (Active citizen) |
| **Citizen 2** | `maria@example.com` | `password123` | Maria Santos |
| **Citizen 3** | `david@example.com` | `password123` | David Chen |

### 4. Run the Server
```bash
# Production mode
npm start

# Development mode (with nodemon)
npm run dev
```

### 5. Run Automated Test Suite
```bash
npm test
```

---

## 📡 API Reference & Endpoints

### 🔐 Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register citizen or officer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token |
| `GET` | `/api/auth/me` | Logged In | Fetch current authenticated user profile |

#### Request Example (`POST /api/auth/signup`):
```json
{
  "name": "Alex Rivera",
  "email": "citizen@example.com",
  "password": "password123",
  "role": "citizen"
}
```

---

### 📋 Complaints Management (`/api/complaints`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/complaints` | Public / Officer | Get all complaints with search & filters |
| `POST` | `/api/complaints` | Logged In | Submit a new complaint (supports image upload) |
| `GET` | `/api/complaints/mine` | Logged In Citizen | Fetch complaints created by current user |
| `GET` | `/api/complaints/stats` | Public / Officer | Aggregate counts, status, category, hotspots, satisfaction score |
| `GET` | `/api/complaints/export` | Officer Only | Download filtered complaints as `.csv` file |
| `GET` | `/api/complaints/:id` | Public | Get single complaint details |
| `PATCH` | `/api/complaints/:id/upvote` | Logged In | Upvote or toggle upvote on a complaint |
| `PATCH` | `/api/complaints/:id/status` | Officer Only | Update status (`pending`, `in-progress`, `resolved`) & add officer remark |
| `PATCH` | `/api/complaints/:id/feedback` | Complaint Owner | Submit 1–5 star rating and comment on resolved issue |

#### Query Parameters for `GET /api/complaints`:
- `category`: Filter by category (e.g. `Road`, `Garbage`, `Water`, `Electricity`, `Other` or comma-separated `Road,Water`)
- `status`: Filter by status (e.g. `pending`, `in-progress`, `resolved` or `pending,in-progress`)
- `area`: Locality / sector name (e.g. `Sector G-9`, `Block D`)
- `priority`: `Low`, `Medium`, `High`, `Critical`
- `search`: Keyword matching in title, description, or area
- `sort`: `newest` (default), `oldest`, `upvotes`, `priority`
- `page` & `limit`: Pagination parameters

---

### 🤖 AI Daily Briefing (`/api/ai`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/officer-summary` | Officer Only | Real-time AI operational briefing for municipal officers |

#### Response Example:
```json
{
  "success": true,
  "summary": "Today's civic overview: 8 total complaints in the system, with 1 newly reported today and 4 currently awaiting initial assignment. Priority Alert: 3 complaint(s) have reached Critical priority and 1 pending issue(s) are overdue past the 3-day SLA threshold requiring immediate deployment. The primary category demand is Road (3 reports), with Sector G-9 emerging as the highest-density hotspot accumulating 21 citizen upvotes. Operations have successfully resolved 2 complaints to date (2 currently in-progress), maintaining an average citizen satisfaction score of 5.0/5.0.",
  "provider": "gemini",
  "generatedAt": "2026-08-30T22:15:00.000Z"
}
```

---

## 🌐 Deployment (Render / Railway)

1. **Deploying on Render / Railway**:
   - Set Build Command: `npm install`
   - Set Start Command: `npm start`
   - Set Environment Variables:
     - `PORT` = `5000`
     - `MONGODB_URI` = `<Your MongoDB Atlas connection string>`
     - `JWT_SECRET` = `<Your production secret key>`
     - `CORS_ORIGIN` = `*` or frontend domain (e.g. `https://citizen-portal.vercel.app`)
     - `GEMINI_API_KEY` = `<Your Gemini API Key>` (Optional)
2. **Health Check Endpoint**:
   - `GET /api/health` returns `200 OK` for continuous uptime monitoring.
