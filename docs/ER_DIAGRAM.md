# UniBite — Database Entity-Relationship Diagram & Schema Reference

## Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    users ||--o{ user_sessions : "authenticates via"
    users ||--o{ orders : "places"
    users ||--o{ notifications : "receives"

    suppliers ||--o{ food_items : "supplies"
    food_categories ||--o{ food_items : "categorizes"

    orders ||--|{ order_items : "contains"
    food_items ||--o{ order_items : "ordered in"

    orders ||--|| queue : "assigned FIFO ticket"
    orders ||--|| order_timing_records : "evaluated for MAE"
    orders ||--o{ notifications : "triggers"

    users {
        int id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        enum role "student | admin"
        varchar student_id UK
        varchar phone
        varchar department
        tinyint is_active
        timestamp created_at
        timestamp updated_at
    }

    user_sessions {
        int id PK
        int user_id FK
        char token_hash UK
        datetime expires_at
        timestamp created_at
    }

    suppliers {
        int id PK
        varchar name
        varchar contact_person
        varchar phone
        varchar email
        text address
        text notes
        enum status "active | inactive"
        timestamp created_at
        timestamp updated_at
    }

    food_categories {
        int id PK
        varchar name UK
        varchar slug UK
        text description
        int display_order
        timestamp created_at
        timestamp updated_at
    }

    food_items {
        int id PK
        int category_id FK
        int supplier_id FK
        varchar name
        text description
        decimal price
        varchar image_url
        int prep_time_minutes
        int stock_quantity
        int low_stock_threshold
        tinyint is_available
        tinyint is_popular
        tinyint is_todays_special
        tinyint is_deleted
        timestamp created_at
        timestamp updated_at
    }

    orders {
        int id PK
        varchar order_number UK
        int user_id FK
        decimal total_amount
        enum status "Pending | Confirmed | Preparing | Ready for Pickup | Completed | Cancelled"
        text notes
        varchar cancellation_reason
        enum cancelled_by "student | admin"
        tinyint is_sample_data
        datetime placed_at
        datetime confirmed_at
        datetime preparing_started_at
        datetime ready_at
        datetime completed_at
        datetime cancelled_at
    }

    order_items {
        int id PK
        int order_id FK
        int food_item_id FK
        varchar food_name_snapshot
        decimal unit_price
        int quantity
        int prep_time_minutes
        decimal subtotal
    }

    queue {
        int id PK
        int order_id FK_UK
        date queue_date
        int queue_sequence
        varchar queue_number
        int queue_position
        enum queue_status "Waiting | In Progress | Ready | Completed | Cancelled"
        decimal estimated_prep_minutes
        decimal estimated_wait_minutes
        datetime joined_at
        datetime started_at
        datetime completed_at
    }

    order_timing_records {
        int id PK
        int order_id FK_UK
        decimal estimated_prep_time_minutes
        decimal initial_estimated_wait_minutes
        decimal current_estimated_wait_minutes
        datetime prep_started_at
        datetime ready_at
        datetime completed_at
        decimal actual_prep_time_minutes
        decimal actual_wait_time_minutes
        decimal absolute_error_minutes
        tinyint is_sample_data
    }

    notifications {
        int id PK
        int user_id FK
        int order_id FK
        enum type
        varchar title
        text message
        tinyint is_read
        timestamp created_at
    }

    contact_messages {
        int id PK
        varchar name
        varchar email
        varchar subject
        text message
        timestamp created_at
    }
```

## Key Integrity Constraints

| Table | Constraint / Index | Purpose |
| --- | --- | --- |
| `users` | `UNIQUE(email)`, `UNIQUE(student_id)` | Prevents duplicate student registrations |
| `queue` | `UNIQUE(queue_date, queue_sequence)`, `UNIQUE(queue_date, queue_number)` | Guarantees zero duplicate queue tickets within an operating day |
| `queue` | `INDEX(queue_date, queue_status, queue_sequence)` | Fast FIFO active queue recalculation |
| `food_items` | `FK(category_id) ON DELETE RESTRICT`, `FK(supplier_id) ON DELETE SET NULL` | Prevents orphan categories while allowing safe supplier removal |
| `orders` / `order_timing_records` | `is_sample_data TINYINT(1)` | Strictly separates sample MAE benchmark records from real customer orders |
