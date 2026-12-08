# Wadley Eugene Personal Website

A premium dark personal portfolio with a private loan agreement manager.

## Frontend

```bash
npm install
npm run dev
npm run build
```

## Backend

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Set a strong `ADMIN_PASSWORD` and random `JWT_SECRET` in `.env`. SMTP variables are optional and only enable payment reminder emails.

SQLite is used for development. Use PostgreSQL, encrypted storage, HTTPS, and reviewed templates before production use.

## Loan agreement notice

Late fees are configurable and disabled by default. The system does not determine whether a fee is lawful in a jurisdiction. Governing state law, disclosure, and legal review are required before use.
