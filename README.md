# MedBridge

A consent-based clinical record access and AI query tool built on top of India's ABHA health ID system.

## Prerequisites

1. Clone the repository.
2. Navigate to the project directory.
3. Install dependencies: `npm install`.

## Run Locally

This app's backend runs on the Base44 platform. To run the full local environment (backend + frontend):

```bash
npm install -g base44@latest
base44 dev
```

Use the frontend URL printed by the command.

## Run Only The Frontend

To work on the frontend against the hosted backend, run:

```bash
npm run dev
```

Open the local URL printed by Vite.

## Use The Hosted Backend

For frontend-only development, create or update `.env.local` in the project root:

```bash
VITE_BASE44_APP_ID=your_app_id
VITE_BASE44_APP_BASE_URL=https://your-app.db.app
```

`VITE_BASE44_APP_ID` identifies the app instance.

`VITE_BASE44_APP_BASE_URL` tells the Vite plugin where to send local `/api` requests — point it at your deployed backend URL when you want the local frontend to use the hosted backend.

## Publish Your Changes

After pushing your changes to git:

```bash
base44 dashboard open
```
