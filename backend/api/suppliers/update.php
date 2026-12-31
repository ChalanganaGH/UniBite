<?php
/**
 * PUT / POST /api/suppliers/update.php - Admin: Edit Supplier Details
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('PUT', 'POST', 'PATCH');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$data = getJsonBody();
$id            = (int)($data['id'] ?? 0);
$name          = cleanString($data['name'] ?? '', 150);
$contactPerson = cleanString($data['contact_person'] ?? '', 120);
$phone         = cleanString($data['phone'] ?? '', 30);
$email         = strtolower(cleanString($data['email'] ?? '', 150));
$address       = cleanString($data['address'] ?? '', 500);
$notes         = cleanString($data['notes'] ?? '', 1000);
$rawStatus     = (string)($data['status'] ?? 'active');
$status        = in_array($rawStatus, ['active', 'inactive'], true) ? $rawStatus : 'active';

if ($id <= 0) sendError('Valid supplier ID is required.', 422);
if (strlen($name) < 2) sendError('Supplier name is required.', 422);
if (strlen($phone) < 5) sendError('Valid phone number is required.', 422);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendError('Please enter a valid email address.', 422);
}

$exists = $pdo->prepare('SELECT id FROM suppliers WHERE id = ? LIMIT 1');
$exists->execute([$id]);
if (!$exists->fetch()) {
    sendError('Supplier not found.', 404);
}

$stmt = $pdo->prepare(
    'UPDATE suppliers
     SET name = ?, contact_person = ?, phone = ?, email = ?, address = ?, notes = ?, status = ?
     WHERE id = ?'
);
$stmt->execute([
    $name,
    $contactPerson !== '' ? $contactPerson : null,
    $phone,
    $email !== '' ? $email : null,
    $address !== '' ? $address : null,
    $notes !== '' ? $notes : null,
    $status,
    $id,
]);

$row = $pdo->prepare('SELECT * FROM suppliers WHERE id = ?');
$row->execute([$id]);

sendSuccess(['supplier' => $row->fetch()], 'Supplier updated successfully.');
