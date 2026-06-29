# TechPrice BD — Live Price Aggregator

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwindcss)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)

Real-time smartphone and tech product price aggregation across 13+ Bangladeshi retailers. Search once, compare everywhere.

Live Application: https://live-price-aggregator-production.up.railway.app
Backend API: https://amiable-success-production-4b91.up.railway.app

---

## Overview

TechPrice BD is a price comparison platform built for the Bangladeshi tech retail market. Users search for a device and receive live prices from multiple retailers simultaneously, compare specifications side by side, and are redirected to the retailer's own site to complete any purchase. The platform does not sell products directly; it functions purely as an aggregation and discovery layer.

The application is structured as a single repository containing both the frontend and backend, supported by a multi-database architecture: MongoDB for product specifications, PostgreSQL for relational and analytics data, and Redis for response caching. Background scrapers and a scheduler keep pricing data current, and an administrative interface provides visibility into data population and system health.

This project was developed as part of an industrial attachment program at BrainStation 23, under the Department of ICT, Bangladesh University of Professionals.

---

## Features

- Real-time price search across 13+ retailers
- Filtering by brand and budget range
- Side-by-side phone comparison with full specifications
- AI-assisted conversational product search
- Trending and popular search insights surfaced on the homepage
- Click tracking for retailer redirects, logged for analytics
- Administrative dashboard for data population and scraper monitoring
- Scheduled background scraping for price freshness

---

## Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| Next.js (App Router) | Framework, routing, server components |
| TypeScript | Type safety across components and API calls |
| Tailwind CSS | Styling and responsive layout |
| React | UI components and client state |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | API endpoints and request handling |
| MongoDB | Phone specifications and product data |
| PostgreSQL | Relational data and analytics |
| Redis | Response and search result caching |
| Google Gemini API | Conversational product assistant |

---

## Project Structure
Live-Price-Aggregator-/

├── backend/             FastAPI application, scrapers, and database clients

│   └── app/

│       ├── api/         API route definitions

│       └── db/          MongoDB, PostgreSQL, and Redis clients

├── frontend/            Next.js application

│   ├── src/

│   │   ├── app/         Pages: home, search, compare, brands, budget, about

│   │   └── components/  Shared UI components

│   └── tests/           Playwright end-to-end tests

├── mongo/               MongoDB configuration and scripts

├── postgres/            PostgreSQL configuration and scripts

├── nginx/               Reverse proxy configuration

├── postman/             API test collections

├── .github/workflows/   CI/CD pipeline definitions

├── docker-compose.yml

└── README.md
---

## API Overview

| Endpoint | Method | Purpose |
|---|---|---|
| `/health` | GET | Service health check |
| `/api/v1/search` | GET | Live product search |
| `/api/v1/brands` | GET | List available brands |
| `/api/v1/products` | GET | Browse and filter products |
| `/api/v1/compare` | GET | Compare two or more products |
| `/api/v1/phones/popular` | GET | Most popular products |
| `/api/v1/phones/population-status` | GET | Database population status |
| `/api/v1/chat` | POST | AI assistant interaction |
| `/api/v1/admin/*` | Various | Administrative operations |

Full request and response details are documented in the Postman collection under `postman/`.

---

## Supported Retailers

StarTech, TechLand, Pickaboo, Gadget & Gear, PhoneBD, Apple Gadgets, GizNext, Dazzle, RIO, RMTI, ShopZ, Sumash Tech, MobileDokan

---

## Local Development

### Prerequisites

- Node.js (LTS)
- Python 3.10 or later
- Docker and Docker Compose

### Running with Docker Compose

```bash
docker-compose up --build
```

This starts the backend, frontend, MongoDB, PostgreSQL, Redis, and Nginx services together.

### Running the Frontend Independently

```bash
cd frontend
npm install
npm run dev
```

Create a `.env.local` file in `frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Running the Backend Independently

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

---

## Testing

### End-to-End Testing

```bash
cd frontend
npx playwright test
```

### API Testing

Postman collections are available in the `postman/` directory.

### Load Testing

```bash
locust -f locustfile.py
```

---

## Continuous Integration

GitHub Actions automatically runs the Playwright end-to-end test suite on every push and pull request to the `main` branch, verifying core application flows prior to deployment.

Workflow definition: `.github/workflows/playwright.yml`

---

## Deployment

The frontend and backend are deployed on Railway. MongoDB Atlas, Railway PostgreSQL, and Upstash Redis serve as the managed data layer. Environment configuration is managed through Railway's dashboard and is not committed to version control.

---

## Design Notes

**Centralized API client** — frontend requests are routed through a single API client module rather than scattered `fetch` calls, simplifying base URL changes and header management.

**Fire-and-forget analytics** — click tracking requests are dispatched without blocking user navigation; a failed analytics call never prevents a redirect to a retailer.

---

## License

This project was developed for academic and professional training purposes as part of an industrial attachment program.
