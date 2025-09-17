# Sikkim Monasteries & Tourism Portal

This repository contains both the frontend (React + Vite + Tailwind) and backend (Node.js/Express + Firebase) for the Sikkim Monasteries & Tourism Portal.

## Project Structure

- `client/` — Frontend application (React, Vite, Tailwind)
- `server/` — Backend API (Node.js/Express, Firebase Admin)
- `shared/` — Shared code/config between frontend and backend
- `attached_assets/` — Image and video assets (used by frontend)

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Install Dependencies

```
# From the root directory
npm install

# If client/ and server/ have their own package.json:
cd client && npm install
cd ../server && npm install
```

### Running the Frontend

```
cd client
npm run dev
```

### Running the Backend

```
cd server
npm run dev
```

## Deployment
- Push this repository to GitHub.
- For production, build the frontend with `npm run build` in `client/` and deploy the backend as per your hosting provider's instructions.

## Cleaning Up
- Unused backup and local files are ignored via `.gitignore`.
- Only keep assets in `attached_assets/` that are referenced in your app.

---

For any issues, open an issue or pull request.
