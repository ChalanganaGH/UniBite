<?php
/**
 * POST /api/suppliers/create.php - Admin: Add Canteen Supplier
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$data = getJsonBody();
$name          = cleanString($data['name'] ?? '', 150);
$contactPerson = cleanString($data['contact_person'] ?? '', 120);
$phone         = cleanString($data['phone'] ?? '', 30);
$email         = strtolower(cleanString($data['email'] ?? '', 150));
$address       = cleanString($data['address'] ?? '', 500);
$notes         = cleanString($data['notes'] ?? '', 1000);
$rawStatus     = (string)($data['status'] ?? 'active');
$status        = in_array($rawStatus, ['active', 'inactive'], true) ? $rawStatus : 'active';

$errors = [];
if (strlen($name) < 2) $errors['name'] = 'Supplier name is required.';
if (strlen($phone) < 5) $errors['phone'] = 'Valid phone number is required.';
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}
if (!empty($errors)) {
    sendError('Validation failed.', 422, $errors);
}

$stmt = $pdo->prepare(
    'INSERT INTO suppliers (name, contact_person, phone, email, address, notes, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)'
);
$stmt->execute([
    $name,
    $contactPerson !== '' ? $contactPerson : null,
    $phone,
    $email !== '' ? $email : null,
    $address !== '' ? $address : null,
    $notes !== '' ? $notes : null,
    $status,
]);

$id = (int)$pdo->lastInsertId();
$row = $pdo->prepare('SELECT * FROM suppliers WHERE id = ?');
$row->execute([$id]);

sendSuccess(['supplier' => $row->fetch()], 'Supplier added successfully.', 201);
