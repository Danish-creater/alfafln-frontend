# alfafln-frontend

React (Vite + TypeScript) web app for every ALfA FLN login: super admin, state / district / block / cluster officers, principals, teachers and students (family login on the parent's mobile). Hosted on **AWS Amplify**; talks to the CodeIgniter API in [alfafln-admin](https://github.com/GETI-EDU/alfafln-admin).

Start with [`docs/MEMORY.md`](docs/MEMORY.md) and [`docs/README.md`](docs/README.md).

## Run locally
```bash
cp .env.example .env.local      # VITE_API_BASE_URL=http://localhost:8080/api/v1
npm install
npm run dev                     # http://localhost:5173
```
Sign in with a mobile number as the username. New accounts use the default password `alfafln`.

## What is here (v0.2.0)
- Sign in, forgot password by OTP (MSG91), change password, Hindi / English
- Console for super admin, officers and principals: progress reports that drill down state → district → block → cluster → school → teachers; account management for every role; masters (states, districts, blocks, clusters, schools, programmes, subjects, academic years) — editable by the super admin, read-only within their area for officers
- Teacher and family landing pages (the teaching app arrives in the next phases)

## Deploy
`amplify.yml` builds `dist/`. Set `VITE_API_BASE_URL` and the SPA rewrite in the Amplify console (see the comments in `amplify.yml`).
