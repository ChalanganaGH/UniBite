<?php
/**
 * GET /api/orders/detail.php?id=1 - Single Order Detail + Live Queue + Timing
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

$orderId = (int)($_GET['id'] ?? 0);
if ($orderId <= 0) {
    sendError('Valid order ID is required.', 422);
}

QueueService::syncTodayQueue($pdo);

$stmt = $pdo->prepare(
    "SELECT
        o.*,
        u.full_name AS student_name,
        u.email AS student_email,
        u.student_id AS student_code,
        u.phone AS student_phone,
        q.queue_number,
        q.queue_sequence,
        q.queue_position,
        q.queue_status,
        q.estimated_prep_minutes,
        q.estimated_wait_minutes,
        q.joined_at,
        q.started_at,
        q.completed_at AS queue_completed_at,
        t.initial_estimated_wait_minutes,
        t.current_estimated_wait_minutes,
        t.actual_prep_time_minutes,
        t.actual_wait_time_minutes,
        t.absolute_error_minutes
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     LEFT JOIN queue q ON q.order_id = o.id
     LEFT JOIN order_timing_records t ON t.order_id = o.id
     WHERE o.id = ?
     LIMIT 1"
);
$stmt->execute([$orderId]);
$order = $stmt->fetch();

if (!$order) {
    sendError('Order not found.', 404);
}

if ($user['role'] === 'student' && (int)$order['user_id'] !== (int)$user['id']) {
    sendError('You are not authorized to view this order.', 403);
}

$itemsStmt = $pdo->prepare(
    'SELECT oi.*, f.image_url
     FROM order_items oi
     LEFT JOIN food_items f ON f.id = oi.food_item_id
     WHERE oi.order_id = ?'
);
$itemsStmt->execute([$orderId]);
$order['items'] = $itemsStmt->fetchAll();

$order['id'] = (int)$order['id'];
$order['total_amount'] = round((float)$order['total_amount'], 2);
$order['queue_position'] = $order['queue_position'] !== null ? (int)$order['queue_position'] : null;
$order['orders_ahead'] = $order['queue_position'] !== null ? max(0, $order['queue_position'] - 1) : 0;
$order['can_cancel'] = in_array($order['status'], ['Pending', 'Confirmed'], true);

sendSuccess(['order' => $order]);
