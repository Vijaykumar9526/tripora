# Tripora — Tamil Nadu Travel Planner

A responsive travel-planning web application for Tamil Nadu trips, built with React, Vite, TypeScript, Tailwind CSS, TanStack Query, React Hook Form + Zod, and Supabase.

## Features
- **8 Screens**: `/login`, `/dashboard`, `/explore`, `/compare`, `/plan`, `/trips/:id/summary`, `/trips/:id/live` (simulated demo), `/trips`
- **Public Read-Only Share**: `/share/:token` via `get_shared_trip(p_token)` RPC
- **Default Origin**: Salem, with TNSTC/SETC sample transit estimates
- **Currency & Timezone**: `en-IN` (₹) and `Asia/Kolkata` date derivation
- **Demo Mode**: Works without Supabase credentials using local mock data

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Supabase development project credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Run the SQL migrations in order in your Supabase SQL Editor:
   1. `supabase/migrations/202611270001_schema_and_rls.sql`
   2. `supabase/migrations/202611270002_seed_catalogue.sql`
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```
