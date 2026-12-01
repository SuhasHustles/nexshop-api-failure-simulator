# NexShop — API Failure Simulation and Testing System

> **Software Engineering project** — Course 24IS430 (4 credits), covering CO1 to CO5.

NexShop is a full-stack web app that lets developers create **customizable mock APIs** and simulate real-world failures such as slow networks, server errors and timeouts. It shows how a client app behaves when things go wrong.

The project has two parts:

1. **API Failure Simulator** — a React + Node.js tool to create and manage mock APIs.
2. **NexShop Client App** — a demo e-commerce front end that calls those mock APIs.

## Live demo

| What | Link |
| --- | --- |
| NexShop site (register, client app, analytics, docs pages) | https://nexshop-kappa.vercel.app |
| API Failure Simulator (React) | https://nexshop-simulator-two.vercel.app |
| Backend API (Render) | https://nexshop-api-failure-simulator.onrender.com |

> The backend runs on a free Render plan, so it sleeps when idle. The first request after a break can take up to a minute. Registered accounts and newly created mocks may reset when the server restarts.

## Features

- **User accounts:** register and log in, with validation, duplicate-email checks and bcrypt password hashing. The session is kept in `sessionStorage`, and unauthenticated users are redirected to the login page.
- **Mock API builder:** create endpoints with a custom path, an HTTP method (GET, POST, PUT or DELETE), a response type (Success, Delay or Error), a status code (100 to 599), a delay (0 to 10,000 ms), a JSON body and custom headers.
- **Persistence:** mock configurations are saved to `mocks.json` and survive server restarts.
- **Toggle mocks on and off:** a disabled mock returns HTTP 503.
- **Export and import:** save mock configurations as JSON or load them from a file.
- **Request results:** shows response time in milliseconds, with skeleton loading during delayed responses.
- **Activity log and analytics:** a persistent log and a dashboard with success/error counts and average response time (Chart.js).
- **Project documentation pages:** formal test cases, UML/architecture diagrams, an agile sprint board, and a risk register with COCOMO estimation.

## Screenshots

### Login
![Login page](docs/login.png)

### API Failure Simulator (React)
Create, toggle, test, export and import mock endpoints with custom status codes, delays and headers.

![API Failure Simulator](docs/simulator.png)

### NexShop client app
A demo e-commerce client calling the mock endpoints, showing success, slow and failed responses with response times and an activity log.

![NexShop client app](docs/client-app.png)

### Analytics dashboard
Success and error counts, average response time and live charts of every request made from the client app.

![Analytics dashboard](docs/analytics.png)

### Architecture
![Three-tier architecture diagram](docs/architecture.png)

## Tech stack

| Area | Technology |
| --- | --- |
| Backend | Node.js, Express 4, bcrypt, CORS |
| Simulator UI | React 19 (Create React App), Axios, Bootstrap, Lucide icons |
| Client app and docs pages | HTML5, CSS3, vanilla JavaScript, Chart.js |
| Storage | JSON files (`mocks.json`, `users.json`), `sessionStorage`, `localStorage` |

## Architecture

```
┌───────────────────────────────────────────────┐
│  PRESENTATION LAYER                           │
│  HTML pages (register, login, welcome, App,   │
│  analytics, ...)  +  React Simulator :3000    │
└───────────────────┬───────────────────────────┘
                    │ HTTP REST (fetch / axios)
┌───────────────────▼───────────────────────────┐
│  APPLICATION LAYER                            │
│  Express.js server  :5000                     │
└───────────────────┬───────────────────────────┘
                    │ fs.readFileSync / writeFileSync
┌───────────────────▼───────────────────────────┐
│  DATA LAYER                                   │
│  mocks.json        users.json                 │
└───────────────────────────────────────────────┘
```

## Project structure

```
.
├── backend/
│   ├── server.js        # Express server (auth + mock engine)
│   ├── mocks.json       # Saved mock configurations
│   └── package.json
└── frontend/
    ├── src/             # React simulator (App.js, index.js)
    ├── public/
    ├── register.html    # User registration
    ├── login.html       # User login
    ├── welcome.html     # Post-login landing page
    ├── App.html         # NexShop client app
    ├── analytics.html   # Request analytics dashboard
    ├── testcases.html   # Formal test cases
    ├── architecture.html# UML / architecture diagrams
    ├── sprints.html     # Agile sprint board
    ├── project.html     # Risk register + COCOMO
    └── package.json
```

`backend/users.json` is created automatically when the first user registers. It is not included in the repository because it holds user data.

## Getting started

**Prerequisites:** [Node.js](https://nodejs.org/) 18 or newer, and npm.

### 1. Clone the repository

```bash
git clone https://github.com/SuhasHustles/nexshop-api-failure-simulator.git
cd nexshop-api-failure-simulator
```

### 2. Start the backend (port 5000)

```bash
cd backend
npm install
npm start
```

You should see `Server running on http://localhost:5000`.

### 3. Start the React simulator (port 3000)

Open a second terminal:

```bash
cd frontend
npm install
npm start
```

It opens at `http://localhost:3000`.

### 4. Open the HTML pages

In VS Code, install the **Live Server** extension, then right-click `frontend/register.html` and choose **Open with Live Server**. Register an account, log in, and you will land on the welcome page, from where you can open the NexShop client app and the other pages.

### 5. Try the sample mocks

`backend/mocks.json` ships with ready-made mocks, so you can try them straight away. For example:

| Endpoint | Method | Behaviour |
| --- | --- | --- |
| `/api/users` | GET | Success (200) |
| `/api/slow-data` | GET | Delayed response (3 s) |
| `/api/broken` | POST | Error (500) |
| `/api/not-found` | GET | Error (404) |
| `/api/secure-data` | POST | Error (401) |

You can create your own in the simulator.

## API reference

### Authentication

| Method | Endpoint | Body |
| --- | --- | --- |
| POST | `/api/register` | `{ name, email, password }` |
| POST | `/api/login` | `{ email, password }` |

### Mock management

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/create-mock` | Create a mock endpoint |
| GET | `/api/mocks` | List all mocks |
| DELETE | `/api/mocks` | Delete a mock |
| PATCH | `/api/mocks/toggle` | Enable or disable a mock |
| GET | `/api/mocks/export` | Export all mocks as JSON |
| POST | `/api/mocks/import` | Import mocks from JSON |
| GET | `/api/stats` | Live server statistics |

## Deployment

The project is deployed in three parts:

| Part | Platform | Settings |
| --- | --- | --- |
| Backend (Express API) | Render | Root Directory `backend`, Build `npm install`, Start `node server.js` |
| React simulator | Vercel | Root Directory `frontend`, preset *Create React App* |
| HTML pages (NexShop client, analytics, docs) | Vercel | Root Directory `frontend`, preset *Other*, Output Directory `.` |

Before deploying, the hard-coded `http://localhost:5000` in the frontend files is replaced with the Render backend URL, and `http://localhost:3000` with the simulator URL.

The backend reads its port from `process.env.PORT`. On Render's free plan the server sleeps when idle, and the JSON data files reset when it restarts.

## Author

**Suhas M N** — Software Engineering course project
GitHub: [@SuhasHustles](https://github.com/SuhasHustles)
## Future improvements

- Store users and mocks in a database (for example MongoDB) instead of JSON files
- Add JWT-based authentication
- Add automated tests for the backend API
- Let users import and share mock collections
- Add a dark/light theme toggle