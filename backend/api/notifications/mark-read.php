<?php
/**
 * POST / PUT /api/notifications/mark-read.php - Mark One or All Notifications Read
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST', 'PUT', 'PATCH');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$data = getJsonBody();
$markAll = (bool)($data['mark_all'] ?? false);
$notifId = (int)($data['id'] ?? 0);

if ($markAll) {
    $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0')
        ->execute([(int)$user['id']]);
    sendSuccess(['unread_count' => 0], 'All notifications marked as read.');
}

if ($notifId <= 0) {
    sendError('Provide notification id or set mark_all to true.', 422);
}

$pdo->prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?')
    ->execute([$notifId, (int)$user['id']]);

$unreadStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ? AND is_read = 0');
$unreadStmt->execute([(int)$user['id']]);
$unreadCount = (int)($unreadStmt->fetch()['cnt'] ?? 0);

sendSuccess(['unread_count' => $unreadCount], 'Notification marked as read.');
