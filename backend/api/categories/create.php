<?php
/**
 * POST /api/categories/create.php - Admin: Create Food Category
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
$name         = cleanString($data['name'] ?? '', 100);
$description  = cleanString($data['description'] ?? '', 500);
$displayOrder = (int)($data['display_order'] ?? 0);

if (strlen($name) < 2) {
    sendError('Category name must be at least 2 characters.', 422);
}

$slug = slugify($name);
$dup = $pdo->prepare('SELECT id FROM food_categories WHERE name = ? OR slug = ? LIMIT 1');
$dup->execute([$name, $slug]);
if ($dup->fetch()) {
    sendError('A category with this name already exists.', 409);
}

$stmt = $pdo->prepare(
    'INSERT INTO food_categories (name, slug, description, display_order) VALUES (?, ?, ?, ?)'
);
$stmt->execute([$name, $slug, $description !== '' ? $description : null, $displayOrder]);

$id = (int)$pdo->lastInsertId();
$row = $pdo->prepare('SELECT * FROM food_categories WHERE id = ?');
$row->execute([$id]);

sendSuccess(['category' => $row->fetch()], 'Category created successfully.', 201);
