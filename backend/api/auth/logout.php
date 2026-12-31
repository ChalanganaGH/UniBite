<?php
/**
 * POST /api/auth/logout.php - Revoke Active Session Token
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
$token = getBearerToken();

if ($token) {
    $tokenHash = hash('sha256', $token);
    $pdo->prepare('DELETE FROM user_sessions WHERE token_hash = ?')->execute([$tokenHash]);
}

sendSuccess(null, 'Logged out successfully.');
