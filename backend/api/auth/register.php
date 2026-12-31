<?php
/**
 * POST /api/auth/register.php - Student Registration
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/NotificationService.php';

requireMethod('POST');

$data = getJsonBody();
$fullName   = cleanString($data['full_name'] ?? '', 120);
$email      = strtolower(cleanString($data['email'] ?? '', 150));
$password   = (string)($data['password'] ?? '');
$studentId  = cleanString($data['student_id'] ?? '', 50);
$phone      = cleanString($data['phone'] ?? '', 30);
$department = cleanString($data['department'] ?? '', 100);

$errors = [];
if (strlen($fullName) < 2) {
    $errors['full_name'] = 'Full name must be at least 2 characters.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid university email address.';
}
if (strlen($password) < 8) {
    $errors['password'] = 'Password must be at least 8 characters long.';
}
if ($studentId === '') {
    $errors['student_id'] = 'Student ID is required.';
}
if (!empty($errors)) {
    sendError('Please fix the validation errors.', 422, $errors);
}

$pdo = getDbConnection();

// Duplicate email prevention
$checkEmail = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$checkEmail->execute([$email]);
if ($checkEmail->fetch()) {
    sendError('An account with this email address already exists.', 409, [
        'email' => 'This email is already registered.',
    ]);
}

// Duplicate student ID prevention
$checkSid = $pdo->prepare('SELECT id FROM users WHERE student_id = ? LIMIT 1');
$checkSid->execute([$studentId]);
if ($checkSid->fetch()) {
    sendError('This Student ID is already registered.', 409, [
        'student_id' => 'This Student ID is already in use.',
    ]);
}

$passwordHash = password_hash($password, PASSWORD_BCRYPT);

$stmt = $pdo->prepare(
    "INSERT INTO users (full_name, email, password_hash, role, student_id, phone, department, is_active)
     VALUES (?, ?, ?, 'student', ?, ?, ?, 1)"
);
$stmt->execute([
    $fullName,
    $email,
    $passwordHash,
    $studentId,
    $phone !== '' ? $phone : null,
    $department !== '' ? $department : null,
]);

$userId = (int)$pdo->lastInsertId();
$session = createAuthSession($pdo, $userId);

NotificationService::notify(
    $pdo,
    $userId,
    null,
    'system',
    'Welcome to UniBite!',
    'Your student account is ready. Explore the campus canteen menu and skip the wait with live FIFO queue tracking.'
);

$userStmt = $pdo->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
$userStmt->execute([$userId]);
$user = $userStmt->fetch();

sendSuccess([
    'token'      => $session['token'],
    'expires_at' => $session['expires_at'],
    'user'       => sanitizeUser($user),
], 'Registration successful. Welcome to UniBite!', 201);
