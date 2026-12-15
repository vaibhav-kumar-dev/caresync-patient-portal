# CareSync — Patient Portal & Clinic Appointments

A calm, "clinical futurism" patient portal demo with a holographic 3D x-ray skeleton as its centrepiece: book clinic or video visits, track vitals, manage medications, browse records and message a care team — all in the browser, with no backend.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-Framer-0055FF?logo=framer&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3-22B5BF)
![three.js](https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white)
![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-9-000000)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

> **Demo app — not medical advice.** All clinics, doctors, patients and results are fictional. No real data is stored or sent; everything stays in your browser's localStorage.

## Live demo

**[vaibhav-kumar-dev.github.io/caresync-patient-portal](https://vaibhav-kumar-dev.github.io/caresync-patient-portal/)** · Repo: [github.com/vaibhav-kumar-dev/caresync-patient-portal](https://github.com/vaibhav-kumar-dev/caresync-patient-portal)

## Screenshots

| Desktop · light | Desktop · dark |
| --- | --- |
| ![Home with the x-ray skeleton, desktop light](docs/screenshots/home-desktop-light.png) | ![Home with the x-ray skeleton, desktop dark](docs/screenshots/home-desktop-dark.png) |
| ![Vitals with the beating 3D heart, desktop light](docs/screenshots/vitals-desktop-light.png) | ![Vitals, desktop dark](docs/screenshots/vitals-desktop-dark.png) |

<p align="center">
  <img src="docs/screenshots/home-mobile-light.png" alt="Home on a phone, light theme" width="260" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/home-mobile-dark.png" alt="Home on a phone, dark theme" width="260" />
</p>

## Features

- **Holographic body map** — the Home hero is a 3D x-ray skeleton with glowing, pulsing hotspots (heart, lungs, arm, pancreas, head, knees). Hover or tap a point (or its chip) to see the linked latest reading, e.g. heart → resting heart rate.
- **Home dashboard** — editorial greeting, a monitor-style ticker of the latest numbers, next appointment card with a live countdown, quick actions (book, message, upload, refill) and health summary tiles with count-up numbers and sparklines.
- **Animated booking flow** — specialty → doctor cards (rating, experience, languages, next available) → custom animated calendar → time slots → reason + visit type (in-clinic / video) → review → success animation.
- **Appointments** — upcoming / past / cancelled tabs with layout animations, reschedule (calendar + slots in a modal) and cancel with a confirm dialog.
- **Vitals** — a small beating 3D heart in the header that keeps time with your latest heart rate; heart rate, blood pressure, blood sugar, weight and sleep charts with 7D / 30D / 90D ranges, normal-range bands, crosshair tooltips, shimmer loading, reveal animation, a readings table and an "Add reading" form with inline validation.
- **Medications** — daily schedule with satisfying take / skip check animations, adherence ring, 7-day history bars and refill reminder badges.
- **Records** — lab reports, prescriptions, imaging and visit notes with filters and search, an HTML report preview drawer and a simulated upload with an animated progress bar.
- **Messages** — chat thread with a fictional doctor, typing indicator and clearly labelled canned auto-replies.
- **Design** — Instrument Serif display type with DM Sans body, frosted-glass panels over an aurora wash with a faint graph-paper grid and film grain, cursor-following spotlight on cards, thin ECG-line details.
- **Polish** — light & dark themes (follows the OS until you pick one), responsive layout with a bottom tab bar on phones, keyboard support (focus rings, Esc closes dialogs, arrow keys in the calendar), toasts, empty states, `prefers-reduced-motion` support, and a "Reset demo data" action.

## 3D & motion

- **X-ray skeleton (Home hero)** — built entirely in code: skull with eye sockets and jaw, stacked vertebrae on an S-curve, rib arcs from Catmull-Rom tubes, pelvis, arms, hands, legs and feet from capsules, spheres and tori. All pieces are merged into one geometry (a single draw call) and shaded with a custom fresnel shader: bright teal rims, a faint body silhouette and a scan band that sweeps head to toe in sync with a holographic scan ring. It sways slowly like a turntable and leans toward the pointer. Hotspot labels are tied to the vitals in the store and are also available as keyboard-accessible chips.
- **Beating heart (Vitals header)** — an extruded, bevelled heart with a clearcoat material and a holographic rim shell, pulsing "lub-dub" at the latest resting heart rate, with an orbiting marker.
- **Optimised** — three.js, React Three Fiber and drei live in lazy chunks, so the portal paints first behind a thin-line SVG placeholder and the canvas fades in. Device pixel ratio is capped (1.5 desktop, 1.25 phone), rendering pauses when the canvas is off-screen or the tab is hidden, and nothing is downloaded at runtime (no models, textures or HDRs).
- **Accessible & robust** — with `prefers-reduced-motion` the scenes render one still frame and the hotspot tour stops; if WebGL is unavailable an error boundary shows the static SVG illustration instead. Both scenes switch colours and blending for light and dark themes.
- **UI motion** — staggered entrances, spring layout animations, count-up numbers, chart reveals, animated ECG lines and a slow marquee ticker (pauses on hover).

## Tech stack

- **React 19 + TypeScript** — component model and type safety for a multi-screen app without a framework.
- **Vite** — instant dev server and a small static build that drops straight onto GitHub Pages.
- **Tailwind CSS v4** — design tokens (brand teal, coral accent) and dark mode via a `dark` class, with no separate CSS files to maintain.
- **Motion (Framer Motion)** — spring-based page, list, modal and micro-interactions, with built-in reduced-motion handling.
- **three.js + React Three Fiber + drei** — declarative, procedural 3D (custom shaders, billboards, HTML labels) inside React, loaded only when needed.
- **Fontsource (Instrument Serif, DM Sans)** — self-hosted fonts, so nothing loads from third-party hosts.
- **Recharts** — composable SVG charts for the vitals trends, reference bands and tooltips; loaded lazily only on the Vitals screen.
- **lucide-react** — a consistent, tree-shakeable icon set.
- **Hash routing + localStorage** — no server routing needed, and demo state persists between visits.

## Getting started

```bash
npm install
npm run dev     # start the dev server
npm run build   # type-check and build to dist/
```

## Project structure

```
src/
├── App.tsx               # shell: sidebar / bottom nav, routes, reset dialog
├── components/
│   ├── booking/          # stepper, doctor card, calendar, time slots
│   ├── illustrations/    # SVG logo, doctor avatars, skeleton line art, ECG line
│   ├── three/            # lazy 3D wrappers (x-ray hero, heart badge), error boundary
│   ├── layout/           # sidebar, top bar, bottom nav, theme toggle, footer
│   ├── records/          # report preview, upload modal
│   ├── shared/           # countdown, sparkline, refill modal
│   ├── ui/               # button, modal/drawer, segmented tabs, badges…
│   └── vitals/           # chart and add-reading form
├── data/                 # fictional clinic, doctors, seed data, vitals generator
├── lib/                  # dates, hash router, theme, storage, scene activity, spotlight
├── three/                # 3D scenes: skeleton geometry, x-ray shader, heart (lazy chunk)
├── pages/                # Home, Book, Appointments, Vitals, Medications, Records, Messages
└── store/                # app state (localStorage) and toasts
```

## Deploy

GitHub Pages: run `npm run build`, then publish the `dist/` folder to the `gh-pages` branch. The Vite `base` is `./` and all views use hash routes (`#/vitals`, `#/book`, …), so the app works under any sub-path.

## Author

Built by [Vaibhav Kumar](https://github.com/vaibhav-kumar-dev), freelance full-stack developer.

## License

[MIT](LICENSE) © 2026 Vaibhav Kumar
