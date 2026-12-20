# NIECP-AI

A **React 19 + TypeScript + Vite** web application for **NIECP-AI v1.0 (Tamil Nadu MVP)** featuring interactive data visualizations, client-side routing, and a frontend adapter layer prepared for **API Setu / NSWS (National Single Window System)** government API integration.

---

## Features

- **Modern React 19 UI:** Built with Tailwind CSS v4, `lucide-react` icons, and responsive layouts.
- **Data Visualizations:** Interactive charts powered by `recharts`.
- **Client-Side Routing:** Structured navigation using `react-router-dom` v7.
- **NSWS / API Setu Adapter Layer:** Includes `src/services/nsws.ts` with health-check and document integration hooks (`redirect` mode pending official API credentials).
- **Engineering Validation Docs:** Detailed integration reports in `GOVERNMENT_API_VALIDATION.md` and `NSWS_INTEGRATION_VALIDATION.md`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.7, Vite 8
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Routing & Charts:** React Router DOM v7, Recharts v3
- **Tooling:** pnpm, `oxfmt`

---

## Project Structure

```text
├── src/                           # Application source code and services (incl. nsws.ts)
├── GOVERNMENT_API_VALIDATION.md   # API Setu / NSWS validation report
├── NSWS_INTEGRATION_VALIDATION.md # NSWS integration notes
├── index.html                     # HTML entry point
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript configuration
└── vite.config.ts                 # Vite configuration
```

---

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

---

## Real-World Applications

- Streamlining government portal verification and document workflow previews for regional MVPs (Tamil Nadu).
- Demonstrating clean frontend-to-government API adapter separation when live API credentials are pending authorization.
