# API Quick Reference

Base URL: `http://localhost:8000/api`

Most endpoints below require `Authorization: Bearer <access_token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create analyst account |
| POST | `/auth/login` | Obtain access token |
| GET | `/auth/me` | Current user |
| GET | `/users` | List users (admin only) |
| GET/POST | `/risks` | List/create risks |
| GET/PUT/DELETE | `/risks/{id}` | Read/update/delete risk |
| GET/POST | `/controls` | List/create controls |
| PUT/DELETE | `/controls/{id}` | Update/delete control |
| GET | `/audit-logs` | Recent audit events |
| GET | `/analytics` | Dashboard summary |
| POST | `/data-quality/analyze` | Analyze uploaded CSV |
| GET | `/reports/risks.csv` | Download CSV |
| GET | `/reports/risks.pdf` | Download PDF |

Interactive OpenAPI documentation: `/docs`.
