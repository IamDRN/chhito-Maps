# Admin Panel Guide

The admin panel lives in `admin/` and is built with Next.js and TypeScript.

## Install

```bash
cd admin
npm install
```

## Environment

Copy the example file:

```bash
copy .env.example .env
```

Set:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

## Run

Start the backend first, then:

```bash
npm run dev
```

Open:

```text
http://localhost:3001
```

## Pages

- Dashboard
- Pending Shortcuts
- Shortcut Detail Review
- Reports
- Pilot Feedback

## Admin Actions

Available from shortcut detail review:

- approve
- reject
- hide
- verify

## Current Limitations

- Auth is placeholder only.
- Reports and pilot feedback pages are foundation screens until list endpoints are expanded.
- Admin panel depends on `NEXT_PUBLIC_API_BASE_URL`.
- Styling is intentionally simple and operational for review workflows.
