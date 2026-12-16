# API (base /api/v1)
Send `Authorization: Bearer <accessToken>` (15 min). The refresh token is an httpOnly cookie (7 days, single use).
Errors: `{ "error": { "code", "message" } }`: 400, 401, 403, 404, 409, 413, 429.
Money is in rupees in the API and integer paise in the database. Dates are YYYY-MM-DD.
`:p` = /projects/:projectId. A = admin, M = manager, C = client. Non-admins only reach projects they are members of.

| Method and path | Roles | Purpose |
|---|---|---|
| POST /auth/login, /auth/refresh, /auth/logout | public | Session (login is rate limited) |
| GET /auth/me, POST /auth/change-password | A M C | Profile and permissions |
| GET, POST /users; PATCH /users/:id | A | Create, change role, deactivate, reset password |
| GET /projects, GET :p | A M C | List / read |
| POST /projects, PATCH :p | A | Create / edit |
| PUT :p/progress | A M | `{completedStages}` |
| PUT :p/members | A | `{userIds}` |
| GET :p/summary | A M C | Totals |
| GET :p/expenses?q&category&page&limit | A M C | Clients get no notes or creator |
| POST :p/expenses | A M | Status is calculated by the server |
| PATCH :p/expenses/:id | A, M (own) | Needs `version`; 409 if stale |
| DELETE :p/expenses/:id | A | Soft delete |
| GET :p/expenses/:id/bill | A M C | Download |
| PUT :p/expenses/:id/bill | A, M (own) | multipart field `bill`, image or PDF, 4 MB |
| GET :p/payments | A M C | List |
| POST :p/payments; PATCH, DELETE :p/payments/:id | A | Manage (soft delete) |
| GET :p/backup; POST :p/restore | A | JSON with bills; restore accepts Phase 1 files |
| GET :p/audit | A | Last 200 changes |
