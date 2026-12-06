 🛡️ RiskGuard AI

Enterprise Risk Assessment & Compliance Management Platform

Identify • Assess • Monitor • Manage

RiskGuard AI is a full-stack web application designed to help organizations identify business risks, assess their impact, manage internal controls, and monitor compliance activities through a centralized platform.

---

 🚀 Key Features

 📊 Risk Management
- Create, view, update, and delete business risks.
- Calculate risk scores based on Likelihood and Impact.
- Automatically classify risk severity.
- Track risk owners, status, and mitigation plans.

 🔐 Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access for Admin and Analyst.
- Ownership-based data access and isolation.

 🛡️ Internal Controls
- Create and manage internal controls.
- Support Preventive, Detective, and Corrective controls.
- Link controls with identified business risks.
- Track control status and effectiveness.

 📋 Audit Logs
- Record important user activities.
- Track registration, login, logout, risk, and control operations.
- Maintain activity history with timestamps.

 📈 Dashboard & Analytics
- View total risks and open risks.
- Monitor High and Critical risk levels.
- Track internal controls.
- Visualize risk information through charts.

 🧹 Data Quality Analyzer
- Upload CSV datasets for analysis.
- Identify missing values and duplicate records.
- Generate data quality metrics and scores.

📑 Reports & Exports
- Export risk assessment data as CSV.
- Generate PDF risk assessment reports.
- Include risk details, scores, severity, owners, and mitigation plans.

---

 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI & Styling | CSS, Lucide React |
| Charts | Chart.js, React Chart.js 2 |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT, Passlib, Bcrypt |
| API Communication | REST APIs, Axios |
| Reporting | CSV, PDF |
| Version Control | Git, GitHub |

---

🏗️ Project Structure

- backend/ – FastAPI backend application
  - app/main.py – API routes and application logic
  - app/models.py – Database models
  - app/schemas.py – Request and response schemas
  - app/security.py – Authentication and security
  - app/database.py – Database configuration
  - app/audit.py – Audit logging
  - app/config.py – Application configuration

- frontend/ – React frontend application
  - src/components/ – Reusable UI components
  - src/context/ – Authentication context
  - src/pages/ – Application pages
  - src/api.js – API configuration
  - src/App.jsx – Application routing
  - src/styles.css – Application styling

- database/– Database-related files
- docs/ – Project documentation

---

⚙️ Installation & Setup
 1. Clone the Repository

Clone the repository from GitHub and navigate to the project folder.

2. Backend Setup

Navigate to the backend directory.

Create and activate a Python virtual environment.

Install the dependencies listed in requirements.txt.

Start the backend using the provided run.bat file.

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 3. Frontend Setup

Navigate to the frontend directory.

Install the dependencies using npm install.

Start the development server using npm run dev.

Frontend URL: http://localhost:5173

---

 👥 User Roles

| Feature | Admin | Analyst |
|---|:---:|:---:|
| View all users' risks | ✅ | ❌ |
| Manage own risks | ✅ | ✅ |
| View all internal controls | ✅ | ❌ |
| Manage own controls | ✅ | ✅ |
| View audit logs | All activities | Own activities |
| Access dashboard | ✅ | ✅ |
| Generate reports | ✅ | ✅ |

---

🔒 Security

- JWT-based authentication.
- Password hashing.
- Role-based authorization.
- Ownership-based record access.
- CSV formula injection protection.
- Environment-based configuration.

---

 🎯 Project Objective

The objective of RiskGuard AI is to simplify enterprise risk assessment and compliance management by providing a centralized platform for risk tracking, internal control monitoring, audit logging, data quality analysis, and reporting.

---

👨‍💻 Developer

**Hemanth Kumar Divvela**

GitHub: https://github.com/Heus143

---

Project Status

Core application development and functional testing completed.

Live deployment: Coming Soon 🚀

---

⭐ If you find this project interesting, consider giving it a star!
