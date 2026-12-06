# RiskGuard AI — Enterprise Risk & Compliance Management

A portfolio MVP demonstrating risk identification, risk scoring, internal control tracking, data quality checks, audit activity logging, analytics and report exports.

## Technology
- Frontend: React, Vite, React Router, Axios, Chart.js
- Backend: Python, FastAPI, SQLAlchemy
- Database: SQLite by default; MySQL supported through `DATABASE_URL`
- Analytics: Pandas
- Reports: ReportLab

## Requirements
- Python 3.10+
- Node.js 18+
- npm
- Optional: MySQL Server

## 1. Start the backend (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```
Backend: http://localhost:8000  
API docs: http://localhost:8000/docs

If PowerShell blocks activation, use:
```powershell
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

## 2. Start the frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## 3. First use
1. Open http://localhost:5173/register and create an account.
2. Sign in.
3. Add risks in Risk Register.
4. Add controls and optionally link them to risks.
5. Upload a CSV in Data Quality Analyzer.
6. Review recorded actions in Audit Logs.
7. Export CSV/PDF reports.

Public registration intentionally creates `analyst` users only. To promote a local test account to admin, use a database client and run:
```sql
UPDATE users SET role='admin' WHERE email='your-email@example.com';
```
Restart or sign in again after changing the role.

## MySQL configuration (optional)
Create the database:
```sql
CREATE DATABASE riskguard_db;
```
Edit `backend/.env`:
```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/riskguard_db
SECRET_KEY=replace-with-a-long-random-secret
ACCESS_TOKEN_EXPIRE_MINUTES=720
CORS_ORIGINS=http://localhost:5173
```
Tables are created by SQLAlchemy at backend startup. Do not commit `.env` or production secrets.

## Risk scoring
Risk score = Likelihood (1–5) × Impact (1–5)
- 1–4: Low
- 5–9: Medium
- 10–16: High
- 17–25: Critical

These thresholds are a sample portfolio methodology, not a regulatory standard. Risk scores are decision-support indicators and require review by an accountable risk owner.

## Implemented modules
- Registration, login and token-based authentication
- Analyst accounts; administrator-only user listing endpoint
- Risk create/read/update/delete and severity calculation
- Control create/read/update/delete and risk linking
- Audit log for key actions
- Dashboard analytics
- CSV data quality analysis (5 MB upload limit)
- Risk register CSV export and risk summary PDF export

## Important limitations
- This is an educational portfolio MVP, not a certified GRC/compliance platform.
- It does not establish legal or regulatory compliance.
- Authentication uses bearer JWTs; production deployment needs hardened secret management, HTTPS, rate limiting, password reset, stronger authorization policies and security review.
- The sample data quality score is a simple heuristic and should not be interpreted as an industry-standard score.
- No external AI/LLM is required in this version; do not describe it as AI-powered decision-making. The scoring engine is deterministic and rule-based.
- Run the full end-to-end test plan before claiming every module works in your environment.

## Suggested final verification checklist
- Register and login with a new account
- Create, edit, filter and delete risks
- Confirm risk score/severity calculations
- Create, update and delete controls
- Upload a CSV containing missing and duplicate values
- Verify audit events are recorded
- Check dashboard totals and charts
- Download and open CSV/PDF reports
- Test invalid login, invalid CSV and unauthenticated API requests
