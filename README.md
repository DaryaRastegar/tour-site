# Tour Booking Site

A React app for browsing and booking tours: a searchable tour list, a detail page for each tour, and a booking flow with date selection.

**Live demo:** https://daryarastegar.github.io/tour-site/ (demo mode with sample tours — sign in with any Iranian-format mobile number, e.g. 09123456789, and the code `123456`).

## Features

- Tour list with search and filtering
- Tour detail pages
- Booking with date selection, including a Jalali (Persian) calendar
- Image carousel for tours
- Toast notifications for user feedback

## Built with

- React 18
- Vite 6
- Tailwind CSS 4
- React Router 7
- TanStack Query 5 and Axios for data fetching
- Swiper for carousels
- date-fns-jalali and react-multi-date-picker for Jalali dates
- react-hot-toast and react-icons

## Demo mode

The app normally talks to the Torino REST API (set `VITE_BASE_URL`). When no API URL is configured — as in the GitHub Pages build — axios uses a small in-browser mock of the API (`src/demo/demoAdapter.js`) with sample tours, so the whole flow works without a backend: search, tour details, OTP sign-in, basket, booking, "my tours" and transactions. Data you create is kept in `localStorage`.

The site is deployed to GitHub Pages by a GitHub Actions workflow (`.github/workflows/deploy.yml`) on every push to `main`.

## Running locally

To use the real backend API, create a .env file and set VITE_BASE_URL to point at it. Without it, the app runs in demo mode (see above).

```bash
npm install
npm run dev
```

## About

Built by Darya Rastegar while learning React. More of my work: https://github.com/DaryaRastegar
