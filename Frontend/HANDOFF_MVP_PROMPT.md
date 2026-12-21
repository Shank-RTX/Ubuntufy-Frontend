# Ubuntufy Frontend - MVP Handoff Prompt

You are taking over the Ubuntufy school-communication frontend. Your goal is to take this project from an empty scaffold to a working MVP that covers the **foundation only** (auth + role routing + teacher core + parent read-only). Do not attempt to build every screen.

---

## 1. Project Overview

Ubuntufy is a school communication platform with three roles:

- **Teachers** - take attendance, record marks, write notes/observations, send announcements.
- **Parents** - view their child's attendance, marks, teacher notes, and school announcements.
- **Admins** - manage students, users, and notification logs.

The product is for South African schools (phone/OTP auth, SMS notifications, low-bandwidth friendly).

---

## 2. Repository Layout

Working root: `C:\Users\tshia\Downloads\Coding\Ubuntufy\Frontend`

```
Frontend/
├── HANDOFF_MVP_PROMPT.md          <- this file
├── package.json                   <- WRONG LOCATION (has app deps, see Blockers)
├── package-lock.json
├── node_modules/                  <- deps installed here, not in ubuntufy/
│
├── *.html                         <- standalone design mocks (the real design work)
│   ├── stichdemo.html             <- public landing page (newest, authoritative)
│   ├── lma.html                   <- public landing page (older, simpler)
│   ├── portalselection.html       <- Parent / Teacher / Admin chooser
│   ├── phonenumberform.html       <- phone entry -> OTP request
│   ├── otp.html                   <- 6-digit OTP verification
│   ├── teacher portal/            <- teacher app folder
│   │   ├── teacher-dashboard.html <- CANONICAL desktop teacher app
│   │   └── teacher-portal-mobile.html <- phone-first teacher app
│   ├── dash.html                  <- teacher app (older duplicate)
│   ├── parent portal/             <- parent app folder
│   │   ├── parent-portal.html     <- canonical parent desktop app
│   │   ├── parent-portal-mobile.html <- parent mobile app
│   │   ├── desktoppd.html, mobileparentdashboard.html, parentsdashhboard.html
│   └── justfortesting.html        <- parent mobile variant with FAB
│
├── java/                          <- backend placeholder (EMPTY, only HelloWorld)
│   └── lik.java
│
└── ubuntufy/                      <- React application (Vite + React 19 + TS)
    ├── package.json               <- only react/react-dom (MISSING app deps)
    ├── vite.config.ts             <- imports @tailwindcss/vite plugin
    ├── index.html                 <- loads Atkinson Hyperlegible font
    ├── tsconfig*.json
    ├── eslint.config.js
    ├── setup.sh                   <- created the empty file tree
    ├── check.sh                   <- verifies file existence (all pass)
    ├── README.md                  <- default Vite template README (ignore)
    │
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    │
    └── src/
        ├── App.tsx                <- ONLY 7 lines, renders the word "Ubuntufy"
        ├── main.tsx               <- default Vite mount
        ├── index.css              <- `@import "tailwindcss";` + body font
        │
        ├── api/                   <- ALL 0 BYTES
        │   ├── axios.ts
        │   ├── authApi.ts
        │   ├── studentApi.ts
        │   ├── marksApi.ts
        │   ├── attendanceApi.ts
        │   ├── notesApi.ts
        │   └── notificationApi.ts
        │
        ├── components/            <- ALL 0 BYTES
        │   ├── common/            Button, Input, Modal, Loader, EmptyState,
        │   │                      ErrorState, PageHeader, ProtectedRoute
        │   ├── layout/            Navbar, Sidebar, TeacherSidebar,
        │   │                      ParentSidebar, AdminSidebar,
        │   │                      DashboardLayout, PublicLayout
        │   ├── auth/              PhoneInputForm, OTPForm, AuthGuard
        │   ├── students/          StudentCard, StudentTable, StudentProfile,
        │   │                      StudentAttendance, StudentMarks, StudentNotes
        │   ├── attendance/        AttendanceGrid, AttendanceRow,
        │   │                      AttendanceCalendar, AttendanceStatusBadge
        │   ├── marks/             MarksTable, MarkForm, MarkCard, PerformanceChart
        │   ├── notes/             NoteForm, NotesFeed, NoteCard, CategoryBadge
        │   └── dashboard/         StatsCard, QuickActions, RecentActivity,
        │                          NotificationPanel
        │
        ├── contexts/              AuthContext, ThemeContext (0 bytes)
        ├── hooks/                 useAuth, useStudents, useMarks,
        │                          useAttendance, useNotes (0 bytes)
        ├── layouts/               AuthLayout, TeacherLayout, ParentLayout,
        │                          AdminLayout (0 bytes)
        │
        ├── pages/                 <- ALL 0 BYTES
        │   ├── public/            Home, Login, VerifyOTP,
        │   │                      Unauthorized, NotFound
        │   ├── teacher/           TeacherDashboard, Students, StudentDetails,
        │   │                      Attendance, Marks, NewMark, Notes, NewNote
        │   ├── parent/            ParentDashboard, ChildSummary, Notifications
        │   └── admin/             AdminDashboard, ManageStudents, NewStudent,
        │                          EditStudent, NotificationLogs
        │
        ├── routes/                AppRoutes, TeacherRoutes,
        │                          ParentRoutes, AdminRoutes (ALL 0 BYTES)
        │
        ├── services/              authService, tokenService,
        │                          timezoneService (0 bytes)
        │
        ├── types/                 auth.types, student.types, marks.types,
        │                          attendance.types, notes.types, api.types (0 bytes)
        │
        └── utils/                 constants, formatDate, validatePhone,
                                   roleHelpers, toastMessages (0 bytes)
```

---

## 3. Current State (Honest Assessment)

**Nothing is implemented.** The React app renders one word. Every file created by `setup.sh` is 0 bytes. There are no routes, no auth, no layouts, no components, no API calls, no types.

The **only real work completed is the HTML design mocks** at the repo root. They are standalone, self-contained prototypes with inline CSS/JS and dummy data. They are the source of truth for look, feel, and behavior.

There is **no backend**. `java/lik.java` is a HelloWorld class.

There is **no git repository**.

---

## 4. Design Coverage Matrix

| Screen | Design mock | React file | Status |
|---|---|---|---|
| Landing page | `stichdemo.html` / `lma.html` | `pages/public/Home.tsx` | Empty |
| Portal selection | `portalselection.html` | none | **Missing file** |
| Phone login | `phonenumberform.html` | `pages/public/Login.tsx` | Empty |
| OTP verification | `otp.html` | `pages/public/VerifyOTP.tsx` | Empty |
| Teacher dashboard | `teacher portal/teacher-dashboard.html` | `pages/teacher/TeacherDashboard.tsx` | Empty |
| Teacher students | `teacher portal/teacher-dashboard.html` (view-students) | `pages/teacher/Students.tsx` | Empty |
| Teacher student details | `teacher portal/teacher-dashboard.html` (student drawer) | `pages/teacher/StudentDetails.tsx` | Empty |
| Teacher attendance | `teacher portal/teacher-dashboard.html` (view-attendance) | `pages/teacher/Attendance.tsx` | Empty |
| Teacher marks | `teacher portal/teacher-dashboard.html` (view-marks) | `pages/teacher/Marks.tsx` | Empty |
| Teacher new mark | `teacher portal/teacher-dashboard.html` (modal) | `pages/teacher/NewMark.tsx` | Empty |
| Teacher notes | `teacher portal/teacher-dashboard.html` (view-notes) | `pages/teacher/Notes.tsx` | Empty |
| Teacher new note | `teacher portal/teacher-dashboard.html` (modal) | `pages/teacher/NewNote.tsx` | Empty |
| Teacher classes | `teacher portal/teacher-dashboard.html` (view-classes) | none | **Missing file** |
| Teacher announcements | `teacher portal/teacher-dashboard.html` (view-announcements) | none | **Missing file** |
| Parent overview | `parentsdashhboard.html`, `desktoppd.html` | `pages/parent/ParentDashboard.tsx` | Empty |
| Parent child summary | `parentsdashhboard.html` | `pages/parent/ChildSummary.tsx` | Empty |
| Parent marks screen | `mobileparentdashboard.html` (marks-screen) | none | **Missing (tab/route)** |
| Parent attendance screen | `mobileparentdashboard.html` (attendance-screen) | none | **Missing (tab/route)** |
| Parent news/announcements | `mobileparentdashboard.html` (announcements-screen) | `pages/parent/Notifications.tsx` | Empty |
| Parent edit student data | `mobileparentdashboard.html` (edit-overlay) | none | **Missing** |
| Admin dashboard | none | `pages/admin/AdminDashboard.tsx` | Undesigned + empty |
| Admin manage students | none | `pages/admin/ManageStudents.tsx` | Undesigned + empty |
| Admin new/edit student | none | `pages/admin/NewStudent.tsx`, `EditStudent.tsx` | Undesigned + empty |
| Admin notification logs | none | `pages/admin/NotificationLogs.tsx` | Undesigned + empty |

Authoritative designs to follow: `teacher portal/teacher-dashboard.html`, `stichdemo.html`, `desktoppd.html` + `mobileparentdashboard.html`, `portalselection.html`, `phonenumberform.html`, `otp.html`. Ignore `dash.html`, `lma.html`, and `justfortesting.html` where they conflict (older duplicates).

Admin has **no design mock at all** - derive its UI from the teacher students table style.

---

## 5. Known Blockers (fix before writing features)

1. **Dependencies are in the wrong package.**
   - `Frontend/package.json` contains: `axios`, `clsx`, `dayjs`, `react-hot-toast`, `react-router-dom`, `@tailwindcss/vite`, `tailwindcss`.
   - `Frontend/ubuntufy/package.json` contains only `react` and `react-dom`.
   - `ubuntufy/vite.config.ts` already imports `@tailwindcss/vite` and `src/index.css` already uses Tailwind, so the app cannot build correctly as-is.
   - Fix: move/copy the app dependencies into `ubuntufy/package.json`, run `npm install` inside `ubuntufy/`, and remove the duplicate root `package.json` / root `node_modules` to avoid two dependency trees.

2. **No backend.** Build against mock data behind the `src/api/*` modules (e.g. a single `mockData.ts` + a fake async layer). Keep the function signatures the same so real HTTP can replace the mock later without touching pages.

3. **No state/auth infra.** Tokens, role, and current user must live in `AuthContext` + `tokenService` (localStorage). Nothing exists yet.

---

## 6. MVP Scope

Build the foundation. Ship a demo where you can log in, land on the correct role dashboard, and exercise the core teacher-to-parent data flow.

### Phase 0 - Unblock (0.5 day)
- Fix dependencies (Blockers #1).
- Set up design tokens in `index.css` from the HTML mocks (colors, font, spacing).
- Add `BrowserRouter` in `main.tsx`; mount `AppRoutes`.
- Add providers: `AuthContext`, `ThemeContext`, toast host (`react-hot-toast`).
- Common primitives: `Button`, `Input`, `Modal`, `Loader`, `EmptyState`, `ErrorState`, `PageHeader`.

### Phase 1 - Auth and role routing (1-2 days)
- `Home` (public landing, from `stichdemo.html`).
- New `PortalSelection` page (Parent / Teacher / Admin) from `portalselection.html`.
- `Login` phone form from `phonenumberform.html`.
- `VerifyOTP` from `otp.html` (mock OTP, e.g. accept `123456` or any 6 digits in dev).
- `AuthContext`, `useAuth`, `tokenService`, `roleHelpers`.
- `ProtectedRoute` + `AuthGuard`.
- Layouts: Public, Teacher, Parent, Admin with matching sidebars/navbars.
- `Unauthorized` and `NotFound`.
- Role-based redirect after login.
- Shared HTML prototype logout lives in `Frontend/shared-logout.js`; it only clears `ubuntufy_role` and redirects to `portalselection.html`.
- In React, logout must invalidate the real authentication session, clear authentication state, redirect to login, and keep authenticated routes protected.

### Phase 2 - Teacher core (2-3 days)
- `TeacherDashboard` (stat cards, recent activity, quick actions) from `teacher portal/teacher-dashboard.html`.
- `Students` list -> `StudentDetails` (profile, attendance, marks, notes) from the student drawer.
- `Attendance` grid: list students, mark Present/Absent/Late, summary counters, submit.
- `Marks` list + `NewMark` form (subject, task, score, term).
- `Notes` feed + `NewNote` form (student, category: General/Academic/Behavioural/Wellbeing, body).
- Wire everything through `src/api/*` (mock implementation first).

### Phase 3 - Parent read-only (1-2 days)
- `ParentDashboard` / `ChildSummary` with overview: performance, teacher notes, attendance rate, recent marks, announcements.
- Add tabs or nested routes for **Marks**, **Attendance**, **Notifications**, reusing teacher components.
- Mobile-first responsive layout from `mobileparentdashboard.html`.
- Read-only: no editing except optionally the student-data overlay (deferrable).

### Phase 4 - Admin minimal (1 day)
- `AdminDashboard` (summary stats).
- `ManageStudents` table + `NewStudent` + `EditStudent` forms.
- `NotificationLogs` (simple table).
- No mockup exists; match the teacher Students table visual style.

### MVP Definition of Done
A user can log in via phone/OTP, be routed to the correct role dashboard, and:
- a teacher can take attendance, add a mark, and add a note, and
- a parent can see that attendance, mark, and note reflected on their dashboard.

Data may come from the mock layer for this milestone.

---

## 7. Explicitly OUT of Scope for MVP

Do not build these yet (designs exist but they are not foundation):

- Teacher `Classes` view (`view-classes`)
- Teacher `Announcements` composer, SMS preview, scheduling
- Teacher activity feed page
- Attendance calendar view, performance charts
- Parent edit-student-data overlay
- Admin full user management / roles / reports
- Notification logs detail view, exports, pagination, advanced search
- Ubuntu AI assistant, settings/help pages
- Real SMS/OTP integration
- Timezone service, scheduling

---

## 8. Conventions to Follow

- **TypeScript strict** (tsconfig already strict). No `any` unless unavoidable.
- **React 19 function components** only. No class components.
- **Routing:** `react-router-dom` v7 (`BrowserRouter`, `Routes`, `Route`, `Navigate`, `Outlet`).
- **Styling:** Tailwind v4 (already imported). Match the HTML mocks' colors and spacing; do not invent a new design system.
- **Font:** Atkinson Hyperlegible is loaded in `ubuntufy/index.html` and set in `index.css`.
- **State:** Context + hooks. No Redux/Zustand (not installed).
- **HTTP:** `axios` via a shared instance in `src/api/axios.ts` with interceptors for token + 401 handling.
- **Toasts:** `react-hot-toast`.
- **Dates:** `dayjs`.
- **Class names:** `clsx`.
- **File naming:** PascalCase for components/pages, camelCase for hooks/services/utils, `.types.ts` for types.
- **No comments** unless explaining non-obvious logic.
- Do not add libraries that are not already in `package.json` without justification.

---

## 9. Deliverables

1. Working `npm run dev` with no TypeScript or ESLint errors.
2. `npm run build` passes.
3. All Phase 0-4 pages implemented and reachable by routes.
4. Auth guard prevents unauthenticated access; role guard prevents cross-role access.
5. Mock data layer isolates all data so a real backend can be swapped in.
6. Short README update in `ubuntufy/README.md` explaining how to run, the mock OTP, test accounts per role, and which designs each page is based on.

---

## 10. Suggested First Commit Sequence

1. Fix dependencies + Tailwind + router shell (Phase 0).
2. Auth context, token service, layouts, public pages (Phase 1).
3. Teacher pages + mock API (Phase 2).
4. Parent pages (Phase 3).
5. Admin pages (Phase 4).
6. README + cleanup of duplicate root `package.json` and stale mocks note.
