<?php
/**
 * GET / PUT /api/students/profile.php - View or Update Authenticated User Profile
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('GET', 'PUT', 'POST');

$pdo = getDbConnection();
$user = requireAuth($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    sendSuccess(['user' => sanitizeUser($user)]);
}

$data = getJsonBody();
$fullName   = cleanString($data['full_name'] ?? $user['full_name'], 120);
$phone      = cleanString($data['phone'] ?? ($user['phone'] ?? ''), 30);
$department = cleanString($data['department'] ?? ($user['department'] ?? ''), 100);
$studentId  = $user['role'] === 'student'
    ? cleanString($data['student_id'] ?? ($user['student_id'] ?? ''), 50)
    : $user['student_id'];

if (strlen($fullName) < 2) {
    sendError('Full name must be at least 2 characters.', 422);
}

if ($user['role'] === 'student' && $studentId !== '' && $studentId !== $user['student_id']) {
    $dupStmt = $pdo->prepare('SELECT id FROM users WHERE student_id = ? AND id != ? LIMIT 1');
    $dupStmt->execute([$studentId, (int)$user['id']]);
    if ($dupStmt->fetch()) {
        sendError('This Student ID is already associated with another account.', 409);
    }
}

$stmt = $pdo->prepare(
    'UPDATE users
     SET full_name = ?, phone = ?, department = ?, student_id = ?
     WHERE id = ?'
);
$stmt->execute([
    $fullName,
    $phone !== '' ? $phone : null,
    $department !== '' ? $department : null,
    $studentId !== '' ? $studentId : null,
    (int)$user['id'],
]);

$updatedStmt = $pdo->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
$updatedStmt->execute([(int)$user['id']]);
$updated = $updatedStmt->fetch();

sendSuccess(['user' => sanitizeUser($updated)], 'Profile updated successfully.');
