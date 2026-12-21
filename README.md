# MICROBIAL INTELLIGENCE

**Tagline:** Multi-Laboratory Microbial & AMR Intelligence Platform

Frontend web application built by **Member 2** using React, Vite, JavaScript, Tailwind CSS v4, React Router, Lucide React, Axios, Recharts, and jsPDF.

> **Important Disclaimer:** All isolate counts, AST percentages, laboratory names, regions, dates, and trend values in `src/data/demoData.js` are **synthetic demonstration data** created solely for frontend development and team integration planning. They do **not** represent real laboratory findings, clinical recommendations, or predictive analyses.

## Run Locally

```bash
npm install
npm run dev
```

*(On Windows PowerShell systems where `npm.ps1` is blocked by execution policy, use `npm.cmd install` and `npm.cmd run dev`.)*

Production build:

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── components/
│   ├── Sidebar.jsx            # Primary sidebar navigation (7 workspace links)
│   ├── Navbar.jsx             # Top bar: search, demo indicator, notifications, profile menu
│   ├── StatCard.jsx           # Summary metric card
│   ├── SearchBar.jsx          # Reusable search input with live suggestions
│   ├── DataTable.jsx          # Reusable sortable, paginated, responsive table
│   ├── ChartCard.jsx          # Reusable chart wrapper with loading/error/empty states
│   ├── DemoDataBanner.jsx     # Explicit synthetic demonstration data notice
│   ├── PageHeader.jsx         # Consistent page header
│   ├── StatusBadge.jsx        # Gram stain, WHO AWaRe, and workflow badges
│   └── SusceptibilityBar.jsx  # Stacked S / I / R visual bar
├── pages/
│   ├── Home.jsx               # Landing page, objectives, and feature overview
│   ├── Dashboard.jsx          # KPIs, microorganism distribution, resistance overview, updates
│   ├── Microorganisms.jsx     # Scientific name search, A–Z filter, category filter, cards/table
│   ├── OrganismProfile.jsx    # Taxonomy, description, AST records, lab availability, references
│   ├── Antibiotics.jsx        # Search, classes, resistance mechanisms, CARD genes, AST records
│   ├── ASTComparison.jsx      # Organism/drug/lab selectors, S/I/R chart & table (Member 3 ready)
│   ├── AMRAnalytics.jsx       # Monthly, yearly, regional, lab, organism, antibiotic views
│   ├── Reports.jsx            # Generated reports with working CSV and PDF export
│   └── About.jsx              # Overview, objectives, sources, team roles, validated contact form
├── services/
│   └── api.js                 # Centralized Axios client & configurable API routes
├── data/
│   └── demoData.js            # Labelled synthetic demonstration dataset
├── layouts/
│   └── MainLayout.jsx         # Responsive Sidebar + Navbar shell
├── styles/
│   └── index.css              # Tailwind CSS v4 theme tokens & utilities
├── App.jsx                    # React Router routes
└── main.jsx                   # App entry point
```

## Member 1 — FastAPI Backend Integration Requirements

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCK_DATA=false
```

All API paths are centralized in `API_ROUTES` inside `src/services/api.js` and can be updated without changing page components:

- `GET /api/v1/dashboard/summary`
- `GET /api/v1/microorganisms` (`search`, `letter`, `category`, `gram`)
- `GET /api/v1/microorganisms/{id}`
- `GET /api/v1/antibiotics` (`search`, `drugClass`, `classification`)
- `GET /api/v1/laboratories`
- `GET /api/v1/reports`
- `GET /api/v1/notifications`
- `POST /api/v1/contact` (optional)

Enable CORS for `http://localhost:5173` (or `http://127.0.0.1:5173`) during local development.

## Member 3 — AST Comparison & AMR Analytics Integration

Expected payloads for the two analytics views:

- `GET /api/v1/analytics/ast-comparison?organism_id=&antibiotic_code=&lab_ids=&specimen=`
  - Returns `{ organism, antibioticCode, antibioticName, specimen, rows: [{ labId, labCode, labName, region, standard, method, specimen, sampleCount, s, i, r }], sourceLabel }`
- `GET /api/v1/analytics/amr-trends?region=&labId=`
  - Returns `{ monthlyTrends, yearlyTrends, regionAnalytics, laboratories, organisms, antibiotics }`
