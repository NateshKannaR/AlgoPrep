# AlgoPrep

AlgoPrep is a focused coding interview prep workspace built with Next.js, React,
MongoDB, and Tailwind CSS. It includes DSA sheets, problem pages, authentication,
and progress tracking.

## Getting Started

Install dependencies:

```bash
npm install
```

Create `.env.local`:

```bash
MONGODB_URI="mongodb+srv://..."
JWT_SECRET="use-a-long-random-secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
PISTON_API_URL=""
PISTON_API_KEY=""
```

Seed the database when needed:

```bash
npm run seed
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Scripts

- `npm run dev` starts the local Next.js server.
- `npm run build` creates a production build.
- `npm run start` serves the production build.
- `npm run lint` runs ESLint.
- `npm run seed` loads seed data into MongoDB.

## Project Structure

- `src/app` contains App Router routes and API route handlers.
- `src/components` contains shared UI components.
- `src/data` contains static content used by the learning pages.
- `src/lib` contains database and authentication helpers.
- `src/models` contains Mongoose models.
- `scripts` contains database seed scripts.

## Notes

Production deployments must set `JWT_SECRET` and `MONGODB_URI`. `NEXT_PUBLIC_SITE_URL`
is used for canonical metadata and should match the deployed app URL.

The app uses system font stacks so production builds do not depend on fetching
remote fonts during the build step.

The coding IDE runs submissions through `/api/judge/run`. JavaScript and
TypeScript function-mode samples can run locally. Set `PISTON_API_URL` to a
hosted or self-hosted Piston-compatible execute endpoint for other languages. If
your provider requires auth, set `PISTON_API_KEY`.
# AlgoPrep
# AlgoPrep
# AlgoPrep
# AlgoPrep
# AlgoPrep
# AlgoPrep
# AlgoPrep
# AlgoPrep
