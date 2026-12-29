# ClassMate Pro

A full-stack academic platform built for Leading University students to keep coursework, past exam papers, study resources, campus forms, and developer tools in one place.

This is a complete Next.js App Router and MongoDB rebuild of the original ClassMate project, featuring server-side authentication, protected API routes, pure vector PDF exports, and a unified Electric Blue interface.

## Features

- **Question Bank (`/previous-questions`, `/submit-question`)**: Filter admin-approved past exam papers by course code, title, department, semester, and year, or upload new PDFs via Cloudinary with LU Bi-Semester and Tri-Semester support.
- **Study Materials (`/study-materials`)**: Searchable library of curated PDFs, lecture videos, and reference links with Grid/List views and quick link sharing.
- **StudyMate AI (`/chatbot`)**: Academic Q&A assistant powered by Google Gemini (`gemini-3.8-flash`) through `/api/ai/chat`, complete with a slide-over multi-session history drawer.
- **Online Compiler (`/compiler`)**: Browser-based CodeMirror IDE supporting Python 3.14, C/C++ (GCC 14), Java (JDK 17), JavaScript (Node 22), and live HTML/CSS/JS preview via `/api/compiler/run` (Judge0 CE).
- **Academic PDF Tools**:
  - **Front Page Generator (`/front-page`)**: Individual and group assignment cover pages exported as crisp A4 vector PDFs.
  - **Makeup Exam Form (`/makeup-exam`)**: Official LU makeup exam application and auto-synced admit card vector PDF generator with dynamic department and semester selection.
- **CGPA Calculator (`/cgpa`)**: Interactive semester-wise and cumulative GPA planner with persistent `localStorage` state and inline grade simulation.
- **Club Registration (`/club-registration`)**: Student club application form for 16+ Leading University clubs with EmailJS notifications and MongoDB persistence.
- **Admin Panel (`/admin`, `/admin/approvals`, `/admin/resources`)**: Role-protected dashboard with bulk question approvals, resource management, and notice drafting.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19
- **Styling**: Tailwind CSS v4
- **Database & Auth**: MongoDB, NextAuth.js (Credentials + optional Google OAuth), `bcryptjs`
- **AI & Compiler**: Google Gemini Interactions API, Judge0 CE (RapidAPI)
- **File Storage & Email**: Cloudinary, EmailJS
- **PDF & Editor**: Pure Vector `jsPDF`, CodeMirror 5
- **Notifications**: `sweetalert2`, `sonner`

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/SiratimMChy/classmate-pro.git
   cd classmate-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```
   Required variables include `MONGODB_URI`, `MONGODB_DB`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, plus your Cloudinary, Gemini, RapidAPI, and EmailJS keys.

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Production build**
   ```bash
   npm run build
   npm start
   ```

## Software Architecture

ClassMate Pro follows a layered Next.js App Router architecture that separates client UI views from server-side business logic, database access, and third-party API calls:

```mermaid
flowchart TB
    subgraph Client["Client Layer (Browser)"]
        Views["Page Views (src/views)"]
        UI["Shared UI (Navbar, Footer, SiteShell)"]
        PDF["Pure Vector PDF (jsPDF)"]
    end

    subgraph Server["Next.js 16 App Router (Server)"]
        Pages["App Routes (src/app)"]
        Actions["Server Actions (src/actions/server)"]
        API["API Proxy Routes (src/app/api)"]
    end

    subgraph Data["Data and Auth Layer"]
        Mongo[("MongoDB (dbConnect)")]
        Auth["NextAuth.js (JWT + Bcrypt)"]
    end

    subgraph External["External Services"]
        Gemini["Google Gemini API"]
        Judge0["Judge0 CE (RapidAPI)"]
        Cloud["Cloudinary and EmailJS"]
    end

    Views --> Pages
    UI --> Views
    Views --> PDF
    Views --> Actions
    Views --> API
    Pages --> Actions
    Actions --> Mongo
    Actions --> Auth
    API --> Auth
    API --> Gemini
    API --> Judge0
    Views --> Cloud
```

- **Presentation Layer (`src/views/`, `src/components/`)**: Client components handle interactive forms, CodeMirror IDE state, `localStorage` persistence (CGPA planner and AI chat history), and pure vector PDF generation via `jsPDF`.
- **Server Actions (`src/actions/server/`)**: Database mutations and queries for authentication (`auth.js`), question submissions and approvals (`questions.js`), study resources (`resources.js`), and dashboard metrics (`admin.js`) run strictly on the server.
- **API Proxy Routes (`src/app/api/`)**: Sensitive keys (`GEMINI_API_KEY`, `RAPIDAPI_KEY`) stay on the server behind `/api/ai/chat` and `/api/compiler/run`, while `/api/auth/[...nextauth]` manages JWT sessions and role-based access (`student` vs `admin`).
- **Data Layer (`src/lib/`)**: `dbConnect.js` manages cached MongoDB connections across server actions and route handlers, and `authOptions.js` configures Credentials and optional Google OAuth providers.

## Project & File Structure

```text
classmate-pro/
├── public/                        # Static images, campus videos, and club media
├── .env.example                   # Environment variable template
├── next.config.mjs                # Next.js configuration
├── package.json                   # Project scripts and dependencies
└── src/
    ├── actions/server/            # Server Actions
    │   ├── admin.js               # Admin dashboard stats and notices
    │   ├── auth.js                # User registration and password reset
    │   ├── questions.js           # Question bank CRUD and approval workflow
    │   └── resources.js           # Study material management
    ├── app/                       # Next.js App Router
    │   ├── admin/                 # Protected admin routes (/admin, /approvals, /resources)
    │   ├── api/                   # Server API routes
    │   │   ├── ai/chat/route.js   # Google Gemini Interactions API proxy
    │   │   ├── auth/[...nextauth]/route.js
    │   │   ├── club-register/route.js
    │   │   ├── compiler/run/route.js  # Judge0 CE RapidAPI proxy
    │   │   └── contact/route.js
    │   ├── cgpa/page.jsx
    │   ├── chatbot/page.jsx
    │   ├── club-registration/page.jsx
    │   ├── compiler/page.jsx
    │   ├── forgot-password/page.jsx
    │   ├── front-page/page.jsx
    │   ├── login/page.jsx
    │   ├── makeup-exam/page.jsx
    │   ├── previous-questions/page.jsx
    │   ├── register/page.jsx
    │   ├── study-materials/page.jsx
    │   ├── submit-question/page.jsx
    │   ├── globals.css
    │   ├── layout.jsx
    │   ├── not-found.jsx
    │   └── page.jsx
    ├── components/                # Shared UI and layout components
    │   ├── layouts/SiteShell.jsx
    │   ├── providers/NextAuthProvider.jsx
    │   ├── AdminLayout.jsx
    │   ├── Footer.jsx
    │   ├── Navbar.jsx
    │   ├── PageHero.jsx
    │   └── ProtectedRoute.jsx
    ├── config/env.js              # Public client environment variables
    ├── context/AuthContext.jsx    # NextAuth session wrapper
    ├── hooks/useDocumentTitle.js  # Per-page document title hook
    ├── lib/                       # Core server utilities
    │   ├── authOptions.js
    │   └── dbConnect.js
    ├── utils/                     # Client helpers
    │   ├── alerts.js
    │   ├── cloudinary.js
    │   └── pdfExport.js           # Pure vector A4 PDF generator
    └── views/                     # Page-level client view components
        ├── AdminApprovePage.jsx
        ├── AdminDashboardPage.jsx
        ├── AdminResourcesPage.jsx
        ├── AiChatbotPage.jsx
        ├── CgpaCalculatorPage.jsx
        ├── ClubRegistrationPage.jsx
        ├── CompilerPage.jsx
        ├── ForgotPasswordPage.jsx
        ├── FrontPageGeneratorPage.jsx
        ├── HomePage.jsx
        ├── LoginPage.jsx
        ├── MakeupExamPage.jsx
        ├── NotFoundPage.jsx
        ├── PreviousQuestionsPage.jsx
        ├── RegisterPage.jsx
        ├── StudyMaterialsPage.jsx
        └── SubmitQuestionPage.jsx
```

## Author

Designed and developed by **Siratim Mustakim Chowdhury** ([@SiratimMChy](https://github.com/SiratimMChy)).
