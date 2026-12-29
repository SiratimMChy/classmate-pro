# ClassMate Pro

A full-stack academic platform built for Leading University students to keep coursework, past exam papers, study resources, campus forms, and developer tools in one place.

This is a complete Next.js App Router and MongoDB rebuild of the original ClassMate project, with server-side authentication, protected API routes, and a redesigned Electric Blue interface.

## Features

- **Question Bank (`/previous-questions`, `/submit-question`)**: Filter approved past exam papers by course code, title, department, semester, and year, or upload new PDFs via Cloudinary for admin review.
- **Study Materials (`/study-materials`)**: Searchable library of curated PDFs, lecture videos, and reference links.
- **StudyMate AI (`/chatbot`)**: Academic Q&A assistant powered by Google Gemini (`gemini-3.8-flash`) through a server-side `/api/ai/chat` route.
- **Online Compiler (`/compiler`)**: Browser-based CodeMirror IDE supporting Python, C, C++, Java, JavaScript, and live HTML/CSS/JS preview via `/api/compiler/run` (Judge0 CE).
- **Academic PDF Tools**:
  - **Front Page Generator (`/front-page`)**: Individual and group assignment cover pages exported to A4 PDF.
  - **Makeup Exam Form (`/makeup-exam`)**: Application and auto-synced admit card PDF generator.
  - **Venue Permission (`/permission`)**: Gallery, room, and booth request letters.
- **CGPA Calculator (`/cgpa`)**: Semester-wise and cumulative GPA planner.
- **Club Registration (`/club-registration`)**: Student club application form with EmailJS notifications and MongoDB persistence.
- **Admin Panel (`/admin`, `/admin/approvals`, `/admin/resources`)**: Role-protected dashboard for approving/rejecting submitted questions, managing study resources, and drafting notices.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19
- **Styling**: Tailwind CSS v4
- **Database & Auth**: MongoDB, NextAuth.js (Credentials + optional Google OAuth), `bcryptjs`
- **File Storage & Email**: Cloudinary, EmailJS
- **PDF & Editor**: `jspdf`, `html2canvas`, CodeMirror 5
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

## Project Structure

```text
src/
├── actions/server/   # Server Actions for auth, questions, resources, and admin stats
├── app/              # Next.js App Router pages and /api routes
├── components/       # Shared UI components (Navbar, Footer, AdminLayout, SiteShell)
├── config/           # Client-safe public environment config
├── context/          # AuthContext wrapping NextAuth session
├── hooks/            # Custom React hooks
├── lib/              # MongoDB connection helper and NextAuth configuration
├── utils/            # Alerts, Cloudinary upload, and PDF export helpers
└── views/            # Client view components for each route
```

## Author

Designed and developed by **Siratim Mustakim** ([@SiratimMChy](https://github.com/SiratimMChy)).
