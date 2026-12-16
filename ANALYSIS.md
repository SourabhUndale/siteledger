# SiteLedger code analysis (line numbers refer to the original files)

## Config files
| File / lines | What it does | Note |
|---|---|---|
| package.json | React 18, Recharts, lucide-react, Vite 6 | No Tailwind, no lockfile in the zip |
| vite.config.js 1-4 | React plugin only | Fine |
| index.html 1-13 | Meta tags, title, #root, loads main.jsx | Fine |
| main.jsx 1-7 | Mounts App in StrictMode, loads CSS | Fine |

## storage.js
| Lines | What it does | Note |
|---|---|---|
| 1 | localStorage key | |
| 3-22 | Demo project, 2 payments, 4 expenses | Real-looking client name ships as seed data |
| 24-31 | Load saved data over the demo data | Shallow merge; bad nested data is not checked |
| 33-35 | Save | BUG: no try/catch. A full quota throws and can blank the app |
| 37-45 | Download JSON backup | File date is UTC, not IST |
| 47-61 | Read and validate a backup | Checks only top-level shape |

## App.jsx
| Lines | What it does | Note |
|---|---|---|
| 1-10 | Imports | Eye, Clock3, initialData unused |
| 12-14 | money, dateLabel, today | BUG: today is UTC; before 5:30 AM IST it gives yesterday |
| 16-23 | Sidebar menu | 'settings' is missing from this list |
| 25-36 | UI state | |
| 38-43 | Auto-save, toast timer | |
| 44-50 | Totals | Pending goes negative if received > contract value |
| 52-65 | Add/edit expense, add payment, delete, update project | Payments cannot be edited or deleted |
| 66-67 | Page title | BUG: Settings page shows "Overview" as its title |
| 69-103 | Sidebar | Project switcher and "..." do nothing; Settings has no active state and does not close the mobile menu |
| 105-123 | Topbar | The ⌘K shortcut does not exist; search filters expenses only |
| 124-140 | Client/admin switch, page rendering | Client view keeps the admin sidebar; menu clicks do nothing visible. It is not security |
| 142-150 | Import input, modals, toast | |
| 152-198 | Overview | BUG: chart months are hardcoded Jul-Dec and all totals land in Dec. "This project" and "..." do nothing |
| 200-202 | StatCard | |
| 204-207 | ExpenseTable | |
| 209-213 | Expense register | BUG: deleting the last item of the filtered category leaves an empty list |
| 215-218 | Payments | |
| 220-223 | Bill gallery | BUG: PDF bills are drawn with <img>, so they show broken |
| 225-234 | Progress stages | |
| 236-238 | Reports and backup | |
| 240-245 | Settings form | No validation; empty name is allowed |
| 247-256 | Client preview | Payments here are not sorted by date |
| 258 | Field | |
| 260-279 | Expense modal | BUG: paid > bill amount fails silently. A 4 MB file grows to about 5.3 MB and can exceed the storage limit. A bill cannot be removed |
| 281-285 | Payment modal | |
| 287-289 | Modal | No Escape key or focus trap |
| 291 | Export | |

## styles.css
| Lines | What it does | Note |
|---|---|---|
| 1 | Google Fonts | |
| 2 | @import "tailwindcss" | BUG: not installed, build fails. Removed |
| 4-5 | Base | |
| 6-9 | Sidebar, topbar, content, buttons | |
| 10-15 | Cards, tables, pages, forms, modal, client view | Several 8-9px text sizes are hard to read |
| 16-19 | Responsive (1150, 850, 600px) | |

## Fix before the backend
Save errors, PDF preview, UTC date, Settings title, chart months, silent validation. Then move bill files to IndexedDB or server uploads.
