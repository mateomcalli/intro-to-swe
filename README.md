# Intro to SWE Project

This project is built with Next.js, React, and TypeScript, organized using an industry-
standard boilerplate format.

---

## Quick Start Guide

### 1. Installation
Before running the app for the first time, install all necessary dependencies by running:
```bash
npm install
```

Then create a `.env` file in the project root with `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, and `SESSION_SECRET` (the app won't start without `SESSION_SECRET`).

### 2. Running the Development Server
Then, you should be able to start the app locally on your computer using the command:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application. As you make and save changes to files, the page will automatically refresh.

---

## Project Architecture and Folder Layout

All of our application code lives inside the **`src/`** directory. We use a **Separation of Concerns** approach, which means every folder has a single, well-defined responsibility.

```text
src/
├── app/                        # Transport & Routing Layer (Pages & API endpoints)
│   ├── (auth)/login/page.tsx   # Combined login and signup screen
│   ├── account/page.tsx        # Account page
│   ├── admin/page.tsx          # Admin dashboard (admins only)
│   ├── admin/stats/page.tsx    # Daily game statistics (admins only)
│   ├── history/page.tsx        # Stats and game history
│   ├── api/                    # API routes: game-results, guess, hint, login, logout,
│   │                           #   multiple-choice, shows, users (each has a route.ts)
│   ├── icon.png                # Site icon
│   ├── layout.tsx              # Root Layout (shared Header, Nav, and page wrapper)
│   ├── page.tsx                # Homepage (/ route): title screen and game
│   └── globals.css             # Global CSS styling
│
├── server/                     # Database Access & Server Logic (Server-Only)
│   ├── db/
│   │   ├── schema/user.ts      # Database schemas
│   │   └── client.ts           # Database connection logic
│   ├── users/                  # User queries: create, get, get all, login
│   ├── game/                   # Game logic: comparing guesses, hints, multiple choice
│   ├── games/                  # Saved game queries
│   └── shows/                  # Show lookups and picking the daily show
│
├── components/                 # UI components (game board, search, stage, results, etc.)
│
├── data/                       # Static data files
│   └── tv_shows.json           # TV show data (title, rating, genres, network, etc.)
│
└── lib/                        # Shared helpers and third-party integrations
    ├── auth.ts                 # Login session helpers
    ├── admin.ts                # Admin access check
    ├── rateLimit.ts            # Rate limiting for sign ups
    ├── getDayOfYear.ts         # Maps today's date to the daily show
    ├── showCovers.ts           # Show posters from the TVmaze API
    └── stage/                  # Pixel art stage drawing
```

---

## Explanation of Each Layer

### 1. `src/app/` — Routing & Transport Layer

- **What it does:** Handles URLs (routing) and receives incoming web requests.
- **Key rule:** Code in `app/` should **not** write raw database logic. Instead, it imports helper functions from `src/server/`.
- **Main Files:**
  - `page.tsx`: The page template rendered when a user navigates to a URL.
  - `route.ts`: API endpoints used if an external service or mobile app needs JSON data.

---

### 2. `src/server/` — Database & Server Layer

- **What it does:** Contains all data schema definitions, database connections, and backend query logic.
- **Key rule:** Files in `server/` include `import 'server-only'` to guarantee that sensitive backend logic and database connections are **never** accidentally sent to the user's web browser.
- **Contents:**
  - **`schema/`**: Defines database tables and TypeScript entities (e.g., `user.ts`).
  - **`client.ts`**: Handles database connection instances.
  - **`users/`**: Database query helpers, one function per file (`getAllUsers.ts`, `getUser.ts`, `createUser.ts`).

---

### 3. `src/components/` — Presentation Layer (UI)

- **What it does:** Visual blocks and interactive controls that make up the screen layout.
- **Structure:** Components live directly in `components/` (no sub-folders).
  - **Generic primitives:** like buttons (`button.tsx`).

---

### 4. `src/data/` — Static Data

- **What it does:** Holds static data files used by the app.
- **Main Files:**
  - `data/tv_shows.json`: TV show records (id, title, IMDb rating, genres, release year, network, seasons, runtime, content rating).

---

### 5. `src/lib/` — Third-Party Services & Adapters

- **What it does:** Configures external services like Authentication providers.
- **Main Files:**
  - `lib/auth.ts`: Authentication session helpers.

---

## Data Flow Example

When a user submits a form on the website, data will flow through the application in the following step-by-step pipeline:

```
[ User Submits Form in Browser ]
              │
              ▼
    1. src/app/(auth)/login/page.tsx (UI page handles signup submission)
              │
              ▼
    2. src/app/api/users/route.ts (API route receives payload)
              │
              ▼
    3. src/server/users/createUser.ts (Database function validates and saves record)
              │
              ▼
    4. src/server/db/client.ts (Database connection completes operation)
```