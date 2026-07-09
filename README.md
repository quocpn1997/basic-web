# basic-web

An Apple / Liquid Glass–styled account registration flow built with React + Vite:

1. Enter **full name, email, password**
2. Backend emails a **6-digit OTP**
3. Enter the OTP → account is created

## Run

```bash
npm install
npm run dev
```

Open the URL it prints (e.g. http://localhost:5173).

## Backend

The app calls two endpoints, proxied to `http://localhost:8080` (see `vite.config.js`):

- `POST /api/auth/register/verify-user` — sends the OTP
- `POST /api/auth/register` — creates the account with the OTP

Make sure your backend is running on port `8080`.

## Build for production

```bash
npm run build
npm run preview
```
