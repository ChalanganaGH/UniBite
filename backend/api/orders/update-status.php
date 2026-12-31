<?php
/**
 * POST / PUT /api/orders/update-status.php - Admin: Advance or Update Order Status, Sync Queue & Notify Student
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/QueueService.php';
require_once __DIR__ . '/../../services/NotificationService.php';

requireMethod('POST', 'PUT', 'PATCH');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$data      = getJsonBody();
$orderId   = (int)($data['order_id'] ?? ($data['id'] ?? 0));
$newStatus = cleanString($data['status'] ?? '', 40);
$reason    = cleanString($data['reason'] ?? '', 255);

$allowedStatuses = ['Confirmed', 'Preparing', 'Ready for Pickup', 'Completed', 'Cancelled'];
if ($orderId <= 0 || !in_array($newStatus, $allowedStatuses, true)) {
    sendError('Valid order_id and target status are required.', 422);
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

try {
    $pdo->beginTransaction();

    $result = QueueService::transitionOrderStatus(
        $pdo,
        $order,
        $newStatus,
        $newStatus === 'Cancelled' ? ($reason !== '' ? $reason : 'Cancelled by canteen administrator') : null,
        $newStatus === 'Cancelled' ? 'admin' : null
    );

    if ($result['changed']) {
        $qNum = $order['queue_number'] ?: '';
        $oNum = $order['order_number'];
        $notifMap = [
            'Confirmed'        => ['order_confirmed', "Order {$oNum} Confirmed", "Your order ({$qNum}) has been confirmed by the canteen kitchen."],
            'Preparing'        => ['order_preparing', "Preparing Order {$oNum}", "The kitchen has started preparing your order ({$qNum})!"],
            'Ready for Pickup' => ['order_ready',     "Order {$oNum} Ready for Pickup!", "Your food ({$qNum}) is hot and ready at the UniBite pickup counter."],
            'Completed'        => ['order_completed', "Order {$oNum} Completed", "Thanks for picking up order {$oNum}. Enjoy your meal!"],
            'Cancelled'        => ['order_cancelled', "Order {$oNum} Cancelled", "Your order ({$qNum}) was cancelled." . ($reason !== '' ? " Reason: {$reason}" : '')],
        ];
        if (isset($notifMap[$newStatus])) {
            [$type, $title, $msg] = $notifMap[$newStatus];
            NotificationService::notify($pdo, (int)$order['user_id'], $orderId, $type, $title, $msg);
        }
    }

    $pdo->commit();

    // Fetch refreshed order
    $refreshStmt = $pdo->prepare(
        'SELECT o.*, q.queue_number, q.queue_position, q.queue_status, q.estimated_wait_minutes
         FROM orders o
         LEFT JOIN queue q ON q.order_id = o.id
         WHERE o.id = ?'
    );
    $refreshStmt->execute([$orderId]);

    sendSuccess([
        'order' => $refreshStmt->fetch(),
    ], "Order status updated to '{$newStatus}'.");
} catch (InvalidArgumentException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sendError($e->getMessage(), 400);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sendError('Failed to update order status: ' . $e->getMessage(), 500);
}
