# HR AI Assistant - Employee Intelligence & Policy RAG Platform

A modern, full-stack HR Management Platform powered by **FastAPI**, **Groq Llama-3.3**, **ChromaDB**, and **Bootstrap 5**. The application integrates JWT-authenticated employee database management with an intelligent Hybrid AI Engine capable of natural language Text-to-SQL queries and vector document Retrieval-Augmented Generation (RAG).

---

## 🌟 Key Features

- **🔐 JWT Authentication & RBAC**:
  - Secure user login and registration with password hashing (`bcrypt`).
  - Session verification (`/auth/me`) and role-based access control.
  - Pre-seeded Demo HR Admin account for instant testing.

- **📊 Comprehensive HR Overview & Analytics**:
  - Live metric cards: Total Employees, Average Salary, Average Experience, and Department Count.
  - Full-width **Department Distribution** visualizer displaying headcount breakdown by department.

- **👥 Protected HR Directory & Multi-Filter Search**:
  - Structured search filtering by Keyword/Name, Department, Designation, Salary Range, and Experience.
  - Complete Employee CRUD operations: Add, Edit, and Delete employee records directly from the UI modal.

- **🤖 Hybrid AI Query Engine**:
  - **Text-to-SQL Synthesis**: Automatically translates natural language questions (e.g., *"Who earns more than $80,000?"*) into executable SQL queries.
  - **Vector Policy RAG**: Queries company policy documentation using **ChromaDB** vector similarity search to answer leave, refund, and benefit queries with exact page citations.
  - **Hybrid Resolution**: Combines structured database record retrieval and unstructured document RAG in a unified AI conversation interface.

---

## 📸 Screenshots & UI Preview

**1. Authentication** 
!(register.jpg)
!(login.jpg)
**2. HR Dashboard Overview** | **Department Distribution**
!(HR-dashboard.jpg)
**3. Protected Employee Directory** 
!(employee-directory.jpg)
**4. AI Assistant & Hybrid RAG Chat** 
!(rag-assitant.jpg)
---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Backend Framework** | [FastAPI]
| **AI / LLM Service** | [Groq API] (`llama-3.3-70b-versatile`) 
| **Vector Store** | [ChromaDB]
| **Database & ORM** | [SQLAlchemy] (SQLite / PostgreSQL) 
| **Authentication** | [PyJWT] & [Passlib]
| **Frontend UI** | HTML5, JavaScript (ES6), [Bootstrap 5], [Bootstrap Icons], [Marked.js]
| **ASGI Server** | [Uvicorn]

---

## 📂 Project Architecture

```
ai_employee_assistant/
├── app/
│   ├── api/                  
│   │   ├── auth.py
│   │   ├── chat.py
│   │   ├── employee.py
│   │   └── rag_chat.py
│   ├── core/                 
│   │   ├── database.py
│   │   ├── config.py
│   │   └── security.py
│   ├── models/               
│   │   ├── user.py
│   │   ├── employee.py
│   │   └── chat_history.py
│   ├── schemas/              
│   ├── services/             
│   │   ├── auth_service.py
│   │   ├── employee_service.py
│   │   ├── hybrid_service.py
│   │   ├── rag_service.py
│   │   └── sql_service.py
│   ├── static/               
│   │   ├── index.html        
│   │   ├── app.js            
│   │   └── styles.css        
│   └── main.py               
├── docs/
│   └── screenshots/          
├── documents/                
├── vector_store/             
├── .env                      
├── app.py                    
├── pyproject.toml           
├── requirements.txt          
└── README.md                 
```
---

## 🚀 Getting Started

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
DB_HOST=localhost
DB_PORT=5432
DB_NAME=employee_assistant
DB_USER=postgres
DB_PASSWORD=your_password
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

Open your browser and navigate to:
👉 **`http://localhost:8000`**

---

## 🔑 Demo Credentials

For quick testing without creating a new account, click **"Fill Demo Credentials"** on the login page or use:

- **Email**: `hr.admin@company.com`
- **Password**: `admin@123`

---

## 📡 API Reference

### Authentication Endpoints
- `POST /auth/register` - Create a new user account.
- `POST /auth/login` - Authenticate and retrieve JWT Bearer token.
- `GET /auth/me` - Fetch currently authenticated user profile.

### Employee Management Endpoints
- `GET /employees/stats` - Retrieve aggregate HR metrics and department counts.
- `GET /employees/search` - Search employee records with query filters (`query`, `department`, `designation`, `min_salary`, `max_salary`, `min_experience`, `max_experience`).
- `POST /employees/` - Create a new employee record.
- `PUT /employees/{id}` - Update an existing employee record.
- `DELETE /employees/{id}` - Delete an employee record.

### AI Assistant Endpoints
- `POST /chat/` - Process natural language questions using the Hybrid AI Engine (Text-to-SQL + Vector RAG).

---


