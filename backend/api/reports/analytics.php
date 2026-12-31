<?php
/**
 * GET /api/reports/analytics.php - Admin: Dashboard KPIs, Daily/Weekly/Monthly Sales, Popular Items, Status Breakdown
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/QueueService.php';

requireMethod('GET');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$activeQueue = QueueService::syncTodayQueue($pdo);
$includeSample = (($_GET['include_sample'] ?? '0') === '1');
$sampleFilter = $includeSample ? '1=1' : 'o.is_sample_data = 0';

// Core Overview KPIs (always reflects real operational data unless include_sample=1 is explicitly toggled for demo)
$totalStudents = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'student'")->fetchColumn();
$activeStudents = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = 1")->fetchColumn();
$totalFoodItems = (int)$pdo->query('SELECT COUNT(*) FROM food_items WHERE is_deleted = 0')->fetchColumn();
$lowStockItems = (int)$pdo->query('SELECT COUNT(*) FROM food_items WHERE is_deleted = 0 AND stock_quantity <= low_stock_threshold')->fetchColumn();
$totalSuppliers = (int)$pdo->query('SELECT COUNT(*) FROM suppliers')->fetchColumn();

$orderStats = $pdo->query(
    "SELECT
        COUNT(*) AS total_orders,
        SUM(CASE WHEN o.status = 'Pending' THEN 1 ELSE 0 END) AS pending_orders,
        SUM(CASE WHEN o.status IN ('Confirmed','Preparing') THEN 1 ELSE 0 END) AS in_progress_orders,
        SUM(CASE WHEN o.status = 'Ready for Pickup' THEN 1 ELSE 0 END) AS ready_orders,
        SUM(CASE WHEN o.status = 'Completed' THEN 1 ELSE 0 END) AS completed_orders,
        SUM(CASE WHEN o.status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
        COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_sales,
        COALESCE(SUM(CASE WHEN DATE(o.placed_at) = CURDATE() AND o.status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS today_sales,
        SUM(CASE WHEN DATE(o.placed_at) = CURDATE() THEN 1 ELSE 0 END) AS today_orders
     FROM orders o
     WHERE {$sampleFilter}"
)->fetch();

// Daily orders & sales (last 14 days)
$dailyStmt = $pdo->query(
    "SELECT
        DATE(o.placed_at) AS period_label,
        COUNT(*) AS order_count,
        COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS revenue
     FROM orders o
     WHERE {$sampleFilter} AND o.placed_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
     GROUP BY DATE(o.placed_at)
     ORDER BY period_label ASC"
);
$daily = $dailyStmt->fetchAll();

// Weekly orders & sales (last 8 weeks)
$weeklyStmt = $pdo->query(
    "SELECT
        CONCAT(YEAR(o.placed_at), '-W', LPAD(WEEK(o.placed_at, 1), 2, '0')) AS period_label,
        COUNT(*) AS order_count,
        COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS revenue
     FROM orders o
     WHERE {$sampleFilter} AND o.placed_at >= DATE_SUB(CURDATE(), INTERVAL 56 DAY)
     GROUP BY YEAR(o.placed_at), WEEK(o.placed_at, 1)
     ORDER BY YEAR(o.placed_at) ASC, WEEK(o.placed_at, 1) ASC"
);
$weekly = $weeklyStmt->fetchAll();

// Monthly orders & sales (last 6 months)
$monthlyStmt = $pdo->query(
    "SELECT
        DATE_FORMAT(o.placed_at, '%Y-%m') AS period_label,
        COUNT(*) AS order_count,
        COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS revenue
     FROM orders o
     WHERE {$sampleFilter} AND o.placed_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
     GROUP BY DATE_FORMAT(o.placed_at, '%Y-%m')
     ORDER BY period_label ASC"
);
$monthly = $monthlyStmt->fetchAll();

// Order status distribution
$statusStmt = $pdo->query(
    "SELECT o.status, COUNT(*) AS count
     FROM orders o
     WHERE {$sampleFilter}
     GROUP BY o.status"
);
$statusStats = $statusStmt->fetchAll();

// Most popular & top performing food items
$foodPerfStmt = $pdo->query(
    "SELECT
        f.id,
        f.name,
        c.name AS category_name,
        f.price,
        f.stock_quantity,
        f.is_available,
        COALESCE(SUM(CASE WHEN o.id IS NOT NULL AND o.status != 'Cancelled' THEN oi.quantity ELSE 0 END), 0) AS units_sold,
        COALESCE(SUM(CASE WHEN o.id IS NOT NULL AND o.status != 'Cancelled' THEN oi.subtotal ELSE 0 END), 0) AS total_revenue,
        COUNT(DISTINCT CASE WHEN o.id IS NOT NULL AND o.status != 'Cancelled' THEN o.id END) AS order_appearances
     FROM food_items f
     INNER JOIN food_categories c ON c.id = f.category_id
     LEFT JOIN order_items oi ON oi.food_item_id = f.id
     LEFT JOIN orders o ON o.id = oi.order_id AND {$sampleFilter}
     WHERE f.is_deleted = 0
     GROUP BY f.id
     ORDER BY units_sold DESC, total_revenue DESC"
);
$foodPerformance = $foodPerfStmt->fetchAll();

// Recent real orders for Admin Dashboard Overview
$recentOrders = $pdo->query(
    "SELECT
        o.id, o.order_number, o.total_amount, o.status, o.placed_at, o.is_sample_data,
        u.full_name AS student_name, u.student_id AS student_code,
        q.queue_number, q.queue_position, q.estimated_wait_minutes
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     LEFT JOIN queue q ON q.order_id = o.id
     WHERE o.is_sample_data = 0
     ORDER BY o.placed_at DESC
     LIMIT 8"
)->fetchAll();

sendSuccess([
    'include_sample' => $includeSample,
    'overview'       => [
        'total_students'     => $totalStudents,
        'active_students'    => $activeStudents,
        'total_food_items'   => $totalFoodItems,
        'low_stock_items'    => $lowStockItems,
        'total_suppliers'    => $totalSuppliers,
        'total_orders'       => (int)($orderStats['total_orders'] ?? 0),
        'pending_orders'     => (int)($orderStats['pending_orders'] ?? 0),
        'in_progress_orders' => (int)($orderStats['in_progress_orders'] ?? 0),
        'ready_orders'       => (int)($orderStats['ready_orders'] ?? 0),
        'completed_orders'   => (int)($orderStats['completed_orders'] ?? 0),
        'cancelled_orders'   => (int)($orderStats['cancelled_orders'] ?? 0),
        'total_sales'        => round((float)($orderStats['total_sales'] ?? 0), 2),
        'today_sales'        => round((float)($orderStats['today_sales'] ?? 0), 2),
        'today_orders'       => (int)($orderStats['today_orders'] ?? 0),
        'active_queue_count' => count($activeQueue),
    ],
    'active_queue'     => $activeQueue,
    'recent_orders'    => $recentOrders,
    'daily'            => $daily,
    'weekly'           => $weekly,
    'monthly'          => $monthly,
    'status_stats'     => $statusStats,
    'popular_items'    => array_slice($foodPerformance, 0, 6),
    'food_performance' => $foodPerformance,
]);
