# ResolveAI — AI-Powered Customer Support

ResolveAI is a multi-tenant customer support application built with the MERN stack and TypeScript. It combines ticket management, real-time communication, document-based AI answers, and an AI assistant to help customers and support teams manage support requests in one place.

## Live Demo

[View ResolveAI](https://resolveai-ai-customer-support-wluk.onrender.com/)

## Features

- **Authentication:** JWT access tokens, rotating refresh tokens, HTTP-only cookies, and Argon2 password hashing.
- **Multi-tenant workspaces:** Organization management, membership management, role-based permissions, and tenant-scoped data access.
- **Ticket management:** Create, assign, prioritize, search, filter, and resolve support tickets.
- **Real-time communication:** Customer-agent conversations and notifications using Socket.io, with internal notes restricted to staff.
- **Background jobs:** Redis and BullMQ workers for AI ticket classification and PDF ingestion.
- **Knowledge base:** Upload PDFs, extract and split text, and index document chunks in Pinecone for retrieval-augmented generation (RAG).
- **AI-assisted replies:** Generate draft responses for support agents to review before sending.
- **AI customer assistant:** A LangGraph agent that can search the knowledge base, retrieve a customer's own tickets, check ticket status, and prepare new ticket drafts. Ticket creation requires user confirmation.
- **Responsive interface:** Role-based dashboards, loading and error states, and mobile-friendly navigation.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Client state and API | Redux Toolkit, TanStack Query, Axios |
| Backend | Node.js, Express, TypeScript, Zod |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, Argon2, HTTP-only cookies |
| Cache and job queues | Redis, BullMQ |
| Real-time communication | Socket.io, Redis adapter |
| AI and retrieval | LangChain, LangGraph, Groq, Pinecone, pdf-parse |
| Deployment | Render |

## How It Works

The backend follows a modular monolith architecture with routes, middleware, controllers, services, and repositories. MongoDB stores application data, while Redis handles caching, queues, and Socket.io coordination. Background workers process AI classification and knowledge base ingestion separately from HTTP requests.

### User Roles

| Role | Responsibilities |
| --- | --- |
| Owner | Manage the organization, members, tickets, and knowledge base |
| Admin | Manage permitted members, tickets, and knowledge base |
| Support Agent | Work on assigned tickets, reply to customers, add internal notes, and generate AI reply drafts |
| Customer | Create and track personal tickets, communicate with support, and use the AI assistant |

### Ticket Workflow

A customer creates a ticket → a background worker attempts AI classification → an owner or admin assigns it to an agent → the agent communicates with the customer and resolves the issue → the ticket is closed.

### RAG and AI Assistant

PDF documents are processed by a background worker. Extracted text is split into chunks and indexed in Pinecone. When a question is asked, relevant chunks are retrieved within the organization's knowledge base and passed to the LLM to generate a grounded answer. The AI assistant also uses tools to access the customer's permitted ticket information and prepare ticket drafts without automatically creating tickets.

## Local Setup

### Prerequisites

- Node.js 24 and npm
- MongoDB Atlas connection URI (or a compatible MongoDB replica set for transactions)
- A running Redis-compatible server
- Pinecone account and a compatible document index configured for integrated embeddings
- Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/shaiksha810/ResolveAI-AI_Customer_Support.git
cd ResolveAI-AI_Customer_Support
```

### 2. Install dependencies

From the repository root:

```bash
npm --prefix backend ci
npm --prefix frontend ci
```

### 3. Configure environment variables

Create a `.env` file inside `backend/`:

```env
NODE_ENV=development
PORT=3000
APP_ORIGIN=http://localhost:5173
MONGODB_URI=
JWT_ACCESS_SECRET=
JWT_ACCESS_EXPIRES_IN=900
REDIS_URL=redis://127.0.0.1:6379
PINECONE_API_KEY=
PINECONE_INDEX_NAME=
PINECONE_INDEX_HOST=
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
```

Fill in your own credentials. Generate a 64-character hexadecimal JWT secret using:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The example Redis URL assumes Redis is running locally on port 6379. Replace it with your own Redis URL if necessary. Never commit the `.env` file or real credentials.

### 4. Start the application

Open four terminals from the repository root and run one command in each:

| Terminal | Command |
| --- | --- |
| Backend API | `npm --prefix backend run dev` |
| Ticket worker | `npm --prefix backend run worker:dev` |
| Knowledge worker | `npm --prefix backend run worker:knowledge:dev` |
| Frontend | `npm --prefix frontend run dev` |

Open [http://localhost:5173](http://localhost:5173).

Backend readiness endpoint: [http://127.0.0.1:3000/health/ready](http://127.0.0.1:3000/health/ready).

## Deployment

ResolveAI uses a Render Node.js Web Service to serve the React production build, Express API, Socket.io server, and both background workers from the same service. MongoDB Atlas, a cloud Redis-compatible service, Pinecone, and Groq provide the external infrastructure.

**Build command** (repository root):

```bash
npm --prefix frontend ci --include=dev && npm --prefix frontend run build && npm --prefix backend ci --include=dev && npm --prefix backend run build
```

**Start command:**

```bash
cd backend && npm run start:all
```

Set production environment variables, use the cloud Redis URL, and set `NODE_ENV=production`. Let Render supply its port and external URL, or configure the correct application origin explicitly. Health check path: `/health/ready`.

For production, ensure required MongoDB indexes exist. Uploaded PDFs require persistent storage to survive service restarts and redeployments; Redis persistence is also important for durable queued jobs. Free hosting is suitable for demonstrations but has durability and resource limitations.

## Project Structure

```text
ResolveAI-AI_Customer_Support/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   ├── queues/
│   │   ├── sockets/
│   │   ├── utils/
│   │   ├── workers/
│   │   ├── app.ts
│   │   └── server.ts
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/
    │   ├── components/
    │   ├── features/
    │   ├── layouts/
    │   ├── lib/
    │   ├── pages/
    │   └── types/
    └── package.json
```

## Future Improvements

- SLA tracking and automated escalations
- Docker and Docker Compose
- CI/CD and automated integration tests
- Cloud object storage and independently deployed workers

## Author

**Shaikshavali** — Full-Stack JavaScript Developer

[GitHub](https://github.com/shaiksha810) · [LinkedIn](https://www.linkedin.com/in/shaiksha810/)





## System Architecture

mermaid

flowchart TD
    U[Users] --> FE[React + TypeScript]

    subgraph Render[Render Web Service]
        FE <-->|REST and WebSockets| BE[Express Backend]

        BE --> AUTH[Auth and Tenant Isolation]
        AUTH --> MODULES[Business Modules]

        MODULES --> AGENT[LangGraph AI Agent]
        MODULES --> QUEUE[BullMQ Queues]

        QUEUE <--> TW[Ticket Worker]
        QUEUE <--> KW[Knowledge Worker]

        MODULES --> STORAGE[PDF Storage]
        STORAGE --> KW
    end

    MODULES <--> DB[(MongoDB Atlas)]
    QUEUE <--> REDIS[(Redis)]
    BE <--> REDIS

    AGENT <--> MODULES
    AGENT <--> PC[(Pinecone)]
    AGENT <--> LLM[Groq LLM]

    TW --> LLM
    TW --> DB
    KW --> PC
    KW --> DB
