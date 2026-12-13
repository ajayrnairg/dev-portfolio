# Developer Portfolio — Frontend

A modern, interactive developer portfolio web application built with **Next.js (Pages Router)**, **React**, **Tailwind CSS**, and **Framer Motion**, backed by a custom [Spring Boot REST API](https://github.com/ajayrnairg/portfolio-backend).

Live deployment: [dev-portfolio-alpha-black.vercel.app](https://dev-portfolio-alpha-black.vercel.app)

---

## Key Features

- **ISR + Live Refresh**: Public pages (`Home`, `About`, `Work`, `Contact`) pre-render content via `getStaticProps` (`revalidate: 3600`) with graceful fallback data and background client-side API refreshes.
- **Dark & Light Theme**: Persistent Carbon & Amber dark/light mode via `ThemeContext` (`localStorage` key `portfolio_theme`).
- **Interactive Visuals & Animations**: Page transitions and staggered reveal animations powered by `framer-motion`, interactive particle canvas via `react-tsparticles`, animated stat counters (`react-countup`), and touch-friendly project carousels (`swiper` + `@radix-ui/themes` dialogs).
- **Protected Admin Dashboard**: JWT-authenticated management console for editing profile & social links, about section (skills, experience, awards, certifications), featured projects, and contact submissions.
- **Contact Form & Resume Tracking**: Submits visitor inquiries to the backend and links resume downloads through the tracked backend endpoint.
- **Analytics**: Integrated with `@vercel/analytics`.

---

## Tech Stack

| Category | Technology |
|---|---|
| **Framework** | Next.js `13.4.3` (Pages Router), React `18.2.0` |
| **Styling** | Tailwind CSS `3.3.2`, `tailwind-scrollbar`, `@next/font` |
| **Animations & UI** | Framer Motion `10`, Radix UI Themes `3.3`, Swiper `9.4`, `react-tsparticles`, `react-countup`, `react-icons` |
| **HTTP Client** | Axios `1.14` (with JWT Bearer & global loading interceptors) |
| **Analytics & Hosting** | Vercel Analytics, Vercel |

---

## Project Structure

```text
dev-portfolio/
├── components/         # Reusable UI components (Layout, Nav, Header, Avatar, WorkSlider, etc.)
├── context/            # ThemeContext (dark/light mode state)
├── lib/                # Server-side fetch helper for ISR (`serverFetch.js`)
├── pages/              # Next.js Pages Router routes
│   ├── index.js        # Home / Hero page (ISR)
│   ├── about/          # About, Skills, Experience, Awards & Certifications
│   ├── work/           # Featured Engineering / Projects showcase
│   ├── contact/        # Contact form & social links
│   ├── services/       # Services page
│   ├── testimonials/   # Testimonials page
│   ├── anuvadamForEntering/ # Admin login page
│   └── adminKottaram/  # Protected admin dashboard (profile, about, work, contact)
├── public/             # Static images, textures, and SVGs
├── services/           # Axios client (`apiClient.js`) & domain API service modules
├── styles/             # Global CSS and theme variables
├── variants.js         # Centralized Framer Motion `fadeIn` variants
└── next.config.js
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- Running instance of the [Portfolio Backend](https://github.com/ajayrnairg/portfolio-backend) (or use the default Render backend URL)

### 1. Clone and Install

```bash
git clone https://github.com/ajayrnairg/dev-portfolio.git
cd dev-portfolio
npm install
```

### 2. Environment Variables (Optional)

In local development (`npm run dev`), `services/apiClient.js` and `lib/backendConfig.js` automatically point to `http://localhost:8080`, while production builds (`next build`) automatically point to `https://portfolio-backend-fsqx.onrender.com`. To override either environment, create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server on port `3000` |
| `npm run build` | Build production bundle (`next build`) |
| `npm start` | Start production server (`next start`) |
| `npm run lint` | Run Next.js ESLint checks |

---

## Backend Integration

API communication is centralized in `services/apiClient.js` and domain modules under `services/`:

- `profileService.js` — Hero profile details & resume download URL
- `aboutService.js` — Bio, metrics, skills, experience, awards, certifications
- `workService.js` — Featured engineering projects & tech stack metadata
- `contactService.js` — Contact form submissions
- `authService.js` — Admin login & `localStorage` JWT management
- `adminService.js` — Protected CRUD operations (`/api/v1/admin/**`)
