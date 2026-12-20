# AI Powered Employee Database Assistant

A full-stack workforce management and AI automation platform built with **React.js (Vite)**, **FastAPI**, **PostgreSQL**, **JWT Authentication**, and a **role-aware LangChain Agent**.

---

## Key Features

- **JWT Authentication & Two-Role Access Control (RBAC):**
  - Standard HS256 **JWT Bearer token** authentication (`POST /auth/login`, `POST /auth/register`, `GET /auth/me`) with PBKDF2 password hashing.
  - **Admin (`admin`):** Full employee management (add, edit, delete, search, and filter) in both the Directory UI and through the AI Assistant.
  - **Normal User (`user`):** Read-only access to the Dashboard, Employee Directory filters, and AI Assistant queries—restricted from adding, editing, or deleting employee records at both the REST API and AI Agent layers.

- **Role-Aware LangChain Agent Automation:**
  - Powered by `langchain.agents.create_agent`, `ChatGroq` (`llama-3.3-70b-versatile`), and conversation memory (`InMemorySaver`).
  - **Normal User Tools:** `search_employees`, `get_employee_stats` (read-only).
  - **Admin Tools:** `search_employees`, `get_employee_stats`, `add_employee`, `update_employee`, `delete_employee`.
  - Automatically syncs the React Dashboard and Employee Directory whenever the AI Assistant modifies database records (`data_modified: true`).

- **Workforce Dashboard & Multi-Filter Directory:**
  - Live KPI cards (Total Employees, Average Salary, Average Experience, Department Count) and department headcount distribution.
  - Multi-filter directory search by keyword, department, designation, salary range, and minimum experience.

---

## Screenshots 

### AI Assistant
<img width="1920" height="1020" alt="ai_assistant" src="https://github.com/user-attachments/assets/f4eb46c4-d127-46fe-af16-129cec784c23" />

### Employee Dashboard 
<img width="1920" height="1020" alt="dashboard" src="https://github.com/user-attachments/assets/0983fac8-42f2-4b46-a224-d85b95ede650" />

### Employee Directory
<img width="1920" height="1020" alt="employee_directory" src="https://github.com/user-attachments/assets/ecb00e9a-8f88-48dc-b768-cb534a6ef186" />

### Login Page
<img width="1920" height="1020" alt="login" src="https://github.com/user-attachments/assets/4b008b0d-341f-47a3-b38f-6b0ff38fbfd2" />

### Register Page
<img width="1920" height="1020" alt="register" src="https://github.com/user-attachments/assets/b3d779a8-dbb5-40d4-b2e8-f9cd1e010387" />

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (Vite), Bootstrap 5, Bootstrap Icons, Marked |
| **Backend** | FastAPI, Python 3.10+, Pydantic, Uvicorn |
| **Authentication** | PyJWT (HS256), PBKDF2-HMAC-SHA256 |
| **AI Agent** | LangChain (`create_agent`), LangGraph (`InMemorySaver`), Groq (`ChatGroq`) |
| **Database** | PostgreSQL, SQLAlchemy ORM, `psycopg2-binary` |

---

## Project Structure

```text
ai_employee_assistant/
├── .env                          # PostgreSQL, Groq API key, and JWT secret
├── requirements.txt              # Python backend dependencies
├── app.py                        # Uvicorn launcher
├── app/
│   ├── main.py                   # FastAPI entry point, CORS, DB init & seed data
│   ├── api/
│   │   ├── auth.py               # /auth/login, /auth/register, /auth/me
│   │   ├── employee.py           # /employees/* endpoints with admin write protection
│   │   └── chat.py               # /chat/ endpoint wired to LangChain Agent
│   ├── core/
│   │   ├── auth.py               # JWT creation/verification & role dependencies
│   │   ├── config.py             # Environment variables loader
│   │   ├── database.py           # PostgreSQL SQLAlchemy engine & SessionLocal
│   │   └── llm_client.py         # ChatGroq LLM client
│   ├── models/
│   │   ├── user.py               # Users table (roles: admin / user)
│   │   ├── employee.py           # Employees table
│   │   └── chat_history.py       # Audit log of questions, answers, roles & tools used
│   ├── schemas/
│   │   ├── user.py               # Auth request/response schemas
│   │   ├── employee.py           # Employee CRUD/filter schemas
│   │   └── chat.py               # Chat request/response schemas
│   └── services/
│       ├── employee_service.py   # SQLAlchemy CRUD, filtering & stats
│       └── agent_service.py      # Role-aware LangChain Agent & @tool functions
└── frontend/
    ├── package.json
    ├── vite.config.js            # Proxies /auth, /employees, /chat to FastAPI (:8000)
    ├── index.html
    └── src/
        ├── App.jsx               # Main shell, JWT session check & navigation
        ├── api.js                # Fetch wrapper with Bearer JWT header
        ├── styles.css            # Modern SaaS UI styling
        └── components/
            ├── Login.jsx         # Sign-in / Register with Admin & Normal User demo buttons
            ├── Dashboard.jsx     # KPI cards & department breakdown
            ├── EmployeeList.jsx  # Filterable directory + Admin add/edit/delete modal
            └── AiAssistant.jsx   # Conversational AI Assistant with auto-refresh
```

---

## Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- PostgreSQL running locally with a database created (e.g., `employee_assistant`)
- Groq API Key ([console.groq.com](https://console.groq.com/))

### 2. Environment Configuration
Create or update `.env` in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
DB_HOST=localhost
DB_PORT=5432
DB_NAME=employee_assistant
DB_USER=postgres
DB_PASSWORD=your_postgres_password
AUTH_SECRET=your_jwt_secret_key
```

### 3. Install Dependencies

**Backend:**
```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

**Frontend:**
```powershell
cd frontend
npm install
```

### 4. Run the Application (Two Terminals)

**Terminal 1 — FastAPI Backend (`http://localhost:8000`):**
```powershell
.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```powershell
cd frontend
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Demo Accounts (Seeded on Startup)

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin (`admin`)** | `admin@company.com` | `admin123` | View, search, filter, add, edit, and delete employees (UI + AI Assistant) |
| **Normal User (`user`)** | `user@company.com` | `user123` | View, search, and filter employees only (read-only UI + AI Assistant) |

---

## API Reference

### Authentication
- `POST /auth/login` — Authenticate and receive an HS256 JWT token
- `POST /auth/register` — Register a new account and receive a JWT token
- `GET /auth/me` — Get the currently authenticated user's profile and role

### Employee Management *(Requires Bearer JWT)*
- `GET /employees/stats` — Workforce KPIs and department distribution (`admin`, `user`)
- `GET /employees/search` — Filter employees by `query`, `department`, `designation`, `min_salary`, `max_salary`, `min_experience`, `max_experience` (`admin`, `user`)
- `GET /employees/` — List employees (`admin`, `user`)
- `POST /employees/` — Create an employee (`admin` only)
- `PUT /employees/{id}` — Update an employee (`admin` only)
- `DELETE /employees/{id}` — Delete an employee (`admin` only)

### AI Assistant *(Requires Bearer JWT)*
- `POST /chat/` — Send `{ "question": "...", "session_id": "..." }` to the role-aware LangChain Agent. Returns `{ "answer", "tools_used", "data_modified", "role" }`.
