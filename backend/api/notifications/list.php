<?php
/**
 * GET /api/notifications/list.php - Authenticated User's Notifications & Unread Count
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
$user = requireAuth($pdo);
$limit = min(50, max(5, (int)($_GET['limit'] ?? 30)));

$stmt = $pdo->prepare(
    "SELECT n.*, o.order_number, o.status AS order_status
     FROM notifications n
     LEFT JOIN orders o ON o.id = n.order_id
     WHERE n.user_id = ?
     ORDER BY n.created_at DESC
     LIMIT {$limit}"
);
$stmt->execute([(int)$user['id']]);
$notifications = $stmt->fetchAll();

foreach ($notifications as &$n) {
    $n['id'] = (int)$n['id'];
    $n['order_id'] = $n['order_id'] !== null ? (int)$n['order_id'] : null;
    $n['is_read'] = (bool)$n['is_read'];
}

$unreadStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ? AND is_read = 0');
$unreadStmt->execute([(int)$user['id']]);
$unreadCount = (int)($unreadStmt->fetch()['cnt'] ?? 0);

sendSuccess([
    'notifications' => $notifications,
    'unread_count'  => $unreadCount,
]);
