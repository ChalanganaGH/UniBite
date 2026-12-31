<?php
/**
 * GET /api/auth/me.php - Return Authenticated User & Unread Notification Count
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$unreadStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ? AND is_read = 0');
$unreadStmt->execute([(int)$user['id']]);
$unreadCount = (int)($unreadStmt->fetch()['cnt'] ?? 0);

sendSuccess([
    'user'                 => sanitizeUser($user),
    'unread_notifications' => $unreadCount,
]);
