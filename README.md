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

<img width="1920" height="1020" alt="register" src="https://github.com/user-attachments/assets/c8186d0a-1893-454a-bf83-340d86dbf3ec" />


<img width="1920" height="1020" alt="login" src="https://github.com/user-attachments/assets/88b1b228-0374-4f51-a850-7c996669ce80" />

**2. HR Dashboard Overview** | **Department Distribution**

<img width="1920" height="1020" alt="HR-dashboard" src="https://github.com/user-attachments/assets/6eaef87a-5870-4114-955d-cd8c5c855154" />

**3. Protected Employee Directory** 

<img width="1920" height="1020" alt="employee-directory" src="https://github.com/user-attachments/assets/678de04d-889f-42b0-952f-44b3f4387b41" />

**4. AI Assistant & Hybrid RAG Chat** 

<img width="1920" height="1020" alt="rag-assitant" src="https://github.com/user-attachments/assets/2cb945c4-c02c-4264-b78f-f3db47e92320" />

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


