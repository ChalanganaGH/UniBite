<?php
/**
 * POST /api/students/change-password.php - Change Password for Authenticated User
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST', 'PUT');

$pdo = getDbConnection();
$user = requireAuth($pdo);

$data = getJsonBody();
$currentPassword = (string)($data['current_password'] ?? '');
$newPassword     = (string)($data['new_password'] ?? '');
$confirmPassword = (string)($data['confirm_password'] ?? '');

if ($currentPassword === '' || $newPassword === '') {
    sendError('Current password and new password are required.', 422);
}
if (!password_verify($currentPassword, $user['password_hash'])) {
    sendError('Current password is incorrect.', 400);
}
if (strlen($newPassword) < 8) {
    sendError('New password must be at least 8 characters long.', 422);
}
if ($confirmPassword !== '' && $newPassword !== $confirmPassword) {
    sendError('New password and confirmation do not match.', 422);
}

$newHash = password_hash($newPassword, PASSWORD_BCRYPT);
$pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    ->execute([$newHash, (int)$user['id']]);

sendSuccess(null, 'Password updated successfully.');
