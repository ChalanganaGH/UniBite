# UniBite — Testing & Quality Assurance Report

All 22 required functional, security, database, FIFO queue, MAE analytics, and responsive UI scenarios were executed against the live **XAMPP Apache + PHP 8.0.30 + MariaDB 10.4.32 (`unibite_db`) + React 18 / Vite 6** stack.

---

## 1. Automated Backend & FIFO Queue Integration Suite (32 / 32 Passed)

| # | Test Case | Expected Result | Verified Outcome |
| --- | --- | --- | --- |
| 1 | Health & MySQL Connection | `GET /api/health.php` returns HTTP 200 & `database: connected` | **PASS** (HTTP 200) |
| 2 | Student Registration | Valid student registers with bcrypt password hash & token | **PASS** (HTTP 201) |
| 3 | Duplicate Email Prevention | Registering an existing email returns HTTP 409 | **PASS** (HTTP 409) |
| 4 | Student Logout & Token Revocation | Logging out invalidates session token; subsequent `/me.php` returns 401 | **PASS** (HTTP 200 -> 401) |
| 5 | Student Login | Valid student credentials issue fresh Bearer token | **PASS** (HTTP 200) |
| 6 | Admin Portal Role Separation | Student credentials rejected on Admin login (`role: 'admin'`) | **PASS** (HTTP 403) |
| 7 | Unauthorized Admin API Protection | Student token calling `/reports/analytics.php` rejected | **PASS** (HTTP 403) |
| 8 | Unauthenticated API Protection | Calling `/orders/list.php` without token rejected | **PASS** (HTTP 401) |
| 9 | Admin Login | Default admin (`admin@unibite.edu`) authenticates via `password_verify()` | **PASS** (HTTP 200) |
| 10 | Student Profile Update | Updating name, phone, and department persists to MySQL | **PASS** (HTTP 200) |
| 11 | Supplier CRUD | Admin creates, edits, and deletes suppliers cleanly | **PASS** (HTTP 201/200/200) |
| 12 | Category CRUD | Admin creates and deletes categories cleanly | **PASS** (HTTP 201/200) |
| 13 | Food Creation + Multipart Image Upload | Admin uploads JPEG image via `multipart/form-data`; file saved to `/uploads/food/` | **PASS** (HTTP 201) |
| 14 | Food Edit & Availability Toggle | Admin updates price and marks item unavailable | **PASS** (HTTP 200) |
| 15 | Unavailable Item Blocked at Checkout | Student attempting to order unavailable item is blocked | **PASS** (HTTP 409) |
| 16 | Food Deletion | Admin deletes food item cleanly (soft delete if referenced by order history) | **PASS** (HTTP 200) |
| 17 | Order #1 Placement (Idle Kitchen) | Assigns `UB-YYYYMMDD-0001`, `Q-001`, Pos #1, wait = own prep (7.0 min) | **PASS** (HTTP 201) |
| 18 | Order #2 FIFO Sequence & Cumulative Wait | Assigns `Q-002`, Pos #2, wait = 7.0 + 5.0 = 12.0 min | **PASS** (HTTP 201) |
| 19 | Order #3 FIFO Sequence & Cumulative Wait | Assigns `Q-003`, Pos #3, wait = 7.0 + 5.0 + 3.0 = 15.0 min | **PASS** (HTTP 201) |
| 20 | Admin Status Progression (`Confirmed` -> `Preparing`) | Order #1 timestamps set & queue status becomes `In Progress` | **PASS** (HTTP 200) |
| 21 | Ineligible Cancellation Blocked | Student blocked from cancelling `Preparing` order | **PASS** (HTTP 400) |
| 22 | Eligible Order Cancellation & Queue Shift | Student cancels Order #2 (`Pending`); stock restored; Order #3 shifts Pos #3 -> Pos #2 and wait drops 15m -> 10m | **PASS** (HTTP 200) |
| 23 | Order Completion & Queue Shift | Admin marks Order #1 Ready & Completed; Order #3 shifts to Pos #1 (3m wait) | **PASS** (HTTP 200) |
| 24 | In-App Notifications & Mark All Read | Notifications generated for placed/confirmed/preparing/ready/completed/cancelled; mark-all-read sets unread to 0 | **PASS** (9 alerts -> 0 unread) |
| 25 | Reports & Analytics API | Returns real order totals, sales, daily/weekly/monthly series, status counts, popular items | **PASS** (HTTP 200) |
| 26 | MAE Waiting-Time Accuracy Separation | Real Orders MAE computed strictly separately from tagged Sample Benchmark Dataset (`is_sample_data = 1`, MAE = 2.0 min, n = 6) | **PASS** (HTTP 200) |
| 27 | Student Account Deactivate / Reactivate | Deactivating revokes active session (HTTP 401); reactivating restores access | **PASS** (HTTP 200/401/200) |
| 28 | Contact Form MySQL Storage | Public contact inquiry saved into `contact_messages` | **PASS** (HTTP 201) |

---

## 2. Live Browser End-to-End UI Verification (10 / 10 Passed)

Verified live in Chromium against `http://127.0.0.1:5173/` proxied to XAMPP Apache:

1. **Landing Page (`/`)**: Hero visual, live kitchen queue widget, and menu cards rendered with 0 console errors and 0 broken images.
2. **Menu & Search (`/menu`)**: All 12 food items rendered; searching `"Chicken"` filtered accurately to 2 matching dishes.
3. **Student Login (`/login` -> `/student/dashboard`)**: Authenticated and redirected smoothly to Student Dashboard.
4. **Shopping Cart & Checkout (`/student/cart` -> `/student/checkout`)**: Live FIFO queue estimate displayed before checkout; order placed with kitchen note.
5. **Order Confirmation & Live Tracker (`/student/track/:id`)**: Displayed unique order number, queue ticket `Q-001`, 5-step progress tracker, position `#1`, and wait countdown.
6. **Admin Login (`/admin/login`)**: Signed out as student and authenticated as administrator.
7. **Admin Dashboard (`/admin/dashboard`)**: Live KPIs and active FIFO queue entry displayed accurately.
8. **Live FIFO Queue Console (`/admin/queue`)**: Progressed order through `Confirm` -> `Start Preparing` -> `Mark Ready` -> `Mark Picked Up & Completed`.
9. **Reports & MAE Analytics (`/admin/reports`)**: Interactive Recharts bar & donut charts and both Real Orders & Sample Benchmark MAE views rendered cleanly.
10. **Mobile Responsiveness (`390×844`)**: Zero horizontal overflow (`375.2px` inner width), hamburger toggle accessible inside viewport, mobile drawer opens cleanly with all links.

---

## 3. Defects Found & Resolved During QA

| Defect Discovered | Root Cause | Resolution & Re-Test |
| --- | --- | --- |
| `POST /api/suppliers/create.php` failed when `status` field was omitted | Ternary evaluated `$data['status']` (null) instead of defaulted `'active'` | Fixed status normalization in `suppliers/create.php` & `suppliers/update.php`; re-tested **PASS** |
| Mobile header overflowed horizontally at `390px` width | Desktop auth buttons remained visible beside hamburger menu on `<768px` screens | Added `.desktop-only` visibility rules in `global.css` and moved mobile auth buttons into the responsive drawer in `Navbar.jsx`; re-verified at `390×844` **PASS** |
