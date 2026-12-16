# SiteLedger

## Run locally (Node 20.6+ and MongoDB)
```
cd backend
npm install
cp .env.example .env     # set JWT_SECRET and SEED_PASSWORD
npm run seed
npm run dev              # http://localhost:4000

cd ../frontend           # second terminal
npm install
npm run dev              # http://localhost:5173
```
Sign in as admin@ / manager@ / client@siteledger.local with your SEED_PASSWORD.

## Moving your Phase 1 data
In the old app choose Export backup. In the new app sign in as admin, open Reports & backup and choose Restore. It replaces the current records.

## Deploy (VPS)
- `npm run build` in both folders; run the API with `npm start` under PM2, with NODE_ENV=production.
- Nginx: serve `frontend/dist`, proxy `/api` to port 4000, set `client_max_body_size 30m`. HTTPS is required (secure cookie).
- Back up MongoDB and UPLOAD_DIR together. Change the seeded passwords.

## Tests
`cd backend && npm test` (needs MongoDB; drops the `siteledger_test` database).

## Not in the UI yet
User management, editing or deleting payments, and choosing between several projects. The API supports all three.
