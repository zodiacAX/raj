# MCS Website — Next.js App Router Frontend (`frontend-next/`)

Redesigned frontend for **Mangal Consultancy Services Pvt. Ltd.** inspired by the Aceternity Schedule Marketing Template, built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Magic UI, Aceternity UI components, Framer Motion, and Lenis.

## Run Locally

1. Ensure the separated Express backend is running on `http://localhost:4000` (`npm start --prefix ../backend`).
2. Install & start the Next.js frontend:

```bash
cd frontend-next
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build & Verify

```bash
npm run typecheck
npm run build
npm start
```

## Deploy to Vercel

1. Set the Root Directory in Vercel to `frontend-next`.
2. Add environment variable `NEXT_PUBLIC_API_BASE_URL` pointing to your deployed `backend/` URL (e.g., `https://api.mangalconsultancy.com`).
3. Add your Vercel domain to `CORS_ORIGIN` in `backend/.env`.
