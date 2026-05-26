# Lumea Engine

A monorepo containing the Lumea web application and backend worker, managed with Turbo.

## Project Structure

- `apps/web`: The main web application.
- `apps/worker`: The backend worker.
- `packages/*`: Shared packages (e.g., `db`, `types`).

## Getting Started

### Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in the required environment variables:
   ```bash
   cp .env.example .env
   ```

### Development

Run the development server for all apps:

```bash
npm run dev
```

Run the worker only:

```bash
npm run worker
```

Database commands:

```bash
npm run db:push    # Push schema to database
npm run db:studio  # Open Drizzle/Prisma studio
```

### Other Commands

- `npm run build`: Build all applications
- `npm run lint`: Run linting
- `npm run type-check`: Run TypeScript type checking
