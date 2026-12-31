<?php
/**
 * POST /api/orders/cancel.php - Student/Admin: Cancel Eligible Order & Recalculate FIFO Queue
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/QueueService.php';
require_once __DIR__ . '/../../services/NotificationService.php';

requireMethod('POST', 'PUT');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$data    = getJsonBody();
$orderId = (int)($data['order_id'] ?? ($data['id'] ?? 0));
$reason  = cleanString($data['reason'] ?? '', 255);

if ($orderId <= 0) {
    sendError('Valid order_id is required.', 422);
}

$stmt = $pdo->prepare(
    'SELECT o.*, q.queue_number
     FROM orders o
     LEFT JOIN queue q ON q.order_id = o.id
     WHERE o.id = ?
     LIMIT 1'
);
$stmt->execute([$orderId]);
$order = $stmt->fetch();

if (!$order) {
    sendError('Order not found.', 404);
}

if ($user['role'] === 'student') {
    if ((int)$order['user_id'] !== (int)$user['id']) {
        sendError('You can only cancel your own orders.', 403);
    }
    if (!in_array($order['status'], ['Pending', 'Confirmed'], true)) {
        sendError(
            "Orders in '{$order['status']}' status can no longer be cancelled because kitchen preparation has already started or finished.",
            400
        );
    }
} else {
    if (!in_array($order['status'], ['Pending', 'Confirmed', 'Preparing'], true)) {
        sendError("Cannot cancel an order that is already '{$order['status']}'.", 400);
    }
}

try {
    $pdo->beginTransaction();

    $defaultReason = $user['role'] === 'student' ? 'Cancelled by student' : 'Cancelled by administrator';
    QueueService::transitionOrderStatus(
        $pdo,
        $order,
        'Cancelled',
        $reason !== '' ? $reason : $defaultReason,
        $user['role']
    );

    NotificationService::notify(
        $pdo,
        (int)$order['user_id'],
        $orderId,
        'order_cancelled',
        "Order {$order['order_number']} Cancelled",
        "Your order ({$order['queue_number']}) has been cancelled and removed from the active queue."
    );

    $pdo->commit();

    sendSuccess([
        'order_id' => $orderId,
        'status'   => 'Cancelled',
    ], 'Order cancelled successfully and queue updated.');
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sendError('Could not cancel order: ' . $e->getMessage(), 500);
}
