# Contact Book with Authentication

A contact manager where each user has a private address book.

## Features
- Registration and login with hashed passwords and JWT
- Create, view, edit and delete contacts
- Search by name, email or phone
- Grouping and filtering by category
- Users can access only their own contacts

## Tech stack
FastAPI, Pydantic, SQLAlchemy, Alembic, SQLite, PyJWT, pwdlib, pytest, HTML/CSS/JavaScript

## Setup (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
Copy-Item .env.example .env   # then set SECRET_KEY in .env
alembic upgrade head
uvicorn app.main:app --reload
```

In a second terminal:
```powershell
cd frontend
python -m http.server 5500
```
Open http://localhost:5500. API docs: http://127.0.0.1:8000/docs


## API
| Method | Path | Purpose |
|---|---|---|
| POST | /auth/register | Create an account (JSON) |
| POST | /auth/login | Get a token (form data; username is the email) |
| GET | /auth/me | Current user |
| GET | /contacts | List; optional `search` and `category` |
| POST | /contacts | Create |
| GET | /contacts/{id} | View |
| PATCH | /contacts/{id} | Update |
| DELETE | /contacts/{id} | Delete |
