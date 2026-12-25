# Ubuntufy Frontend (React MVP)

React + TypeScript + Vite + Tailwind v4 port of the Ubuntufy HTML prototypes.
Ubuntufy is a low-bandwidth school-communication platform for South African schools
with three roles: **Teacher**, **Parent** (read-only), and **Admin**.

## Run locally

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Demo sign-in

1. Open `/` → choose **Log in** → pick a portal (Parent / Teacher / Admin).
2. Enter any South African phone number, e.g. `82 123 4567`.
3. Enter the demo OTP: **`123456`** (any 6 digits are accepted).

Role-based test accounts (mock, generated on sign-in):

| Portal | Demo user | Landing route |
|---|---|---|
| Parent | Nomsa Mokoena (guardian of Thabo Mokoena, `STU-88291`) | `/parent` |
| Teacher | Mr. Sipho Ndlovu | `/teacher` |
| Admin | Mrs. N. Khumalo | `/admin` |

Auth is stored in `localStorage` (`ubuntufy_token`, `ubuntufy_user`, `ubuntufy_role`);
the shared HTML prototypes' logout key `ubuntufy_role` is kept for compatibility.
Logout clears only authentication state, shows a confirmation modal, and redirects
to `/portal-selection`.

## Mock data & the teacher → parent flow

There is no backend yet. All data lives behind `src/api/*` and is persisted in
`localStorage` under `ubuntufy_data_*` keys, so changes survive reloads and are shared
across portals on the same browser:

- A teacher marks attendance (`src/api/attendanceApi.ts`), captures a mark
  (`src/api/marksApi.ts`), or posts a note (`src/api/notesApi.ts`).
- The API writes `Student` / `AttendanceRegister` / `Mark` / `Note` updates plus a
  notification and SMS log entry (`src/api/notificationApi.ts`).
- Sign in as the Parent portal to see those updates on the child's dashboard.

To reset demo data, clear `localStorage` keys prefixed with `ubuntufy_data_`.
`src/api/axios.ts` is ready for a real backend via `VITE_API_URL` with token and 401
interceptors.

## Design references

- `../DESIGN_REFERENCE.md` — navy `#001c3b` / `#022448`, gold `#fea619` / `#ffb95f`,
  sparing Ubuntu green `#7ffc97`, Atkinson Hyperlegible Next, pill buttons, rounded cards.
- `../homepage/home.html` — landing page
- `../portalselection.html`, `../phonenumberform.html`, `../otp.html` — auth flow
- `../teacher portal/teacher-dashboard.html` — teacher suite
- `../parent portal/parent-portal.html` — parent portal
- `../admin pages/redesigned/` — 11 authoritative admin screens
- `../HANDOFF_MVP_PROMPT.md` — original MVP scope and conventions

## Routes

- Public: `/`, `/portal-selection`, `/login`, `/verify-otp`, `/unauthorized`
- Teacher: `/teacher`, `/teacher/students`, `/teacher/students/:id`, `/teacher/attendance`,
  `/teacher/marks`, `/teacher/marks/new`, `/teacher/notes`, `/teacher/notes/new`,
  `/teacher/classes`, `/teacher/announcements`, `/teacher/sms-logs`, `/teacher/notifications`
- Parent: `/parent`, `/parent/child`, `/parent/marks`, `/parent/attendance`,
  `/parent/notes`, `/parent/announcements`, `/parent/notifications`
- Admin: `/admin`, `/admin/students`, `/admin/new-student`, `/admin/students/:id/edit`,
  `/admin/teachers`, `/admin/announcements`, `/admin/notifications`, `/admin/sms-logs`,
  `/admin/reports`, `/admin/settings`, `/admin/audit`, `/admin/help`, `/admin/profile`

All authenticated routes are protected by `ProtectedRoute` / role guards.
