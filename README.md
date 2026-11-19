# JTracker — Job Application Tracker

<p align="center">
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="88" height="88" aria-label="JTracker Logo">
    <rect x="0.5" y="0.5" width="159" height="159" rx="36" fill="#0B0B0B" stroke="#2A2A2A"/>
    <rect x="30" y="30" width="28" height="28" rx="7" fill="#6E6E6E"/>
    <rect x="66" y="30" width="28" height="28" rx="7" fill="#A0A0A0"/>
    <rect x="102" y="30" width="28" height="28" rx="7" fill="#6E6E6E"/>
    <rect x="66" y="66" width="28" height="28" rx="7" fill="#C8C8C8"/>
    <rect x="66" y="102" width="28" height="28" rx="7" fill="#FFFFFF"/>
    <rect x="30" y="102" width="28" height="28" rx="7" fill="#FFFFFF"/>
    <rect x="30" y="66" width="28" height="28" rx="7" fill="#1F1F1F"/>
    <rect x="102" y="66" width="28" height="28" rx="7" fill="#1F1F1F"/>
    <rect x="102" y="102" width="28" height="28" rx="7" fill="#1F1F1F"/>
  </svg>
</p>

<p align="center">
  <strong>Track every job you apply to — from first click to final offer.</strong><br/>
  A clean, fast, and AI-powered dashboard built for serious job seekers.
</p>

<p align="center">
  <a href="#-what-is-jtracker">What is JTracker?</a> •
  <a href="#-how-it-works">How It Works</a> •
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-environment-variables">Environment Variables</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4.6-black?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2.8-61dafb?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwind-css" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-Native-47A248?style=flat-square&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Claude_MCP-integrated-orange?style=flat-square" alt="Claude MCP" />
</p>

---

## 💡 What is JTracker?

Job hunting is chaotic. You apply to dozens of companies, lose track of which ones replied, forget interview dates, and have no idea how many applications you've sent this week.

**JTracker solves that.**

It's a personal web dashboard where you log every job application you send — the company name, the role, where you found it, the salary range, the current status, and any notes or follow-up dates. Every piece of information lives in one place, always up to date, always yours.

> Think of it as your job search command centre — part spreadsheet, part calendar, part analytics dashboard, and part AI assistant.

---

## 🔄 How It Works

JTracker gives you **three ways to add and track applications:**

### 1. 📝 Manual Entry (Web Form)
Click **"New Application"** on the Applications page. A modal/drawer pops up where you fill in:
- Company name & job title
- Job posting URL
- Where you found it (LinkedIn, Wellfound, referral, etc.)
- Job type: Remote / On-site / Hybrid
- Job nature: Full-time / Part-time / Internship / Contractual / Unpaid
- Salary range & currency
- Application status
- Application date, follow-up date & time
- Notes

Hit **Save** and it's tracked. You can open it later to edit any field across five dedicated tabs (Job Details, Status, Compensation, Schedule, Notes).

---

### 2. 🤖 AI-Powered Saving with Claude (One-line command)
If you have Claude Desktop installed with MCP configured, saving a job takes one sentence:

> *"Hey Claude, save this job for me: https://wellfound.com/jobs/12345"*

Claude reads the job posting, extracts the company, role, location, salary, and type — and saves it directly to your JTracker account. No form filling needed.

**Setup (one time):**
1. Go to **Settings** → click **Generate MCP URL**.
2. Add the generated URL as an MCP server in your Claude Desktop config.
3. That's it. Claude can now save jobs on your behalf.

---

### 3. 📊 Google Sheets Auto-Sync
Every application Claude saves can also be **automatically written to your Google Sheet** as a new row — so you have a spreadsheet backup alongside the dashboard.

**Setup:**
1. Create a Google Sheet. Add a header row (e.g. `Date | Company | Position | Status | Job URL`).
2. Share it with the service account email shown in JTracker Settings (as Editor).
3. In Settings, paste the sheet URL and the tab name → click **Connect sheet**.
4. Optionally configure which columns to include and in what order.

From now on, every Claude-saved job is logged both in JTracker and in your sheet automatically.

---

## 🗂 What You Can Do (Feature by Feature)

### 📋 Applications List
Your home for all tracked jobs. The list shows every application with:
- Company name, job title, status badge, date applied, work type
- A direct link to the original job posting
- Instant search by company name or position
- Filter by status (`Applied`, `Re-applied`, `Second Phase`, `Third Phase`, `Interview`, `Interview Completed`, `Offered`, `Working`, `Rejected`, `Ghosted`)
- Filter by work arrangement (Remote / On-site / Hybrid)
- Sort by newest or oldest first
- Infinite scroll — no page reloads
- One-click delete with a confirmation dialog

---

### 🔍 Application Details Page
Click any application row to open its full details page. Here you can:

- See a **hero card** showing the company, position, and current status (with a soft colour glow that changes by status)
- Edit all fields across **5 tabs**:
  - **Job Details** — Company, position, URL, source, location, job type & nature
  - **Status** — Application status + a visual progress timeline from Applied → Working
  - **Compensation** — Min/max salary, currency, pay period (disabled for unpaid roles)
  - **Schedule** — Follow-up / interview date & time
  - **Notes** — Free-text notes (recruiter details, prep notes, next steps)
- See a live **Application Overview sidebar** showing all your data at a glance — updates as you type
- **Save** or **Discard** changes with unsaved-change detection
- **Delete** the application with one click

---

### 📊 Dashboard Home
Your analytics snapshot at a glance:
- **5 KPI cards** — Total Applications, Scheduled Interviews, Completed Interviews, Response Rate (%), Rejection Rate (%)
- **Weekly Application Volume chart** — see how many jobs you applied to each day over the last 7 days
- **Application Calendar** — a mini calendar showing which dates have applications or follow-ups, with coloured markers

---

### ⚙️ Settings
- **Claude MCP** — Generate or revoke your personal MCP token & endpoint URL
- **Google Sheets** — Connect your sheet, configure which columns to sync and in what order

---

## ✨ Feature Summary

| Feature | Description |
| :--- | :--- |
| **Application tracking** | Log and manage every job you apply to |
| **10 status stages** | Applied → Re-applied → 2nd/3rd Phase → Interview → Offered → Working → Rejected → Ghosted |
| **Detailed fields** | URL, salary, type, nature, source, notes, dates, times |
| **Details page with tabs** | Edit all fields, view progress timeline, overview sidebar |
| **Search & filter** | Search by name/role, filter by status/type, sort by date |
| **Dashboard analytics** | KPI cards, weekly chart, application calendar |
| **Claude AI saving** | Tell Claude to save a job and it does it automatically |
| **Google Sheets sync** | Auto-append to your spreadsheet when Claude saves a job |
| **Configurable columns** | Choose which fields go to your Sheet and in what order |
| **Custom 404 page** | Friendly error page for invalid routes |
| **Skeleton loaders** | Instant feedback during server data loading |
| **Google sign-in** | One-click authentication via Google OAuth |
| **Data isolation** | Your data is only ever visible to you |

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [Next.js 16.4.6](https://nextjs.org/) — App Router + Server Components |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) |
| **Frontend** | [React 19](https://react.dev/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) |
| **UI Components** | [HeroUI 3](https://heroui.com/) — DatePicker, Select, TimeField |
| **Icons** | [Gravity UI Icons](https://gravity-ui.com/icons) + [React Icons](https://react-icons.github.io/react-icons/) |
| **Database** | [MongoDB 7](https://www.mongodb.com/) — Native Node.js driver |
| **Auth** | [Better Auth 1.7](https://www.better-auth.com/) — Google OAuth + credentials |
| **AI / MCP** | [Claude MCP](https://modelcontextprotocol.io/) via `mcp-handler` |
| **Sheet Sync** | [Google Sheets API](https://developers.google.com/sheets/api) via `googleapis` |
| **Charts** | [Recharts 3](https://recharts.org/) |
| **Animations** | [GSAP 3](https://greensock.com/gsap/) |
| **Validation** | [Zod 4](https://zod.dev/) |

---

## 📁 Folder Structure

```text
jtracker/
├── public/                         # Static assets (SVGs)
├── src/
│   ├── app/
│   │   ├── icon.svg                # JT pixel-art logo (browser tab icon)
│   │   ├── (dash)/dashboard/
│   │   │   ├── applications/
│   │   │   │   ├── [id]/page.tsx   # Application details page
│   │   │   │   ├── loading.tsx     # Skeleton loader
│   │   │   │   └── page.tsx        # Applications list page
│   │   │   ├── home/
│   │   │   │   ├── loading.tsx
│   │   │   │   └── page.tsx        # Dashboard (stats, chart, calendar)
│   │   │   ├── settings/
│   │   │   │   ├── loading.tsx
│   │   │   │   └── page.tsx        # Claude MCP + Google Sheets config
│   │   │   └── layout.tsx          # Sidebar + navbar shell
│   │   ├── (home)/
│   │   │   ├── login/page.tsx      # Auth page
│   │   │   └── page.tsx            # Landing page
│   │   ├── api/
│   │   │   ├── applications/
│   │   │   │   ├── [id]/route.ts   # GET / PATCH / DELETE
│   │   │   │   └── route.ts        # GET (list) / POST (create)
│   │   │   ├── auth/[...all]/      # Better Auth handler
│   │   │   └── mcp/route.ts        # Claude MCP server endpoint
│   │   ├── not-found.tsx
│   │   ├── globals.css
│   │   └── layout.tsx
│   │
│   ├── components/
│   │   ├── common/NotFoundBackButton.tsx
│   │   ├── dashboard/
│   │   │   ├── ApplicationCalender.tsx       # Calendar view
│   │   │   ├── ApplicationDetails.tsx        # Tabbed detail form + sidebar
│   │   │   ├── ApplicationDetailsClient.tsx  # Client wrapper
│   │   │   ├── ApplicationsView.tsx          # List, search, filter, pagination
│   │   │   ├── ClaudeIntegration.tsx         # MCP + Sheets settings UI
│   │   │   ├── DashboardNav.tsx
│   │   │   ├── DashboardSidebar.tsx
│   │   │   ├── DashboardStats.tsx            # KPI cards
│   │   │   ├── NewApplicationModal.tsx       # Add application modal / drawer
│   │   │   ├── StatusBadge.tsx               # Reusable status pill
│   │   │   └── WeeklyApplicationChart.tsx    # Weekly chart
│   │   ├── home/
│   │   │   ├── Footer.tsx
│   │   │   ├── Hero.tsx
│   │   │   └── Navbar.tsx
│   │   ├── logo.tsx                          # JT logo (dark)
│   │   └── logoLight.tsx                     # JT logo (light)
│   │
│   ├── lib/
│   │   ├── actions/
│   │   │   ├── applications.ts   # create, update, delete server actions
│   │   │   └── mcp.ts            # MCP token + sheet server actions
│   │   ├── api/application.ts    # getApplications, getApplication
│   │   ├── constants/
│   │   │   ├── applicationOptions.ts
│   │   │   └── sheetColumns.ts
│   │   ├── core/
│   │   │   ├── server.ts         # serverFetch, serverMutation
│   │   │   └── session.ts        # getUserSession
│   │   ├── dataInterfase/application.ts
│   │   ├── db/
│   │   │   ├── applications.ts
│   │   │   ├── mcpSettings.ts
│   │   │   └── mongodb.ts
│   │   ├── mcp/
│   │   │   ├── appendToSheet.ts
│   │   │   ├── saveApplication.ts
│   │   │   └── syncApplicationToSheet.ts
│   │   ├── utils/
│   │   │   ├── ApplicationInputs.tsx # Reusable form input fields & design tokens
│   │   │   ├── ApplicationStats.ts
│   │   │   ├── DeleteAlert.tsx
│   │   │   ├── formatters.ts
│   │   │   └── GetUserName.ts
│   │   ├── auth.ts
│   │   ├── auth-client.ts
│   │   ├── robo.tsx
│   │   └── toasts.tsx
│   └── proxy.ts                  # Route protection middleware
│
├── .env
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `v20+`
- **pnpm** (recommended)
- **MongoDB** — [Atlas](https://www.mongodb.com/atlas) free tier works fine
- **Google Cloud Console** — OAuth credentials for user sign-in
- **Google Service Account** — only needed for Sheets sync (optional)

### 1. Clone & Install

```bash
git clone https://github.com/krisnokumarghosh/jtracker.git
cd jtracker
pnpm install
```

### 2. Create `.env`

```env
# App
BETTER_AUTH_SECRET=        # generate with: openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
BASE_URL=http://localhost:3000

# MongoDB
MONGO_DB_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/
MONGODB_DATABASE_NAME=jtracker

# Google OAuth (user sign-in)
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret

# Google Service Account (Sheets sync — optional)
GOOGLE_CLIENT_EMAIL=robot@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 3. Run

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000), sign in with Google, and start tracking.

---

## 🔐 Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `BETTER_AUTH_SECRET` | ✅ | Encrypts session cookies |
| `BETTER_AUTH_URL` | ✅ | App canonical URL for auth redirects |
| `BASE_URL` | ✅ | Used for internal server-to-server fetches |
| `MONGO_DB_URI` | ✅ | MongoDB connection string |
| `MONGODB_DATABASE_NAME` | ✅ | Database name (e.g. `jtracker`) |
| `GOOGLE_CLIENT_ID` | ✅ | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | ✅ | Google OAuth Client Secret |
| `GOOGLE_CLIENT_EMAIL` | ☑️ Optional | Service account email for Sheets sync |
| `GOOGLE_PRIVATE_KEY` | ☑️ Optional | Service account private key for Sheets sync |

---

## 📜 Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start local dev server at `http://localhost:3000` |
| `pnpm build` | Build for production |
| `pnpm start` | Run production server |
| `pnpm lint` | Run ESLint |

---

## 🗺 Pages at a Glance

| URL | What you see |
| :--- | :--- |
| `/` | Landing page |
| `/login` | Sign in with Google |
| `/dashboard/home` | Analytics: stats cards, weekly chart, calendar |
| `/dashboard/applications` | All your tracked applications |
| `/dashboard/applications/[id]` | Edit details of one application |
| `/dashboard/settings` | Claude MCP setup + Google Sheets config |

---

## 🤝 Contributing

Issues and PRs are welcome. Check the [issues page](https://github.com/krisnokumarghosh/jtracker/issues).

1. Fork → `git checkout -b feature/my-feature`
2. Commit → `git commit -m 'Add my feature'`
3. Push → `git push origin feature/my-feature`
4. Open a Pull Request


<p align="center">
  Built with ❤️ by <a href="https://github.com/krisnokumarghosh">Krisno Kumar Ghosh</a>
</p>
