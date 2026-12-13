# OpsTrail — Incident Tracking System

OpsTrail is a web-based incident management application designed to help engineering teams report, track, investigate, and resolve service incidents.

## Features

- Create and report incidents.
- View incident details.
- Edit existing incidents.
- Delete incidents.
- Track incident status through a controlled workflow.
- Search incidents by title.
- Filter incidents by status and severity.
- Store incident data in MongoDB Atlas.
- REST API with validation and centralized error handling.
- Automated API tests using Jest and Supertest.

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

**Testing**
- Jest
- Supertest

## Incident Status Workflow

The application supports these status transitions:

- Open → Investigating
- Investigating → Open
- Investigating → Resolved

Resolved incidents are terminal and cannot be reopened through the status workflow.

## Project Structure

```text
opsTrail/
├── client/
│   └── src/
│       ├── components/
│       ├── api.js
│       └── App.jsx
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── app.js
│   ├── tests/
│   │   └── incidents.test.js
│   ├── server.js
│   └── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd opsTrail
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
MONGO_URI_TEST=your_test_database_connection_string
```

### 3. Start the backend

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 4. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/incidents` | Create an incident |
| GET | `/api/incidents` | Get all incidents |
| GET | `/api/incidents/:id` | Get incident by ID |
| PUT | `/api/incidents/:id` | Update incident details |
| PATCH | `/api/incidents/:id/status` | Update incident status |
| DELETE | `/api/incidents/:id` | Delete an incident |
| GET | `/api/health` | Check API health |

The incident listing endpoint supports filtering by status, severity, and title search using the `q` query parameter.

## Running Tests

From the `server` directory:

```bash
npm test
```

The automated test suite currently contains 8 passing API tests covering incident creation, validation, filtering, status transitions, retrieval, and deletion.

## Environment and Security

- Keep `.env` files private.
- Do not commit MongoDB credentials or passwords.
- Use a separate MongoDB database for automated tests.
- Configure your MongoDB Atlas network access before connecting.

## CodeZero Usage

CodeZero was used during project planning to clarify requirements and organize implementation.

The tasks included:

1. Defining the incident status workflow: Open → Investigating → Resolved.
2. Confirming that internal comments were outside the project scope.
3. Defining incident deletion as a hard-delete operation.
4. Organizing the implementation sequence: CRUD operations, filters, then authentication.

**Verification:** I checked the implemented API behavior and ran the automated Jest/Supertest suite. All 8 tests passed.