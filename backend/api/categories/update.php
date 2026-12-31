<?php
/**
 * PUT / POST /api/categories/update.php - Admin: Update Food Category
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
$id           = (int)($data['id'] ?? 0);
$name         = cleanString($data['name'] ?? '', 100);
$description  = cleanString($data['description'] ?? '', 500);
$displayOrder = (int)($data['display_order'] ?? 0);

if ($id <= 0) sendError('Valid category ID is required.', 422);
if (strlen($name) < 2) sendError('Category name must be at least 2 characters.', 422);

$slug = slugify($name);
$dup = $pdo->prepare('SELECT id FROM food_categories WHERE (name = ? OR slug = ?) AND id != ? LIMIT 1');
$dup->execute([$name, $slug, $id]);
if ($dup->fetch()) {
    sendError('Another category with this name already exists.', 409);
}

$stmt = $pdo->prepare(
    'UPDATE food_categories SET name = ?, slug = ?, description = ?, display_order = ? WHERE id = ?'
);
$stmt->execute([$name, $slug, $description !== '' ? $description : null, $displayOrder, $id]);

$row = $pdo->prepare('SELECT * FROM food_categories WHERE id = ?');
$row->execute([$id]);
$updated = $row->fetch();
if (!$updated) {
    sendError('Category not found.', 404);
}

sendSuccess(['category' => $updated], 'Category updated successfully.');
