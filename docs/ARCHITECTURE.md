# UniBite — System Architecture Diagram

## High-Level 3-Tier Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend Tier (React 18 + Vite)"]
        PUB["Public Pages\n(Home, Menu, About, Contact)"]
        STU["Student Portal\n(Dashboard, Cart, Checkout,\nLive Queue Tracker, Orders, Profile)"]
        ADM["Admin Console\n(Overview, FIFO Queue, Orders,\nFood, Categories, Suppliers,\nStudents, Reports & MAE)"]
        AX["Axios API Client\n(Bearer Token Auth + Polling)"]
    end

    subgraph Server["Backend Tier (XAMPP Apache + PHP 8 REST API)"]
        CORS["CORS & JSON Config"]
        AUTH["Auth Middleware\n(SHA-256 Session Token + Role Guard)"]
        EP["REST API Endpoints\n(/api/auth, /food, /orders,\n/queue, /notifications, /reports)"]
        QS["QueueService\n(FIFO Engine, Wait Calculator,\nMAE Recorder)"]
        NS["NotificationService\n(In-App Alerts)"]
        UP["Secure Upload Handler\n(/uploads/food)"]
    end

    subgraph Data["Data Tier (XAMPP MySQL / MariaDB)"]
        DB[("unibite_db\n11 Normalized Tables\nPDO Prepared Statements\nFOR UPDATE Row Locks")]
    end

    PUB --> AX
    STU --> AX
    ADM --> AX
    AX -->|"HTTP/JSON (Vite Proxy or Apache)"| CORS
    CORS --> AUTH
    AUTH --> EP
    EP --> QS
    EP --> NS
    EP --> UP
    QS --> DB
    NS --> DB
    EP --> DB
```

## FIFO Queue & Waiting-Time Data Flow

```mermaid
sequenceDiagram
    participant S as Student (React)
    participant API as PHP Orders/Queue API
    participant QS as QueueService
    participant DB as MySQL (unibite_db)
    participant A as Admin (Queue Console)

    S->>API: POST /orders/create.php (cart items)
    API->>DB: BEGIN TRANSACTION + LOCK food_items
    API->>DB: Validate availability & deduct stock
    API->>DB: INSERT orders & order_items
    API->>QS: enqueueOrder(orderId, prepTime)
    QS->>DB: SELECT MAX(queue_sequence) FOR UPDATE
    QS->>DB: INSERT queue (Q-XXX) & order_timing_records
    QS->>DB: syncTodayQueue() (recalculate all FIFO wait times)
    API->>DB: INSERT notifications (order_placed) + COMMIT
    API-->>S: 201 Created (order_number, queue_number, est_wait)

    loop Every 8 seconds
        S->>API: GET /queue/position.php?order_id=...
        API->>QS: syncTodayQueue()
        API-->>S: Live queue_position & estimated_wait_minutes
    end

    A->>API: POST /orders/update-status.php (Preparing -> Ready -> Completed)
    API->>QS: transitionOrderStatus()
    QS->>DB: Record actual_wait_time & absolute_error (MAE)
    QS->>DB: syncTodayQueue() (shift waiting students forward)
    API->>DB: INSERT notifications (order_ready / order_completed)
    API-->>A: 200 OK
```
