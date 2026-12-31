# UniBite — Smart Campus Food Ordering & Queue Management System

> **A Smarter Way to Order. Less Waiting, More Living.**

UniBite is a full-stack university canteen food ordering and smart FIFO queue management web application built with **React + Vite**, **PHP 8 REST APIs**, and **MySQL (XAMPP)**. It eliminates peak-hour canteen congestion by letting students order ahead for pickup, track live FIFO queue numbers and transparent waiting-time estimates, receive in-app status alerts, and enabling canteen administrators to manage operations, suppliers, menus, queues, analytics, and waiting-time accuracy (MAE).

---

## 1. Project Objectives

1. **Eliminate Physical Canteen Queues**: Allow students to browse live menu availability and place campus pickup orders from anywhere on campus.
2. **Fair FIFO Queue Processing**: Automatically issue sequential, duplicate-free daily queue numbers (`Q-001`, `Q-002`, ...) using transactional database locking (`SELECT ... FOR UPDATE`).
3. **Explainable Waiting-Time Estimation**: Calculate real-time waiting estimates directly on the PHP backend from actual MySQL queue records, dynamically recalculating whenever orders start cooking, finish, or cancel.
4. **Scientific Waiting-Time Accuracy Evaluation (MAE)**: Measure prediction accuracy via **Mean Absolute Error (MAE)** using real order timestamps, with clear separation between real customer orders and sample benchmark records.
5. **Centralized Admin Operations**: Provide canteen administrators with a unified dashboard to manage students, suppliers (no separate supplier portal), food items with image uploads, categories, orders, live FIFO queue, and visual analytics.

---

## 2. Main Features

### Public Website
- Premium 10-section landing page with live kitchen queue status banner, How It Works, FIFO Queue formula explanation, Student Benefits, and live menu preview.
- Public Food Menu with search, category filter, Today's Specials, Popular Picks, availability filter, and sorting.
- About & Queue Methodology page and MySQL-backed Contact form.

### Student Portal (Protected Student Routes)
- **Authentication**: Registration (with duplicate email & student ID checks), login, logout, bcrypt password hashing, Bearer token session management.
- **Student Dashboard**: Welcome banner, active order progress tracker, live queue position, estimated wait time, order statistics, featured food, and recent orders.
- **Shopping Cart & Checkout**: Quantity adjustments, live menu stock/availability validation, pre-order FIFO waiting-time preview, kitchen notes, instant order & queue confirmation.
- **Live Queue Tracker**: Visual 5-stage progress bar (`Pending` → `Confirmed` → `Preparing` → `Ready for Pickup` → `Completed`), auto-refreshing queue position and countdown every 8 seconds.
- **Eligible Order Cancellation**: Students may cancel orders in `Pending` or `Confirmed` states; cancelling restores stock and shifts remaining queued orders forward automatically.
- **In-App Notifications**: Unread counter and real-time notifications for placed, confirmed, preparing, ready, completed, and cancelled events.
- **Order History & Profile Management**: Filterable order history, profile editing, and password change.

### Administrator Dashboard (Protected Admin Routes)
- **Overview KPIs**: Total students, menu items, low-stock alerts, total/pending/completed orders, real revenue, active FIFO queue, and recent orders.
- **Live FIFO Queue Console**: Real-time cooking queue ordered strictly FIFO with one-click Confirm → Start Preparing → Mark Ready → Complete transitions and pickup counter panel.
- **Order Management**: Search, filter by status, inspect items/notes, advance statuses, or cancel orders.
- **Food & Category Management**: Full CRUD, secure multipart image uploads (JPG/PNG/WEBP/GIF up to 5 MB), availability toggle, stock tracking, Today's Special and Popular flags, supplier association.
- **Supplier Management**: Admin-managed supplier CRUD with linked dish counts (no third login portal).
- **Student Management**: Search registered students, view order counts and spend, activate/deactivate accounts (immediately revoking active tokens).
- **Reports, Visual Analytics & MAE Accuracy**: Interactive Recharts bar & donut charts (Daily/Weekly/Monthly revenue & volume, status breakdown, top food performance) plus dedicated **Waiting-Time Accuracy (MAE)** report.

> **Out of Scope (Intentionally Excluded)**: Online payment gateways, home delivery, GPS tracking, and AI food recommendations.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router v6, Axios, Recharts, Lucide React, HTML5, CSS3 (Custom Design Tokens) |
| **Backend** | PHP 8.0+ (REST-style JSON endpoints), PDO Prepared Statements, `password_hash()` / `password_verify()` |
| **Database** | MySQL / MariaDB 10.4+ (`unibite_db`, InnoDB, foreign keys, composite unique constraints) |
| **Local Server** | XAMPP (Apache + MySQL + phpMyAdmin) |

---

## 4. System Architecture & Database Design

- **System Architecture Diagram**: See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **Database ER Diagram & Constraints**: See [`docs/ER_DIAGRAM.md`](docs/ER_DIAGRAM.md)
- **QA Testing Checklist & Verified Results**: See [`docs/TESTING_CHECKLIST.md`](docs/TESTING_CHECKLIST.md)

### Database Tables (`unibite_db`)
1. `users` — Students and Administrators (`role ENUM('student','admin')`)
2. `user_sessions` — SHA-256 hashed Bearer auth tokens with expiry
3. `suppliers` — Admin-managed canteen vendors
4. `food_categories` — Menu categories with slug and sort order
5. `food_items` — Menu items, prices, prep times, stock, image paths, soft-delete flag
6. `orders` — Orders with lifecycle timestamps (`placed_at`, `confirmed_at`, `preparing_started_at`, `ready_at`, `completed_at`, `cancelled_at`) and `is_sample_data` flag
7. `order_items` — Line items with price/name snapshot at order time
8. `queue` — Daily FIFO queue (`UNIQUE(queue_date, queue_sequence)` and `UNIQUE(queue_date, queue_number)`)
9. `order_timing_records` — Initial & current estimated wait, actual prep/wait time, and absolute error for MAE
10. `notifications` — In-app student notifications with read status
11. `contact_messages` — Contact page inquiries

---

## 5. Folder Structure

```text
UniBite/
├── backend/
│   ├── .htaccess
│   ├── config/
│   │   ├── cors.php
│   │   ├── database.php
│   │   └── helpers.php
│   ├── middleware/
│   │   └── auth.php
│   ├── services/
│   │   ├── NotificationService.php
│   │   └── QueueService.php
│   ├── api/
│   │   ├── health.php
│   │   ├── auth/            (register, login, logout, me)
│   │   ├── students/        (profile, change-password, dashboard, list, toggle-status)
│   │   ├── suppliers/       (list, create, update, delete)
│   │   ├── categories/      (list, create, update, delete)
│   │   ├── food/            (list, detail, create, update, delete, upload-image)
│   │   ├── orders/          (create, list, detail, update-status, cancel)
│   │   ├── queue/           (list, position, estimate, summary)
│   │   ├── notifications/   (list, mark-read)
│   │   ├── reports/         (analytics, mae)
│   │   └── contact/         (submit)
│   └── uploads/food/        (Food item photography & admin uploads)
├── database/
│   ├── schema.sql           (DDL tables, keys, indexes)
│   ├── seed.sql             (Default admin, sample students, suppliers, menu, tagged MAE sample data)
│   ├── database.sql         (Combined schema + seed for one-click phpMyAdmin import)
│   └── setup.php            (CLI initializer using PDO)
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/images/       (hero-canteen.jpg)
│   └── src/
│       ├── api/client.js
│       ├── context/         (AuthContext, CartContext, ToastContext)
│       ├── styles/          (tokens.css, global.css)
│       ├── components/      (Navbar, Footer, Sidebar, DashboardLayout, FoodCard, OrderCard, StatusBadge, OrderProgressTracker, NotificationPanel, LoadingSpinner, ConfirmDialog, ErrorMessage, EmptyState, ProtectedRoute)
│       └── pages/
│           ├── public/      (HomePage, MenuPage, AboutPage, ContactPage, LoginPage, RegisterPage, AdminLoginPage)
│           ├── student/     (StudentDashboard, FoodDetailPage, CartPage, CheckoutPage, MyOrdersPage, TrackOrderPage, NotificationsPage, StudentProfilePage)
│           └── admin/       (AdminDashboard, QueueManagement, ManageOrders, ManageFood, ManageCategories, ManageSuppliers, ManageStudents, ReportsAnalytics)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── ER_DIAGRAM.md
│   └── TESTING_CHECKLIST.md
└── README.md
```

---

## 6. Installation & XAMPP Setup Guide

### Prerequisites
- **XAMPP** (Apache + MySQL + PHP 8.0+)
- **Node.js 18+** & **npm**

### Step 1: Link or Copy Project into XAMPP `htdocs`
To expose the PHP backend at `http://localhost/UniBite/backend/api/`, either copy the `UniBite` folder to `C:\xampp\htdocs\UniBite` or create a Windows directory junction (keeps a single source of truth):
```cmd
mklink /J "C:\xampp\htdocs\UniBite" "C:\Users\chala\OneDrive\Desktop\mine new project se\UniBite"
```

### Step 2: Start Apache & MySQL in XAMPP
Open the **XAMPP Control Panel** and click **Start** on both **Apache** and **MySQL**.

### Step 3: Import the MySQL Database (`unibite_db`)
**Option A — phpMyAdmin (GUI):**
1. Visit `http://localhost/phpmyadmin`.
2. Click **Import**, select `UniBite/database/database.sql`, and click **Go**.

**Option B — Automated PHP Setup Script (CLI):**
```powershell
C:\xampp\php\php.exe -c C:\xampp\php\php.ini database\setup.php
```

> Database credentials default to XAMPP settings (`host=127.0.0.1`, `port=3306`, `dbname=unibite_db`, `user=root`, `pass=""`). Override via environment variables `UNIBITE_DB_HOST`, `UNIBITE_DB_PORT`, `UNIBITE_DB_NAME`, `UNIBITE_DB_USER`, `UNIBITE_DB_PASS` if needed.

### Step 4: Verify Backend Health
Open `http://localhost/UniBite/backend/api/health.php`. You should see `"status": "healthy"` and `"database": "connected"`.

### Step 5: Install & Run the React Frontend
```powershell
cd UniBite\frontend
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser. Vite proxies `/api` and `/uploads` automatically to `http://127.0.0.1/UniBite/backend`.

---

## 7. Default Account Credentials

Created safely via `database/seed.sql` and `database/setup.php` using PHP `password_hash(..., PASSWORD_BCRYPT)`:

| Role | Portal URL | Email | Password |
| --- | --- | --- | --- |
| **Administrator** | `/admin/login` | `admin@unibite.edu` | `Admin@1234` |
| **Sample Student 1** | `/login` | `alex.perera@student.unibite.edu` | `Student@1234` |
| **Sample Student 2** | `/login` | `maya.silva@student.unibite.edu` | `Student@1234` |
| **Sample Student 3** | `/login` | `liam.fernando@student.unibite.edu` | `Student@1234` |

*(Change the default administrator password in **Admin Profile** before deploying to any shared network.)*

---

## 8. Smart FIFO Queue Algorithm & Waiting-Time Formula

Implemented in [`backend/services/QueueService.php`](backend/services/QueueService.php):

### 1. Atomic FIFO Ticket Generation
Inside a database transaction, `enqueueOrder()` locks today's queue sequence via `SELECT COALESCE(MAX(queue_sequence), 0) FROM queue WHERE queue_date = CURDATE() FOR UPDATE`, guaranteeing unique daily queue numbers (`Q-001`, `Q-002`, ...) even under concurrent orders.

### 2. Multi-Item Order Preparation Time Rule
Because multiple dishes can cook partially in parallel and batch quantities scale sub-linearly:
- Per line item with base prep time $p_i$ and quantity $q_i$:
  $$\text{ItemPrep}_i = p_i + (q_i - 1) \times 0.35 \times p_i$$
- Sorting line prep times descending ($t_1 \ge t_2 \ge \dots \ge t_k$):
  $$\text{OrderPrep} = \max\!\left(2.0,\; t_1 + 0.5 \times \sum_{j=2}^{k} t_j\right)$$

### 3. Dynamic Estimated Waiting Time
Active queue entries (`Pending`, `Confirmed`, `Preparing` on today's date, excluding `Ready for Pickup`, `Completed`, `Cancelled`) are ordered strictly FIFO (`In Progress` first, then `queue_sequence ASC`):
- For an active `Preparing` order:
  $$\text{RemainingPrep} = \max\!\left(1.0,\; \text{EstimatedPrep} - \text{ElapsedMinutesSinceStart}\right)$$
- For any queued order $k$:
  $$\text{EstimatedWait}_k = \text{RemainingPrep}_{\text{active}} + \sum_{\text{orders ahead of } k} \text{EstimatedPrep} + \text{EstimatedPrep}_k$$
- When the kitchen is idle (no orders ahead), $\text{EstimatedWait}_k = \text{EstimatedPrep}_k$.

### 4. Waiting-Time Accuracy — Mean Absolute Error (MAE)
When an order reaches `Ready for Pickup` (or `Completed`), UniBite computes:
- $\text{ActualWait} = \text{ready\_at} - \text{placed\_at}$ (in minutes)
- $\text{AbsoluteError} = |\text{ActualWait} - \text{InitialEstimatedWait}|$
- $\text{MAE} = \frac{\sum \text{AbsoluteError}}{N}$

Sample benchmark records seeded for academic MAE inspection are explicitly flagged (`is_sample_data = 1`) and displayed separately from real customer orders.

---

## 9. REST API Documentation Summary

All endpoints return JSON `{ "success": boolean, "message": string, "data": ... }` with proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `422`, `500`). Protected routes require `Authorization: Bearer <token>`.

| Group | Endpoints |
| --- | --- |
| **Health** | `GET /api/health.php` |
| **Auth** | `POST /api/auth/register.php`, `POST /api/auth/login.php`, `POST /api/auth/logout.php`, `GET /api/auth/me.php` |
| **Students** | `GET/PUT /api/students/profile.php`, `POST /api/students/change-password.php`, `GET /api/students/dashboard.php`, `GET /api/students/list.php` (Admin), `POST /api/students/toggle-status.php` (Admin) |
| **Suppliers** | `GET /api/suppliers/list.php`, `POST /api/suppliers/create.php`, `PUT /api/suppliers/update.php`, `POST/DELETE /api/suppliers/delete.php` (Admin) |
| **Categories** | `GET /api/categories/list.php`, `POST /api/categories/create.php`, `PUT /api/categories/update.php`, `POST/DELETE /api/categories/delete.php` (Admin) |
| **Food** | `GET /api/food/list.php`, `GET /api/food/detail.php`, `POST /api/food/create.php` (Admin, multipart), `POST /api/food/update.php` (Admin, multipart), `POST/DELETE /api/food/delete.php` (Admin), `POST /api/food/upload-image.php` (Admin) |
| **Orders** | `POST /api/orders/create.php` (Student), `GET /api/orders/list.php`, `GET /api/orders/detail.php`, `POST /api/orders/update-status.php` (Admin), `POST /api/orders/cancel.php` |
| **Queue** | `GET /api/queue/summary.php`, `POST/GET /api/queue/estimate.php`, `GET /api/queue/position.php`, `GET /api/queue/list.php` (Admin) |
| **Notifications** | `GET /api/notifications/list.php`, `POST /api/notifications/mark-read.php` |
| **Reports** | `GET /api/reports/analytics.php` (Admin), `GET /api/reports/mae.php?scope=real|sample|all` (Admin) |
| **Contact** | `POST /api/contact/submit.php` |

---

## 10. Known Limitations & Scope Notes

- **Polling vs. WebSockets**: Queue updates use lightweight 8–12 second API polling to remain 100% compatible with standard XAMPP Apache/PHP without requiring a separate WebSocket daemon.
- **Pay-at-Counter Only**: Online payment processing, delivery logistics, GPS tracking, and AI recommendations are outside the approved project scope.
- **Single-Kitchen Model**: Wait-time estimation assumes sequential FIFO processing at a unified canteen kitchen queue; multi-counter parallel kitchen modeling can be added in future versions.
