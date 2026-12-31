<?php
/**
 * GET /api/queue/list.php - Admin: Live Active FIFO Queue + Ready for Pickup Orders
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

// Attach order items to each queue entry
if (!empty($activeQueue)) {
    $orderIds = array_map(static fn($q) => (int)$q['order_id'], $activeQueue);
    $ph = implode(',', array_fill(0, count($orderIds), '?'));
    $itemsStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id IN ({$ph})");
    $itemsStmt->execute($orderIds);
    $byOrder = [];
    foreach ($itemsStmt->fetchAll() as $it) {
        $byOrder[(int)$it['order_id']][] = $it;
    }
    foreach ($activeQueue as &$entry) {
        $entry['order_id'] = (int)$entry['order_id'];
        $entry['queue_position'] = (int)$entry['queue_position'];
        $entry['total_amount'] = round((float)$entry['total_amount'], 2);
        $entry['items'] = $byOrder[$entry['order_id']] ?? [];
    }
}

// Also fetch Ready for Pickup orders awaiting student collection
$readyStmt = $pdo->query(
    "SELECT
        o.id AS order_id, o.order_number, o.total_amount, o.status AS order_status,
        o.ready_at, u.full_name AS student_name, u.student_id AS student_code,
        q.queue_number
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     INNER JOIN queue q ON q.order_id = o.id
     WHERE q.queue_date = CURDATE()
       AND o.status = 'Ready for Pickup'
       AND o.is_sample_data = 0
     ORDER BY o.ready_at ASC"
);
$readyOrders = $readyStmt->fetchAll();

// Today's throughput stats
$todayStmt = $pdo->query(
    "SELECT
        COUNT(CASE WHEN status = 'Completed' THEN 1 END) AS completed_today,
        COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) AS cancelled_today,
        COUNT(CASE WHEN status = 'Preparing' THEN 1 END) AS preparing_now,
        COUNT(CASE WHEN status IN ('Pending','Confirmed') THEN 1 END) AS waiting_now
     FROM orders
     WHERE DATE(placed_at) = CURDATE() AND is_sample_data = 0"
);
$todayStats = $todayStmt->fetch();

sendSuccess([
    'active_queue' => $activeQueue,
    'ready_orders' => $readyOrders,
    'summary'      => [
        'active_count'    => count($activeQueue),
        'ready_count'     => count($readyOrders),
        'preparing_now'   => (int)($todayStats['preparing_now'] ?? 0),
        'waiting_now'     => (int)($todayStats['waiting_now'] ?? 0),
        'completed_today' => (int)($todayStats['completed_today'] ?? 0),
        'cancelled_today' => (int)($todayStats['cancelled_today'] ?? 0),
    ],
]);
