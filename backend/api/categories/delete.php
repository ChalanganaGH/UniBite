<?php
/**
 * DELETE / POST /api/categories/delete.php - Admin: Delete Food Category
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('DELETE', 'POST');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$data = getJsonBody();
$id = (int)($data['id'] ?? ($_GET['id'] ?? 0));
if ($id <= 0) sendError('Valid category ID is required.', 422);

$cntStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM food_items WHERE category_id = ?');
$cntStmt->execute([$id]);
$cnt = (int)($cntStmt->fetch()['cnt'] ?? 0);

if ($cnt > 0) {
    sendError("Cannot delete category because {$cnt} food item(s) belong to it. Reassign those items first.", 409);
}

$del = $pdo->prepare('DELETE FROM food_categories WHERE id = ?');
$del->execute([$id]);
if ($del->rowCount() === 0) {
    sendError('Category not found.', 404);
}

sendSuccess(['id' => $id], 'Category deleted successfully.');
