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
│   ├── (auth)/login/
│   │   └── page.tsx            # Login screen (/login)
│   ├── api/users/route.ts      # REST API route handler
│   ├── users/
│   │   ├── page.tsx            # User Management page (Server Component)
│   │   └── actions.ts          # Server Actions controller (handles user forms)
│   ├── layout.tsx              # Root Layout (shared Header, Nav, and page wrapper)
│   ├── page.tsx                # Homepage (/ route)
│   └── globals.css             # Global CSS styling
│
├── server/                     # Database Access & Server Logic (Server-Only)
│   └── db/
│       ├── schema/user.ts      # Database schemas, with example User schema
│       ├── client.ts           # Database connection logic
│       └── users.ts            # Database query functions ('server-only')
│
├── components/                 # UI components, meant to be reusable across the project
│   ├── ui/
│   │   ├── button.tsx          # Example button component
│   │   └── input.tsx           # Example input text field component
│   └── users/
│       ├── user-list.tsx       # Example UI element for displaying lists of users
│       └── user-form.tsx       # Example UI element for the add-user form
│
├── lib/                        # Third-party integrations and configurations
│   ├── auth.ts                 # Auth helper functions and session interfaces
│   └── env.ts                  # Validates environment variable settings
│
└── utils/                      # Non-Domain Helper Tools
    └── formatters.ts           # Pure formatting utilities (dates, capitalization)
```

---

## Explanation of Each Layer

### 1. `src/app/` — Routing & Transport Layer

- **What it does:** Handles URLs (routing) and receives incoming web requests.
- **Key rule:** Code in `app/` should **not** write raw database logic. Instead, it imports helper functions from `src/server/db/`.
- **Main Files:**
  - `page.tsx`: The page template rendered when a user navigates to a URL.
  - `actions.ts`: Server Actions that receive form inputs submitted from the user interface.
  - `route.ts`: API endpoints used if an external service or mobile app needs JSON data.

---

### 2. `src/server/` — Database & Server Layer

- **What it does:** Contains all data schema definitions, database connections, and backend query logic.
- **Key rule:** Files in `server/` include `import 'server-only'` to guarantee that sensitive backend logic and database connections are **never** accidentally sent to the user's web browser.
- **Contents:**
  - **`schema/`**: Defines database tables and TypeScript entities (e.g., `user.ts`).
  - **`client.ts`**: Handles database connection instances.
  - **`users.ts`**: Database query helpers (e.g., `getAllUsers()`, `createUser()`).

---

### 3. `src/components/` — Presentation Layer (UI)

- **What it does:** Visual blocks and interactive controls that make up the screen layout.
- **Sub-folders:**
  - **`components/ui/`**: Generic, reusable primitives like buttons (`button.tsx`) and text boxes (`input.tsx`).
  - **`components/users/`**: Feature-specific blocks like displaying user lists (`user-list.tsx`) or forms (`user-form.tsx`).

---

### 4. `src/lib/` — Third-Party Services & Adapters

- **What it does:** Configures external services like Authentication providers or environment variables.
- **Main Files:**
  - `lib/auth.ts`: Authentication session helpers.
  - `lib/env.ts`: Safe access to environment variables.

---

### 5. `src/utils/` — Generic Helpers

- **What it does:** Helper functions used across the app that don't depend on business rules.
- **Main Files:**
  - `utils/formatters.ts`: Converts raw data (like timestamps) into user-friendly formatted strings (e.g., `Sep 10, 2026`).

---

## Data Flow Example

When a user submits a form on the website, data will flow through the application in the following step-by-step pipeline:

```
[ User Submits Form in Browser ]
              │
              ▼
    1. src/components/users/user-form.tsx (UI Component captures click)
              │
              ▼
    2. src/app/users/actions.ts (Server Action receives payload)
              │
              ▼
    3. src/server/db/users.ts (Database function validates and saves record)
              │
              ▼
    4. src/server/db/client.ts (Database connection completes operation)
```