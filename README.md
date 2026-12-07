# OIBSIP — Oasis Infobyte Internship Projects

Repository for **Oasis Infobyte (OIBSIP)** Web Development & Designing internship tasks, organized using the required folder naming convention:

```text
OIBSIP/[TrackName]-[Level/Task]-[ProjectName]/
```

---

## Projects

| Track & Level | Project | Folder | Tech Stack |
| --- | --- | --- | --- |
| **WebDev — Level 3** | **Paradise of Pizza** (Full-Stack Pizza Delivery & Custom Pizza Studio) | [WebDev-L3-PizzaDeliveryApp/](./WebDev-L3-PizzaDeliveryApp) | React 19, TypeScript, Vite, Tailwind CSS v4, Redux Toolkit, Node.js, Express, MongoDB Atlas, Socket.IO, Swagger, Docker |

---

## Quick Start (Level 3 — Paradise of Pizza)

### Option A: Run with Docker (1 Command)
```bash
git clone https://github.com/ashikur-255/OIBSIP.git
cd OIBSIP/WebDev-L3-PizzaDeliveryApp
docker compose up --build
```
- **Frontend**: `http://localhost:5173`
- **Backend API & Swagger Docs**: `http://localhost:5000/api/v1/docs`

### Option B: Run Locally Without Docker
```bash
cd OIBSIP/WebDev-L3-PizzaDeliveryApp
npm --prefix client install
npm --prefix server install
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev:server
npm run dev:client
```

For full project details, demo credentials, API docs, and database schema, see [WebDev-L3-PizzaDeliveryApp/README.md](./WebDev-L3-PizzaDeliveryApp/README.md).

---

## CI/CD Pipeline

Automated via GitHub Actions in [.github/workflows/ci-cd.yml](./.github/workflows/ci-cd.yml):
- Runs `lint`, `typecheck`, and `build` for both `client` and `server` inside `WebDev-L3-PizzaDeliveryApp/` on every push and pull request to `main`.
- Builds and publishes Docker images to GitHub Container Registry (`ghcr.io`) on pushes to `main`.

---

## Contact

- **Location**: Mirpur, Dhaka
- **Hours**: Open Daily, 10:00 AM – 11:00 PM
- **Phone**: `01708588330`
- **Email**: `ashikurr255@gmail.com`
