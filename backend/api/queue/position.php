<?php
/**
 * GET /api/queue/position.php?order_id=1 - Student: Live Queue Position & Estimated Wait Time
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/QueueService.php';

requireMethod('GET');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$activeQueue = QueueService::syncTodayQueue($pdo);
$orderId = isset($_GET['order_id']) ? (int)$_GET['order_id'] : 0;

if ($orderId > 0) {
    $stmt = $pdo->prepare(
        "SELECT o.*, q.queue_number, q.queue_sequence, q.queue_position, q.queue_status,
                q.estimated_prep_minutes, q.estimated_wait_minutes, q.started_at,
                t.initial_estimated_wait_minutes, t.actual_wait_time_minutes
         FROM orders o
         LEFT JOIN queue q ON q.order_id = o.id
         LEFT JOIN order_timing_records t ON t.order_id = o.id
         WHERE o.id = ? LIMIT 1"
    );
    $stmt->execute([$orderId]);
    $order = $stmt->fetch();
} else {
    $stmt = $pdo->prepare(
        "SELECT o.*, q.queue_number, q.queue_sequence, q.queue_position, q.queue_status,
                q.estimated_prep_minutes, q.estimated_wait_minutes, q.started_at,
                t.initial_estimated_wait_minutes, t.actual_wait_time_minutes
         FROM orders o
         LEFT JOIN queue q ON q.order_id = o.id
         LEFT JOIN order_timing_records t ON t.order_id = o.id
         WHERE o.user_id = ? AND o.is_sample_data = 0
           AND o.status IN ('Pending','Confirmed','Preparing','Ready for Pickup')
         ORDER BY o.placed_at DESC
         LIMIT 1"
    );
    $stmt->execute([(int)$user['id']]);
    $order = $stmt->fetch();
}

if (!$order) {
    sendSuccess([
        'has_active_order' => false,
        'total_in_queue'   => count($activeQueue),
        'order'            => null,
    ]);
}

if ($user['role'] === 'student' && (int)$order['user_id'] !== (int)$user['id']) {
    sendError('Access denied for this order.', 403);
}

$itemsStmt = $pdo->prepare(
    'SELECT oi.*, f.image_url FROM order_items oi
     LEFT JOIN food_items f ON f.id = oi.food_item_id
     WHERE oi.order_id = ?'
);
$itemsStmt->execute([(int)$order['id']]);
$order['items'] = $itemsStmt->fetchAll();

$pos = $order['queue_position'] !== null ? (int)$order['queue_position'] : null;

sendSuccess([
    'has_active_order'       => in_array($order['status'], ['Pending', 'Confirmed', 'Preparing', 'Ready for Pickup'], true),
    'total_in_queue'         => count($activeQueue),
    'orders_ahead'           => $pos !== null ? max(0, $pos - 1) : 0,
    'queue_position'         => $pos,
    'queue_number'           => $order['queue_number'],
    'estimated_wait_minutes' => $order['estimated_wait_minutes'] !== null ? round((float)$order['estimated_wait_minutes'], 1) : 0.0,
    'estimated_prep_minutes' => $order['estimated_prep_minutes'] !== null ? round((float)$order['estimated_prep_minutes'], 1) : 0.0,
    'can_cancel'             => in_array($order['status'], ['Pending', 'Confirmed'], true),
    'order'                  => $order,
]);
