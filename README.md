# 🚀 JTracker — Modern Job Application Tracker

<p align="center">
  <img src="public/globe.svg" alt="JTracker Logo" width="64" height="64" />
</p>

<p align="center">
  <strong>Stay on top of every opportunity — from submission to offer.</strong><br>
  A fast, elegant, and responsive job application tracking workspace built for modern job seekers.
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-folder-structure">Folder Structure</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-environment-variables">Environment Variables</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-data-model">Data Model</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.3.5-black?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2.8-61dafb?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwind-css" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-Native-47A248?style=flat-square&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Better_Auth-1.7.5-purple?style=flat-square" alt="Better Auth" />
  <img src="https://img.shields.io/badge/HeroUI-3.2-black?style=flat-square" alt="HeroUI" />
</p>

---

## 📖 Overview

**JTracker** is a high-performance web application tailored to streamline and organize your job hunting journey. Instead of messy spreadsheets and forgotten follow-ups, JTracker gives you a unified command center featuring real-time application tracking, interactive calendar timelines, weekly momentum analytics, and automated response rate metrics.

Built with **Next.js 16 (App Router)**, **React 19**, **HeroUI**, **Tailwind CSS v4**, and **MongoDB**, JTracker provides an ultra-responsive dark-mode aesthetic with hardware-accelerated animations (GSAP) and instant zero-layout-shift skeleton states.

---

## ✨ Features

- **📊 Comprehensive Analytics Dashboard**
  - Instant overview cards for Total Applications, Scheduled Interviews, Completed Interviews, Response Rate (%), and Rejection Rate (%).
  - Weekly application trajectory chart built with Recharts.
  - Interactive multi-day application calendar with date markers and follow-up indicators.

- **💼 Robust Application Management**
  - Create, view, update, and delete applications with real-time feedback.
  - Detailed fields: Company name, job title, job URL, application date, follow-up date & time, job type (Full-time, Part-time, Contract, Internship), job nature (Remote, Hybrid, On-site), salary range & currency, engagement source, and custom notes.
  - Quick external links directly to original job postings.

- **🔍 Smart Search, Filter & Sort**
  - Instant debounced multi-keyword search across company names and job positions.
  - Filter by application status (`Applied`, `Reviewing`, `Interview`, `Interview Completed`, `Offer`, `Rejected`, `Ghosted`).
  - Filter by work arrangement (`Remote`, `Hybrid`, `On-site`).
  - Sort chronologically (newest first or oldest first).

- **⚡ Fluid & Responsive UI/UX**
  - Polished modern dark aesthetic with glassmorphism and subtle gradients.
  - Bottom-sheet drawer modal on mobile devices with smooth spring transitions and card dialog on desktop.
  - Pure Server Component Skeleton Loaders (`loading.tsx`) with zero layout shift during server data fetching.
  - Custom GSAP animated interactions for navigation and user menus.

- **🔒 Secure Authentication & Data Isolation**
  - Powered by [Better Auth](https://better-auth.com/) with native MongoDB adapter.
  - One-click Google OAuth authentication and credentials support.
  - Strict user-level data isolation: All queries, updates, and deletes are scoped strictly to the authenticated user's ID.
  - Route middleware protection shielding all `/dashboard/*` routes.

---

## 🛠 Tech Stack

| Category | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org/) | App Router, Server Components & Server Actions |
| **Frontend Library** | [React 19](https://react.dev/) | React compiler ready, fast concurrent rendering |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) | End-to-end type safety |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | Modern CSS tokens, utility classes, and custom keyframes |
| **UI Components** | [HeroUI](https://heroui.com/) | Accessible components (DatePicker, TimeField, Buttons, Dropdowns) |
| **Icons** | [Gravity UI Icons](https://gravity-ui.com/icons) & [React Icons](https://react-icons.github.io/react-icons/) | Sleek, modern iconography |
| **Database** | [MongoDB](https://www.mongodb.com/) | Official Node.js driver for high-throughput queries |
| **Authentication** | [Better Auth](https://www.better-auth.com/) | Session handling, Google OAuth & MongoDB adapter |
| **Visualizations** | [Recharts 3](https://recharts.org/) | Responsive charts for application timelines |
| **Animations** | [GSAP 3](https://greensock.com/gsap/) | High-performance menu & state animations |

---

## 📁 Folder Structure

```text
jtracker/
├── public/                       # Static public assets (SVGs, icons, logos)
├── src/
│   ├── app/                      # Next.js App Router root
│   │   ├── (dash)/               # Protected Dashboard route group
│   │   │   └── dashboard/
│   │   │       ├── applications/ # Applications page (/dashboard/applications)
│   │   │       │   ├── loading.tsx  # Suspense shimmer skeleton loader
│   │   │       │   └── page.tsx     # Server component fetching applications
│   │   │       ├── home/         # Dashboard home (/dashboard/home)
│   │   │       │   ├── loading.tsx  # Analytics overview skeleton
│   │   │       │   └── page.tsx     # Stats, charts & calendar overview
│   │   │       └── layout.tsx    # Dashboard shell (Sidebar, Navbar & Session)
│   │   │
│   │   ├── (home)/               # Public route group
│   │   │   ├── login/            # Authentication page (/login)
│   │   │   │   └── page.tsx      # Google OAuth & credentials sign-in
│   │   │   ├── layout.tsx        # Public navigation header layout
│   │   │   └── page.tsx          # Landing hero page (/)
│   │   │
│   │   ├── api/                  # REST API endpoints
│   │   │   ├── applications/     # /api/applications
│   │   │   │   ├── [id]/         # Single application operations
│   │   │   │   │   └── route.ts  # PATCH (update) & DELETE (remove)
│   │   │   │   └── route.ts      # GET (paginated/filtered) & POST (create)
│   │   │   └── auth/             # /api/auth
│   │   │       └── [...all]/     # Better Auth wildcard handler
│   │   │           └── route.ts
│   │   │
│   │   ├── globals.css           # Global Tailwind v4 styles, themes & modal keyframes
│   │   └── layout.tsx            # Root HTML & body layout with font & toast provider
│   │
│   ├── components/               # React UI Components
│   │   ├── dashboard/            # Dashboard-specific components
│   │   │   ├── ApplicationCalender.tsx   # Interactive multi-day calendar view
│   │   │   ├── ApplicationsView.tsx      # Table, search, sort, filter & pagination
│   │   │   ├── DashboardNav.tsx          # Sticky top bar with breadcrumbs & user profile
│   │   │   ├── DashboardSidebar.tsx      # Responsive desktop sidebar & mobile bar
│   │   │   ├── DashboardStats.tsx        # KPI metrics cards (total, rates, interviews)
│   │   │   ├── NewApplicationModal.tsx   # Add/Edit modal with HeroUI Date & Time fields
│   │   │   └── WeeklyApplicationChart.tsx# Recharts weekly momentum bar/line chart
│   │   └── home/                 # Marketing & public page components
│   │       ├── Hero.tsx                  # Dynamic greeting hero section
│   │       └── Navbar.tsx                # Floating glassmorphic navigation bar
│   │
│   ├── lib/                      # Core business logic, database, & utilities
│   │   ├── actions/              # Next.js Server Actions
│   │   │   └── applications.ts   # createApplication, deleteApplicationAction
│   │   ├── api/                  # Data fetching client methods
│   │   │   └── application.ts    # getApplications helper
│   │   ├── core/                 # Shared server & session utilities
│   │   │   ├── server.ts         # Generic serverMutation & serverQuery fetchers
│   │   │   └── session.ts        # getUserSession via headers & Better Auth
│   │   ├── dataInterfase/        # TypeScript interfaces and data contracts
│   │   │   └── application.ts    # Application payload & response types
│   │   ├── db/                   # Database client
│   │   │   └── mongodb.ts        # MongoClient singleton & database handle
│   │   ├── utils/                # Helper algorithms & statistics
│   │   │   └── ApplicationStats.ts # Metric computations & weekly data aggregation
│   │   ├── auth.ts               # Better Auth server configuration
│   │   ├── auth-client.ts        # Better Auth client instance (signIn, signOut)
│   │   └── toasts.tsx            # Global notification helpers (success/error toast)
│   │
│   └── proxy.ts                  # Route protection & session redirect matcher
│
├── .env                          # Local environment secrets (Git-ignored)
├── next.config.ts                # Next.js framework configuration
├── package.json                  # Dependencies, scripts & metadata
├── tsconfig.json                 # TypeScript compiler configuration
└── README.md                     # Documentation
```

---

## 🚀 Getting Started

Follow these steps to set up and run JTracker on your local machine:

### 1. Prerequisites

Ensure you have the following installed:
- **Node.js**: `v20.x` or higher
- **npm**, **pnpm**, or **yarn**
- **MongoDB**: A running local instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- **Google Cloud Console Credentials**: OAuth Client ID and Secret (for Google Sign-In)

### 2. Clone the Repository

```bash
git clone https://github.com/krisnokumarghosh/jtracker.git
cd jtracker
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Fill in the required environment variables:

```env
# Better Auth Configuration
BETTER_AUTH_SECRET=your_generated_random_secret_here
BETTER_AUTH_URL=http://localhost:3000

# Base URL
BASE_URL=http://localhost:3000

# MongoDB Configuration
MONGO_DB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority
MONGODB_DATABASE_NAME=jtracker

# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

> **Tip:** You can generate a secure random string for `BETTER_AUTH_SECRET` using `openssl rand -base64 32`.

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🔐 Environment Variables

| Variable | Description | Example |
| :--- | :--- | :--- |
| `BETTER_AUTH_SECRET` | Secret key used to encrypt and sign authentication cookies | `a_secure_random_string` |
| `BETTER_AUTH_URL` | Canonical URL of the application for auth redirects | `http://localhost:3000` |
| `BASE_URL` | Base endpoint URL for internal server queries | `http://localhost:3000` |
| `MONGO_DB_URI` | MongoDB connection string (URI) | `mongodb+srv://...` |
| `MONGODB_DATABASE_NAME`| Name of the target MongoDB database | `jtracker` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID from Google Cloud Console | `xxxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | `GOCSPX-xxxx` |

---


## 📜 Available Scripts

In the project root, you can execute:

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts local Next.js development server at `http://localhost:3000` |
| `npm run build` | Builds the optimized production application |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint to check for code quality and style errors |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](https://github.com/krisnokumarghosh/jtracker/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

<p align="center">
  Developed with ❤️ by <a href="https://github.com/krisnokumarghosh">Krisno Kumar Ghosh</a>
</p>

