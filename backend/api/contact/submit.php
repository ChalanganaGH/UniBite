<?php
/**
 * POST /api/contact/submit.php - Public Contact Inquiry Stored in MySQL
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';

requireMethod('POST');

$data = getJsonBody();
$name    = cleanString($data['name'] ?? '', 120);
$email   = strtolower(cleanString($data['email'] ?? '', 150));
$subject = cleanString($data['subject'] ?? '', 200);
$message = cleanString($data['message'] ?? '', 2000);

$errors = [];
if (strlen($name) < 2) $errors['name'] = 'Name is required.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Valid email is required.';
if (strlen($subject) < 3) $errors['subject'] = 'Subject is required.';
if (strlen($message) < 10) $errors['message'] = 'Message must be at least 10 characters.';

if (!empty($errors)) {
    sendError('Please check your contact form inputs.', 422, $errors);
}

$pdo = getDbConnection();
$stmt = $pdo->prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)');
$stmt->execute([$name, $email, $subject, $message]);

sendSuccess(['id' => (int)$pdo->lastInsertId()], 'Thank you! Your message has been received by the UniBite canteen team.', 201);
