# Ubuntufy Admin — Redesigned Mocks (React-port ready)

These 11 files are the authoritative redesigned admin screens. They replace everything in `../old mocs/`.

Each HTML file is **self-contained** (one inline `<style>` block, one inline `<script>` block, no local CSS/JS dependencies) and links to sibling pages by flat filename, so each one can be ported to a React component/page one at a time.

## Page map

| File | Route | React target (`Frontend/ubuntufy/src/pages/admin/`) |
|---|---|---|
| `dashboard.html` | `/admin` | `AdminDashboard.tsx` |
| `students.html` | `/admin/students` | `ManageStudents.tsx`, `NewStudent.tsx`, `EditStudent.tsx` |
| `teachers.html` | `/admin/teachers` | `AdminTeachers.tsx` |
| `announcements.html` | `/admin/announcements` | `AdminAnnouncements.tsx` |
| `notifications.html` | `/admin/notifications` | `NotificationLogs.tsx` |
| `sms-logs.html` | `/admin/sms-logs` | `AdminSmsLogs.tsx` |
| `reports-exports.html` | `/admin/reports` | `AdminReports.tsx` |
| `school-settings.html` | `/admin/settings` | `AdminSettings.tsx` |
| `audit-log.html` | `/admin/audit` | `AdminAuditLog.tsx` |
| `profile.html` | `/admin/profile` | `AdminProfile.tsx` |
| `help-support.html` | `/admin/help` | `AdminHelpSupport.tsx` |

## Shared conventions

- **Typography:** `Atkinson Hyperlegible Next` (Google Fonts) — see `Frontend/DESIGN_REFERENCE.md`.
- **Icons:** `@tabler/icons-webfont` via jsDelivr CDN (`ti ti-*` classes).
- **Colors:** navy `#001c3b` / `#022448`, gold `#ffb95f` / `#fea619`, light surface `#faf9fc`.
- **Sidebar + topbar:** duplicated inline in each mock; extract into `AdminLayout.tsx` + `AdminSidebar.tsx` when porting.
- **State:** mock data and localStorage keys are inline in each file; move to shared types/api modules (`src/types/`, `src/api/`, `src/contexts/`).
- **Portal exit:** "Switch Portal" / "Sign Out" point to `../../portalselection.html` (resolves to `Frontend/portalselection.html`); map to `/portal-selection` in React Router.

## Validation done

- All 11 inline `<script>` blocks pass `node --check`.
- All sibling `href`s resolve to files in this folder.
- Brand spelling normalized to **Ubuntufy**.
