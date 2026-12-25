# Ubuntufy Frontend

Low-bandwidth school–parent communication platform for South African schools, with **Teacher**, **Parent** (read-only), and **Admin** portals.

This branch (`mobile-react-port`) contains the React + TypeScript + Vite + Tailwind v4 port of the HTML prototypes in `Frontend/`. The original HTML mockups and design references remain in `Frontend/`.

## Run the React frontend

Prerequisites: **Node.js 18+** and npm.

```bash
cd Frontend/ubuntufy
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

Other commands from `Frontend/ubuntufy`:

```bash
npm run build   # type-check + production bundle into dist/
npm run lint    # ESLint
npm run preview # serve the production build locally
```

### Demo sign-in

1. From `/`, choose **Log in**, then pick **Parent**, **Teacher**, or **Admin**.
2. Enter any South African phone number (e.g. `82 123 4567`).
3. Enter any 6-digit OTP — **`123456`** is the demo hint.

| Portal | Demo user | Landing route |
|---|---|---|
| Parent | Nomsa Mokoena (guardian of Thabo Mokoena, `STU-88291`) | `/parent` |
| Teacher | Mr. Sipho Ndlovu | `/teacher` |
| Admin | Mrs. N. Khumalo | `/admin` |

### Demo data (no backend required)

All data is served by `Frontend/ubuntufy/src/api/*` from `localStorage` under `ubuntufy_data_*` keys, shared across all three portals in the same browser. Teacher actions (attendance, marks, notes, announcements) immediately appear in the Parent portal along with notifications and SMS logs.

- Reset demo data: clear `localStorage` keys starting with `ubuntufy_data_`.
- Reset sign-in: clear `ubuntufy_token`, `ubuntufy_user`, `ubuntufy_role`, `ubuntufy_pending_login`.
- Backend integration: set `VITE_API_URL`; `src/api/axios.ts` already has token and 401 interceptors.

## Documentation

- [`Frontend/ubuntufy/README.md`](Frontend/ubuntufy/README.md) — full route list, auth/session details, and design references
- [`Frontend/DESIGN_REFERENCE.md`](Frontend/DESIGN_REFERENCE.md) — colours, typography, and component conventions
- [`Frontend/HANDOFF_MVP_PROMPT.md`](Frontend/HANDOFF_MVP_PROMPT.md) — MVP scope and acceptance criteria
- [`Frontend/admin pages/redesigned/README.md`](Frontend/admin%20pages/redesigned/README.md) — admin screen map
