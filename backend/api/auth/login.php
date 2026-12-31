<?php
/**
 * POST /api/auth/login.php - Student & Admin Login
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST');

$data = getJsonBody();
$email        = strtolower(cleanString($data['email'] ?? '', 150));
$password     = (string)($data['password'] ?? '');
$expectedRole = cleanString($data['role'] ?? '', 20); // optional: 'student' or 'admin'

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    sendError('Please provide a valid email address and password.', 422);
}

$pdo = getDbConnection();
$stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    sendError('Invalid email or password.', 401);
}

if ((int)$user['is_active'] !== 1) {
    sendError('Your account has been deactivated. Please contact the canteen administrator.', 403);
}

if ($expectedRole !== '' && $user['role'] !== $expectedRole) {
    if ($expectedRole === 'admin') {
        sendError('Access denied. Please use the Student Login portal for student accounts.', 403);
    }
    sendError('Please sign in through the Admin Login portal for administrator accounts.', 403);
}

// Clean up expired sessions for this user
$pdo->prepare('DELETE FROM user_sessions WHERE user_id = ? AND expires_at <= NOW()')
    ->execute([(int)$user['id']]);

$session = createAuthSession($pdo, (int)$user['id']);

sendSuccess([
    'token'      => $session['token'],
    'expires_at' => $session['expires_at'],
    'user'       => sanitizeUser($user),
], 'Login successful.');
