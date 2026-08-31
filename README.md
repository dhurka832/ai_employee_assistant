# Employee AI Assistant - Employee Intelligence Platform

A modern, full-stack Employee Management & Employee Intelligence Platform powered by **FastAPI**, **Groq Llama-3.3**, **SQLAlchemy**, and **Bootstrap 5**. The application integrates authenticated employee database management with an intelligent AI Engine capable of synthesizing natural language Text-to-SQL queries in real time.

---

## Key Features

- **Streamlined Authentication**:
  - Secure login interface with session verification (`/auth/me`).
  - Pre-seeded Demo Admin account for instant testing.

- **Real-Time Analytics**:
  - Live metric cards: Total Headcount, Average Salary, Average Experience, and Active Department Count.
  - Visual **Department Distribution** headcount progress bar breakdown.

- **Protected Employee Directory & Multi-Filter Search**:
  - Structured search filtering by Keyword/Name, Department, Designation, Salary Range, and Experience.
  - Complete Employee CRUD operations: Add, Edit, and Delete employee records with instant UI updates.

- **Natural Language Text-to-SQL AI Assistant**:
  - **Text-to-SQL Synthesis**: Automatically translates natural language questions (e.g., *"Who earns more than $70,000?"*, *"Show headcount by department"*) into valid SQL SELECT queries.
  - **Automated Data Summarization**: Executes queries dynamically against SQLite database and synthesizes natural language answers using Groq Llama-3.3.
  - **Chat History Persistence**: Logs chat sessions with options to view executed SQL queries or clear chat history.

- **Modular Single Page Architecture**:
  - Separated HTML views (`views/auth.html`, `views/dashboard.html`, `views/directory.html`, `views/chat.html`, `views/modal.html`).
  - Screen-specific vanilla JavaScript scripts (`js/common.js`, `js/auth.js`, `js/dashboard.js`, `js/directory.js`, `js/chat.js`).

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Backend Framework** | [FastAPI] |
| **AI / LLM Engine** | [Groq API] (`llama-3.3-70b-versatile`) |
| **Database & ORM** | [SQLAlchemy] (SQLite / PostgreSQL) |
| **Authentication** | Bearer Token & Session Validation |
| **Frontend UI** | HTML5, Vanilla JavaScript (ES6), [Bootstrap 5], [Bootstrap Icons], [Marked.js] |
| **ASGI Server** | [Uvicorn] |

---

## Screenshots 

<p align="center">
  <img src="screenshots/auth.jpg" alt="Authentication View" width="400"/>
  <img src="screenshots/dashboard.jpg" alt="Dashboard View" width="400"/>
  <img src="screenshots/employee-directory.jpg" alt="Employee Directory View" width="400"/>
  <img src="screenshots/sql-assistant.jpg" alt="SQL Assistant View" width="400"/>
</p>
---

## Project Architecture

```
ai_employee_assistant/
├── app/
│   ├── api/                  
│   │   ├── auth.py
│   │   ├── chat.py
│   │   └── employee.py
│   ├── core/                 
│   │   ├── config.py
│   │   ├── database.py
│   │   └── llm_client.py
│   ├── models/               
│   │   ├── chat_history.py
│   │   └── employee.py
│   ├── schemas/              
│   │   └── employee.py
│   ├── services/             
│   │   ├── chat_service.py
│   │   ├── employee_service.py
│   │   ├── query_service.py
│   │   └── sql_service.py
│   ├── static/               
│   │   ├── js/
│   │   │   ├── auth.js
│   │   │   ├── chat.js
│   │   │   ├── common.js
│   │   │   ├── dashboard.js
│   │   │   └── directory.js
│   │   ├── views/
│   │   │   ├── auth.html
│   │   │   ├── chat.html
│   │   │   ├── dashboard.html
│   │   │   ├── directory.html
│   │   │   └── modal.html
│   │   ├── index.html        
│   │   └── styles.css        
│   └── main.py               
├── .env                      
├── app.py                    
├── pyproject.toml           
├── requirements.txt          
└── README.md                 
```

---

## Getting Started

### 1. Prerequisites

- Python 3.10+
- Groq API Key ([Get one here](https://console.groq.com/))

### 2. Environment Setup

Clone the repository and navigate into the project directory:

```bash
git clone https://github.com/dhurka832/ai_employee_assistant.git
cd ai_employee_assistant
```

Create and activate a virtual environment:

```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# Linux / macOS
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Variables Configuration

Create or update the `.env` file in the root directory:

```env
GROQ_API_KEY=your_groq_api_key_here
```

### 4. Running the Application

Launch the application using `app.py`:

```bash
python app.py
```

Alternatively, run with Uvicorn directly:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open your browser and navigate to **`http://localhost:8000`**.

---

## Demo Credentials

For quick testing, click **"Demo"** on the login page or enter:

- **Email**: `hr.admin@company.com`
- **Password**: `hr.admin@123`

---

## API Reference

### Authentication Endpoints
- `POST /auth/login` - Authenticate user and retrieve session token.
- `GET /auth/me` - Fetch authenticated user profile.

### Employee Management Endpoints
- `GET /employees/stats` - Retrieve aggregate HR metrics and department counts.
- `GET /employees/search` - Search employee records with query filters (`query`, `department`, `designation`, `min_salary`, `max_salary`, `min_experience`, `max_experience`).
- `POST /employees/` - Create a new employee record.
- `PUT /employees/{id}` - Update an existing employee record.
- `DELETE /employees/{id}` - Delete an employee record.

### AI Assistant Endpoints
- `POST /chat/` - Process natural language questions using Text-to-SQL AI synthesis.
