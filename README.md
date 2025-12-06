# Prisma Express Blog

A simple blog built with Express, EJS, and Prisma (SQLite/Postgres). This README explains how to run the project locally on macOS (zsh).

**Requirements**
- Node.js 18+ (or compatible)
- npm (comes with Node.js)
- Git (optional, for cloning/committing)

**Project layout (important files)**
- `app.js` — application entry
- `package.json` — npm scripts and dependencies
- `prisma/schema.prisma` — Prisma schema
- `public/uploads/` — uploaded files directory (ignored by `.gitignore`)
- `views/` — EJS templates

**Environment**
Create a `.env` file in the project root. At minimum include:

```
# Example .env
DATABASE_URL="file:./dev.db"
PORT=3000
SESSION_SECRET=your_session_secret_here
```

Adjust `DATABASE_URL` for your database engine (SQLite, Postgres, etc.).

**Install dependencies**

```bash
npm install
```

**Database (Prisma)**
This repo includes `prisma` as a dev dependency and `@prisma/client` as a runtime dependency.

- To generate the Prisma client (run after `npm install`):

```bash
npx prisma generate
```

- If you use migrations (Postgres, MySQL, etc.) run:

```bash
npx prisma migrate dev --name init
```

If the project uses SQLite and includes `prisma/dev.db`, you may not need migrations — confirm by inspecting `prisma/schema.prisma`.

**Uploads directory**
Ensure the uploads folder exists and is writable:

```bash
mkdir -p public/uploads
```

A `.gitkeep` file can be used if you want to keep the empty folder in Git.

**Run locally (development)**
The `package.json` scripts include:

- `dev`: runs `nodemon app.js`

Start the app in development mode (zsh/macOS):

```bash
npm run dev
```

By default the app listens on the `PORT` environment variable (defaults to `3000` if not set in `.env`). Open `http://localhost:3000` in your browser.

**Build & Production**
This project does not include a build step by default. For production you may run:

```bash
NODE_ENV=production node app.js
```

Consider using a process manager like `pm2` for production deployments.

**Common tasks**
- Generate Prisma client: `npx prisma generate`
- Run migrations: `npx prisma migrate dev --name <name>`
- Create uploads dir: `mkdir -p public/uploads`

**Git & .gitignore**
A `.gitignore` exists and excludes `node_modules/`, `.env`, generated Prisma files, and `public/uploads/` (except an optional `.gitkeep`).

**Troubleshooting**
- If `nodemon` isn't installed globally, `npm run dev` relies on the locally installed `nodemon` binary. If missing, install dev dependency or run `npx nodemon app.js`.
- If Prisma throws DB errors, check `DATABASE_URL` and run `npx prisma generate`.

**Next steps (optional)**
- Add a `start` script to `package.json` for production: `"start": "node app.js"`.
- Add sample `.env.example` with keys for contributors.

---

If you'd like, I can:
- Add a `start` script to `package.json`.
- Create a `.env.example` file.
- Add a `.gitkeep` to `public/uploads/` and ensure the folder is present.
