# ShopNest

ShopNest is a React/Vite storefront with a separate Express/Mongoose API.

## Project layout

- `frontend/` — React/Vite frontend, including `src/`, `public/`, and its npm manifest
- `frontend/public/products.json` — initial products used by the backend seed command
- `backend/` — Express API, MongoDB models, authentication, and orders
- `backend/postman/ShopNest.postman_collection.json` — Postman collection

## Run locally

Use Node.js 20.19 or newer. Start MongoDB locally, or use a MongoDB Atlas connection string.

### Backend

In PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
```

Set `MONGODB_URI` and replace `JWT_SECRET` in `backend/.env` with a private random secret of at least 32 characters. Then install, seed the initial product catalog, and start the API:

```powershell
npm install
npm run seed
npm run dev
```

The API runs at `http://localhost:8000`. Check `http://localhost:8000/api/health`.

Register a user at `/api/auth/register`, then promote that account to admin when the backend can access MongoDB:

```powershell
npm run make-admin -- admin@example.com
```

Registration always creates a regular user; it does not accept a role from the request.

### Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend reads products from `VITE_API_URL` in `frontend/.env`. Copy `frontend/.env.example` to `frontend/.env` if you want to configure it explicitly. The default is `http://localhost:8000/api`.

## API overview

- `POST /api/auth/register` and `POST /api/auth/login`
- `GET /api/products`, optionally filtered with `?category=Clothing&maxPrice=2000`
- `GET /api/products/:id`
- Admin-only product mutations: `POST`, `PUT`, and `DELETE /api/products`
- `POST /api/orders` and `GET /api/orders/my` (authenticated)
- `PUT /api/orders/:id/status` (admin only)

Send protected requests with `Authorization: Bearer <JWT>`. Order creation accepts product IDs and quantities; the server looks up product names and prices and calculates the total.

Import `backend/postman/ShopNest.postman_collection.json` into Postman. Its base URL defaults to the local API; update the `baseUrl` collection variable to test a deployment.

## Deployment

The root `render.yaml` defines the API service. In Render, create a Blueprint from this repository and provide `MONGODB_URI` and `CLIENT_URL` when prompted; Render generates `JWT_SECRET`. Provision MongoDB separately (for example, MongoDB Atlas). Set `CLIENT_URL` to the exact deployed Netlify origin and optionally list more comma-separated origins in `CORS_ORIGINS`. The Render health check uses `/api/health`.

The root `netlify.toml` sets Netlify's base directory to `frontend/`, configures the frontend build, and provides an SPA fallback. Deploy the repository to Netlify, set the Netlify environment variable `VITE_API_URL` to the deployed backend URL ending in `/api`, and rebuild and redeploy. After configuring the database URI locally in `backend/.env`, run `npm run seed` from `backend/` once to load the initial catalog. Never commit either `.env` file or production secrets.
