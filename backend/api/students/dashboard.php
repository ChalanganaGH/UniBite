<?php
/**
 * GET /api/students/dashboard.php - Student Dashboard Overview Data
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/QueueService.php';

requireMethod('GET');

$pdo = getDbConnection();
$user = requireAuth($pdo, 'student');
$userId = (int)$user['id'];

// Ensure queue positions & wait times are live
$activeQueue = QueueService::syncTodayQueue($pdo);

// Student summary metrics (real orders only)
$statsStmt = $pdo->prepare(
    "SELECT
        COUNT(*) AS total_orders,
        SUM(CASE WHEN status IN ('Pending','Confirmed','Preparing','Ready for Pickup') THEN 1 ELSE 0 END) AS active_orders,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_orders,
        COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS total_spent
     FROM orders
     WHERE user_id = ? AND is_sample_data = 0"
);
$statsStmt->execute([$userId]);
$stats = $statsStmt->fetch();

// Current active order (most recent non-completed, non-cancelled order)
$activeOrderStmt = $pdo->prepare(
    "SELECT
        o.*,
        q.queue_number,
        q.queue_position,
        q.queue_status,
        q.estimated_prep_minutes,
        q.estimated_wait_minutes
     FROM orders o
     LEFT JOIN queue q ON q.order_id = o.id
     WHERE o.user_id = ?
       AND o.is_sample_data = 0
       AND o.status IN ('Pending', 'Confirmed', 'Preparing', 'Ready for Pickup')
     ORDER BY o.placed_at DESC
     LIMIT 1"
);
$activeOrderStmt->execute([$userId]);
$activeOrder = $activeOrderStmt->fetch() ?: null;

if ($activeOrder) {
    $itemsStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ?');
    $itemsStmt->execute([(int)$activeOrder['id']]);
    $activeOrder['items'] = $itemsStmt->fetchAll();
}

// Recent orders (last 5 real orders)
$recentStmt = $pdo->prepare(
    "SELECT
        o.id, o.order_number, o.total_amount, o.status, o.placed_at,
        q.queue_number, q.queue_position, q.estimated_wait_minutes
     FROM orders o
     LEFT JOIN queue q ON q.order_id = o.id
     WHERE o.user_id = ? AND o.is_sample_data = 0
     ORDER BY o.placed_at DESC
     LIMIT 5"
);
$recentStmt->execute([$userId]);
$recentOrders = $recentStmt->fetchAll();

// Available featured/popular food items (top 6)
$foodStmt = $pdo->query(
    "SELECT
        f.*,
        c.name AS category_name
     FROM food_items f
     INNER JOIN food_categories c ON c.id = f.category_id
     WHERE f.is_deleted = 0 AND f.is_available = 1 AND f.stock_quantity > 0
     ORDER BY f.is_todays_special DESC, f.is_popular DESC, f.id ASC
     LIMIT 6"
);
$featuredFood = $foodStmt->fetchAll();

// Unread notifications
$unreadStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ? AND is_read = 0');
$unreadStmt->execute([$userId]);
$unreadCount = (int)($unreadStmt->fetch()['cnt'] ?? 0);

sendSuccess([
    'student'              => sanitizeUser($user),
    'stats'                => [
        'total_orders'     => (int)($stats['total_orders'] ?? 0),
        'active_orders'    => (int)($stats['active_orders'] ?? 0),
        'completed_orders' => (int)($stats['completed_orders'] ?? 0),
        'total_spent'      => round((float)($stats['total_spent'] ?? 0), 2),
        'canteen_queue_len'=> count($activeQueue),
        'unread_notifs'    => $unreadCount,
    ],
    'active_order'         => $activeOrder,
    'recent_orders'        => $recentOrders,
    'featured_food'        => $featuredFood,
]);
