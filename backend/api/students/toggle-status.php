<?php
/**
 * POST / PUT /api/students/toggle-status.php - Admin: Activate/Deactivate Student Account
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST', 'PUT', 'PATCH');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$data = getJsonBody();
$studentId = (int)($data['id'] ?? 0);

if ($studentId <= 0) {
    sendError('Valid student ID is required.', 422);
}

$stmt = $pdo->prepare("SELECT id, full_name, is_active FROM users WHERE id = ? AND role = 'student' LIMIT 1");
$stmt->execute([$studentId]);
$student = $stmt->fetch();

if (!$student) {
    sendError('Student account not found.', 404);
}

$newStatus = isset($data['is_active']) ? ((bool)$data['is_active'] ? 1 : 0) : ((int)$student['is_active'] === 1 ? 0 : 1);

$pdo->prepare('UPDATE users SET is_active = ? WHERE id = ?')->execute([$newStatus, $studentId]);

// Revoke active sessions immediately if deactivated
if ($newStatus === 0) {
    $pdo->prepare('DELETE FROM user_sessions WHERE user_id = ?')->execute([$studentId]);
}

sendSuccess([
    'id'        => $studentId,
    'is_active' => (bool)$newStatus,
], $newStatus === 1 ? 'Student account activated.' : 'Student account deactivated.');
