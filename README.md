# 🛡️ DPDP Act Compliance Centre — Frontend

> **Capstone Project | Tool-15 | Java Developer 3 Role**
> Built with React 18 + Vite + Tailwind CSS + Recharts

---

## 📋 Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [How the Full System Works](#2-how-the-full-system-works)
3. [Frontend Tech Stack](#3-frontend-tech-stack)
4. [Folder Structure Explained](#4-folder-structure-explained)
5. [Getting Started (Run Locally)](#5-getting-started-run-locally)
6. [Mock Mode — No Backend Needed](#6-mock-mode--no-backend-needed)
7. [Pages & What Each One Does](#7-pages--what-each-one-does)
8. [Components Reference](#8-components-reference)
9. [Services Reference](#9-services-reference)
10. [Demo Credentials](#10-demo-credentials)
11. [Demo Scenarios (for Demo Day)](#11-demo-scenarios-for-demo-day)
12. [Environment Variables](#13-environment-variables)
13. [Switching from Mock to Real Backend](#14-switching-from-mock-to-real-backend)
14. [Common Errors & Fixes](#15-common-errors--fixes)

---

## 1. What Is This Project?

The **DPDP Act Compliance Centre** is a web application that helps Indian organisations track and manage their compliance with the **Digital Personal Data Protection (DPDP) Act**.

Think of it like a task manager — but specifically for data protection compliance tasks. Each "record" represents one compliance obligation (e.g. *"Update Cookie Policy"*, *"Conduct Data Breach Drill"*). The app lets you:

- **Track** all compliance records with statuses (Compliant, Non-Compliant, Pending, In Progress)
- **Assess risk** using a 0–100 risk score for each record
- **Get AI recommendations** on what actions to take for high-risk items
- **Visualise** compliance health through dashboards and analytics charts
- **Export** records as CSV for reporting

---

## 2. How the Full System Works

The full application has **3 services** talking to each other:

```
┌─────────────────────────────────────────────────────────┐
│                    USER'S BROWSER                        │
│                                                          │
│   React Frontend (Port 80 / 5173 in dev)                │
│   • All UI pages and components                          │
│   • Calls Java backend for data                          │
│   • Calls Java backend for AI (not Flask directly)       │
└──────────────────────┬──────────────────────────────────┘
                       │  HTTP (Axios)
                       ▼
┌─────────────────────────────────────────────────────────┐
│              Java Spring Boot Backend (Port 8080)        │
│   • REST API — handles all CRUD operations               │
│   • JWT authentication & role-based access               │
│   • Calls the AI service internally                      │
│   • PostgreSQL database + Redis cache                    │
└──────────────────────┬──────────────────────────────────┘
                       │  HTTP (internal)
                       ▼
┌─────────────────────────────────────────────────────────┐
│           Python Flask AI Service (Port 5000)            │
│   • Powered by Groq API (LLaMA 3.3-70b model)           │
│   • ChromaDB vector store for RAG pipeline               │
│   • Endpoints: /describe, /recommend, /generate-report   │
└─────────────────────────────────────────────────────────┘
```

> **Important for junior devs:** The React frontend **never** calls the Flask AI service directly. It always calls the Java backend, which then calls Flask internally. This keeps auth and security centralised.

---

## 3. Frontend Tech Stack

| Technology | Version | Why We Use It |
|---|---|---|
| **React** | 18 | UI framework — all components and pages |
| **Vite** | 5.x | Fast dev server and build tool (replaces CRA) |
| **Tailwind CSS** | 3.x | Utility CSS — no separate CSS files needed |
| **React Router** | v6 | Page routing and navigation |
| **Axios** | latest | HTTP client for all API calls |
| **Recharts** | latest | Charts — BarChart, LineChart, PieChart |
| **React Context API** | built-in | Auth state management (no Redux needed) |
| **EventSource (native)** | browser built-in | SSE streaming for AI report generation |

---

## 4. Folder Structure Explained

```
frontend/
├── public/                     ← Static files served as-is
│
├── src/
│   ├── assets/                 ← Images, icons, static assets
│   │
│   ├── components/             ← Reusable UI pieces (used across multiple pages)
│   │   ├── AiPanel.jsx         ← "Ask AI" button + streaming report display
│   │   ├── EmptyState.jsx      ← Shown when a list has zero items
│   │   ├── ErrorBoundary.jsx   ← Catches JS crashes, shows friendly error screen
│   │   ├── KpiCard.jsx         ← Single stat card (e.g. "Total: 30")
│   │   ├── Layout.jsx          ← Page wrapper that includes the Navbar
│   │   ├── LoadingSkeleton.jsx ← Grey animated placeholder while data loads
│   │   ├── Navbar.jsx          ← Top navigation bar with links and logout
│   │   ├── ProtectedRoute.jsx  ← Redirects to /login if user is not logged in
│   │   └── StatusBadge.jsx     ← Colour-coded pill (green=Compliant, red=Non-Compliant)
│   │
│   ├── context/
│   │   └── AuthContext.jsx     ← Stores JWT token, user info, login/logout functions
│   │
│   ├── hooks/
│   │   └── useDebounce.js      ← Delays search API call by 300ms while user types
│   │
│   ├── mock/
│   │   └── mockData.js         ← 30 realistic DPDP records + 3 demo users
│   │                             (REMOVE THIS when backend is live)
│   │
│   ├── pages/                  ← One file = one full screen/page
│   │   ├── AnalyticsPage.jsx   ← 4 Recharts graphs with period selector
│   │   ├── CreateEditFormPage.jsx ← Create new / edit existing record form
│   │   ├── DashboardPage.jsx   ← 4 KPI cards + BarChart overview
│   │   ├── DetailPage.jsx      ← Full record detail + AI panel
│   │   ├── ListPage.jsx        ← Records table with search, filter, pagination
│   │   └── LoginPage.jsx       ← Login form, stores JWT on success
│   │
│   ├── services/               ← All API calls live here (never inside components)
│   │   ├── api.js              ← Axios instance with base URL + JWT interceptor
│   │   ├── authService.js      ← Login / logout / register calls
│   │   ├── recordService.js    ← All record CRUD + stats + CSV export
│   │   └── aiService.js        ← AI recommendation and report calls
│   │
│   ├── App.jsx                 ← Root component — all routes defined here
│   ├── main.jsx                ← React entry point (renders App into index.html)
│   └── index.css               ← Tailwind directives + global base styles
│
├── .env                        ← Your local env vars (DO NOT commit this)
├── .env.example                ← Safe copy showing required variable names
├── .gitignore                  ← Excludes node_modules, .env, dist
├── package.json                ← Project dependencies and npm scripts
├── tailwind.config.js          ← Brand colour (#1B4F8A), Arial font, spacing
├── postcss.config.js           ← Required for Tailwind to work with Vite
└── vite.config.js              ← Dev server config, proxy to backend, build output
```

---

## 5. Getting Started (Run Locally)

### Prerequisites

- **Node.js** v18 or v20 — download from [nodejs.org](https://nodejs.org)
- **npm** v9 or v10 (comes with Node)
- A terminal (PowerShell, CMD, or VS Code terminal)

### Step 1 — Clone the repo

```bash
git clone <your-repo-url>
cd project-code011/frontend
```

### Step 2 — Install dependencies

```bash
npm install
```

This installs everything in `package.json` including React, Tailwind, Recharts, and Axios.

> **If you get errors about missing modules**, run this to be sure:
> ```bash
> npm install axios react-router-dom recharts
> npm install -D tailwindcss postcss autoprefixer
> ```

### Step 3 — Create your `.env` file

```bash
# Create the file manually or copy the example:
cp .env.example .env
```

The `.env` file should contain:

```
VITE_API_URL=http://localhost:8080/api
VITE_MOCK_MODE=true
```

> **`VITE_MOCK_MODE=true`** means the app runs with fake data — no backend needed. See [Section 6](#6-mock-mode--no-backend-needed).

### Step 4 — Start the dev server

```bash
npm run dev
```

Open your browser at **http://localhost:5173**

You should see the login page immediately.

---

## 6. Mock Mode — No Backend Needed

The frontend is built to work **completely without the Java backend or Flask AI service**. This is called **Mock Mode**.

### How it works

```
Browser request
      ↓
  api.js (Axios instance)
      ↓
  recordService.js  ←── reads from mockData.js (30 records in memory)
      ↓
  Component receives data and renders it
```

Instead of hitting `http://localhost:8080`, all data comes from:

**`src/mock/mockData.js`** — contains:
- `MOCK_RECORDS_DATA` — 30 realistic DPDP compliance records
- `MOCK_USERS` — 3 demo login accounts
- `computeStats()` — calculates dashboard KPIs from the records

**`src/services/recordService.js`** — wraps the mock data and provides:
- Fake network delay (300ms) so loading states are visible
- Full in-memory CRUD (create, read, update, delete)
- Filtering, sorting, and pagination
- Stats calculation for dashboard and analytics
- CSV export generation

> ⚠️ **Mock data resets on browser refresh.** Any records you create or edit during a session are lost when you refresh. This is expected — it's just in-memory storage.

### When the Java backend is ready

See [Section 13](#14-switching-from-mock-to-real-backend) for how to switch from mock to real API calls.

---

## 7. Pages & What Each One Does

### 🔐 Login Page — `/login`

**File:** `src/pages/LoginPage.jsx`

The entry point of the app. Shows a login form. On successful login, the JWT token is stored in `localStorage` and the user is redirected to `/records`.

- Uses `authService.login()` to authenticate
- Stores the token via `AuthContext.login()`
- Any page visit while not logged in redirects here automatically

**Demo login:** use the credentials in [Section 10](#10-demo-credentials).

---

### 📋 Records List — `/records`

**File:** `src/pages/ListPage.jsx`

The main page. Shows all 30 compliance records in a sortable, paginated table.

**Features:**
- **Search bar** — type anything to filter by title, description, or category (300ms debounce)
- **Status dropdown** — filter by Compliant / Non-Compliant / Pending / In Progress
- **Date range** — filter records created between two dates
- **Sort** — click any column header to sort ascending/descending
- **Pagination** — 10 records per page with Prev/Next controls
- **CSV Export** — downloads all records as a `.csv` file
- **URL params** — filters are saved in the URL so the page is bookmarkable

---

### ➕ Create / Edit Form — `/records/new` and `/records/:id/edit`

**File:** `src/pages/CreateEditFormPage.jsx`

One page handles both creating and editing. If a record `id` is in the URL, the form pre-fills with existing data (edit mode). Otherwise it starts blank (create mode).

**Fields:**
- Title (required, max 200 characters)
- Description (optional, textarea)
- Category (dropdown — 6 options)
- Status (dropdown — 4 options)
- Risk Score (number, 0–100)
- Due Date (date picker, cannot be in the past)

**Validation** happens on the client before any API call. Errors appear inline under each field.

---

### 🔍 Record Detail — `/records/:id`

**File:** `src/pages/DetailPage.jsx`

Shows every field of a single compliance record. Includes:

- **Colour-coded status badge** — green, red, yellow, or blue
- **Risk score** — large number coloured green (low) / yellow (medium) / red (high)
- **Edit button** — goes to the edit form
- **Delete button** — asks for confirmation, then removes the record
- **AI Analysis panel** — see below

The **AI Analysis panel** (`AiPanel.jsx`) at the bottom lets you:
1. Click **"Ask AI"** to get 3 prioritised recommendations (HIGH / MEDIUM / LOW)
2. Click **"Generate Report"** to stream a full AI compliance report token by token
3. Retry on error if the AI service is unavailable

---

### 📊 Dashboard — `/dashboard`

**File:** `src/pages/DashboardPage.jsx`

A high-level overview of compliance health.

**4 KPI cards:**
| Card | What It Shows |
|---|---|
| Total Records | Count of all records |
| Compliant | Records with status COMPLIANT |
| Non-Compliant | Records with status NON_COMPLIANT |
| Pending Review | Records with status PENDING |

**BarChart** below the cards shows record count broken down by category (e.g. Consent Management, Data Breach, etc.).

---

### 📈 Analytics — `/analytics`

**File:** `src/pages/AnalyticsPage.jsx`

Deep-dive charts with a **period selector** (3 months / 6 months / 1 year). All charts update when the period changes.

**4 charts:**

| Chart | Type | What It Shows |
|---|---|---|
| Records by Category | BarChart | How many records fall in each compliance category |
| Records Over Time | LineChart | Monthly trend of new records created |
| Status Distribution | PieChart (donut) | Percentage split of all 4 statuses |
| Risk Score Distribution | BarChart | How many records are Low / Medium / High risk |

---

## 8. Components Reference

| Component | Where Used | What It Does |
|---|---|---|
| `AiPanel` | DetailPage | Ask AI button, spinner, recommendations, streaming report, retry |
| `EmptyState` | ListPage, any list | Friendly message + CTA when there's nothing to show |
| `ErrorBoundary` | Wraps every route in App.jsx | Catches JS crashes and shows a recovery screen instead of blank page |
| `KpiCard` | DashboardPage | Single stat box with icon, title, and number |
| `Layout` | All protected pages | Wraps page content with the Navbar |
| `LoadingSkeleton` | All pages | Animated grey placeholder shown while data is fetching |
| `Navbar` | Via Layout | Top bar with app name, nav links (Records / Dashboard / Analytics), and Sign Out |
| `ProtectedRoute` | App.jsx | Checks if user is logged in — redirects to `/login` if not |
| `StatusBadge` | ListPage, DetailPage | Colour-coded pill label for COMPLIANT / NON_COMPLIANT / PENDING / IN_PROGRESS |

---

## 9. Services Reference

### `src/services/api.js`
The central Axios instance. **Always import this instead of using raw `fetch`.**

- Sets `baseURL` from `VITE_API_URL` in `.env`
- **Request interceptor** — automatically adds `Authorization: Bearer <token>` to every request
- **Response interceptor** — if a `401` comes back, clears the token and redirects to `/login`

### `src/services/authService.js`
Handles login and logout.

```js
authService.login({ email, password })  // returns { token, user }
authService.logout()                    // clears localStorage
```

### `src/services/recordService.js`
All record operations. Currently uses mock data — will swap to real API calls when backend is ready.

```js
recordService.getAll({ page, size, sortBy, sortDir })
recordService.search({ q, status, from, to, page, size })
recordService.getById(id)
recordService.create(data)
recordService.update(id, data)
recordService.delete(id)
recordService.getStats({ months })       // used by Dashboard + Analytics
recordService.exportCSV()               // returns a Blob for download
```

### `src/services/aiService.js`
AI-specific calls (routes through the Java backend).

```js
aiService.getRecommendations(recordId)  // returns { recommendations: [] }
aiService.streamReport(recordId)        // returns an EventSource for SSE streaming
```

### `src/context/AuthContext.jsx`
Stores auth state globally so any component can access it.

```js
const { isAuthenticated, user, token, login, logout } = useAuth();
```

### `src/hooks/useDebounce.js`
Prevents the search API from firing on every single keystroke.

```js
const debouncedValue = useDebounce(searchInput, 300); // fires 300ms after user stops typing
```

---

## 10. Demo Credentials

These accounts are built into `mockData.js` for testing and demo purposes.

| Role | Email | Password | What They Can Do |
|---|---|---|---|
| **ADMIN** | `admin@dpdp.com` | `admin123` | Full access — create, edit, delete, view all |
| **MANAGER** | `manager@dpdp.com` | `manager123` | Create and edit, cannot delete |
| **VIEWER** | `viewer@dpdp.com` | `viewer123` | Read-only — view records and analytics |

> **Use `admin@dpdp.com` / `admin123` for all demo and testing.**

---

## 11. Demo Scenarios (for Demo Day)

These are the 5 exact scenarios to walk through during the 8-minute live demo. Rehearse these until they're smooth.

---

### Scenario 1 — Login
**Start:** Browser open at `http://localhost`
**Steps:**
1. Type `admin@dpdp.com` in email field
2. Type `admin123` in password field
3. Click **Sign In**

**Expected:** Redirect to `/records` — table shows 30 records across 3 pages

---

### Scenario 2 — Search & Filter
**Start:** On the Records list page
**Steps:**
1. Type `consent` in the search bar — watch results filter as you type (debounced)
2. Select `NON_COMPLIANT` from the status dropdown
3. Point out the URL — it now shows `?q=consent&status=NON_COMPLIANT`
4. Click **Clear** to reset filters

**Expected:** URL updates with query params, results narrow down instantly

---

### Scenario 3 — Create a Record
**Start:** On the Records list page
**Steps:**
1. Click **New Record** button
2. Fill in: Title = `Q3 Consent Audit`, Category = `Consent Management`, Risk Score = `75`, Status = `PENDING`
3. Click **Create Record**

**Expected:** Redirected back to list — new record appears at the top

---

### Scenario 4 — AI Recommendations
**Start:** Open any record with a high risk score (70+) from the list
**Steps:**
1. Scroll to the **AI Analysis** section at the bottom of the detail page
2. Click **Ask AI**
3. Watch the loading spinner — "AI is analysing..."
4. Read out one of the recommendations aloud

**Expected:** 3 recommendation cards appear labelled HIGH / MEDIUM / LOW

---

### Scenario 5 — Analytics Charts
**Start:** Click **Analytics** in the navbar
**Steps:**
1. Point to all 4 charts — category bar chart, monthly trend line, status donut, risk bands
2. Change the period selector from **6 mo** to **3 mo**
3. Watch all charts re-render with updated data

**Expected:** All charts update immediately when period changes

---

### Bonus — CSV Export & Responsive Design
1. Go to Records list → click **Export CSV** → show the downloaded file
2. Resize the browser window to ~375px wide → show the table scrolls and layout reflows
3. Mention every button meets the **44px minimum touch target** accessibility standard

---

## 12. Environment Variables

| Variable | Required | Example Value | What It Does |
|---|---|---|---|
| `VITE_API_URL` | Yes | `http://localhost:8080/api` | Base URL for all API calls to the Java backend |
| `VITE_MOCK_MODE` | Optional | `true` | Set to `true` to use mock data instead of real backend |

> **All Vite environment variables must start with `VITE_`** or they won't be accessible in your React code.

Access them in code like this:
```js
const apiUrl = import.meta.env.VITE_API_URL;
```

---

## 13. Switching from Mock to Real Backend

When the Java backend is running and ready, follow these steps:

### Step 1 — Update `.env`
```
VITE_API_URL=http://localhost:8080/api
VITE_MOCK_MODE=false
```

### Step 2 — Update `recordService.js`

Replace each mock method with a real Axios call. Example:

```js
// BEFORE (mock)
async getAll({ page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = {}) {
  await delay();
  return paginate(applySort(_records, sortBy, sortDir), page, size);
}

// AFTER (real backend)
async getAll({ page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = {}) {
  const res = await api.get('/records', { params: { page, size, sortBy, sortDir } });
  return res.data; // Spring returns the Page object directly
}
```

### Step 3 — Update `authService.js`

```js
// AFTER (real backend)
async login({ email, password }) {
  const res = await api.post('/auth/login', { email, password });
  return res.data; // { token: "eyJ..." }
}
```

### Step 4 — Delete mock files

Once everything works against the real backend:
```bash
rm src/mock/mockData.js
```

---

## 14. Common Errors & Fixes

### ❌ `Cannot find module 'tailwindcss'`
```bash
npm install -D tailwindcss postcss autoprefixer
```
Also check that `postcss.config.js` exists with this content:
```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} }
}
```

---

### ❌ `Failed to resolve import "react-router-dom"`
```bash
npm install react-router-dom
```

---

### ❌ `Failed to resolve import "recharts"`
```bash
npm install recharts
```

---

### ❌ `No matching export for import "default"` from recordService
Open `src/services/recordService.js` and make sure the last two lines are:
```js
export { recordService };
export default recordService;
```

---

### ❌ `No matching export "mockStore"` from mockData
Your `mockData.js` exports `MOCK_RECORDS_DATA` and `computeStats` — not `mockStore`. Make sure your `recordService.js` imports like this:
```js
import { MOCK_RECORDS_DATA, computeStats } from '../mock/mockData';
```

---

### ❌ Login works but I see a blank page after
Check `App.jsx` — make sure the `/records` route is wrapped in both `ProtectedRoute` and `ErrorBoundary`. Open the browser console for the actual JS error.

---

### ❌ Charts not showing on Analytics page
Make sure `recharts` is installed:
```bash
npm install recharts
```
Also check that `recordService.getStats()` is returning `byCategory`, `byStatus`, and `byMonth` fields.

---

### ❌ CSS not loading / Tailwind classes not working
1. Check `src/index.css` starts with the three Tailwind directives:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```
2. Check `tailwind.config.js` has the correct `content` paths:
```js
content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]
```

---

## 📁 Files NOT to Commit

Make sure your `.gitignore` contains:

```
node_modules/
dist/
.env
*.local
```

Never commit `.env` — it may contain API keys. Commit `.env.example` instead.

---

## 🚀 Build for Production

```bash
npm run build
```

Output goes to the `dist/` folder. In Docker, this is served by Nginx on port 80.

```bash
npm run preview   # Preview the production build locally
```

---

*Tool-15 — DPDP Act Compliance Centre | Frontend README | Java Developer 3 | Sprint: 14 April – 9 May 2026*
