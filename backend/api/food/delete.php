<?php
/**
 * DELETE / POST /api/food/delete.php - Admin: Delete Food Item (soft delete if referenced by order history)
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
if ($id <= 0) sendError('Valid food item ID is required.', 422);

$exists = $pdo->prepare('SELECT id FROM food_items WHERE id = ? AND is_deleted = 0 LIMIT 1');
$exists->execute([$id]);
if (!$exists->fetch()) {
    sendError('Food item not found.', 404);
}

$refStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM order_items WHERE food_item_id = ?');
$refStmt->execute([$id]);
$hasOrders = (int)($refStmt->fetch()['cnt'] ?? 0) > 0;

if ($hasOrders) {
    // Preserve referential integrity for historical orders via soft delete
    $pdo->prepare('UPDATE food_items SET is_deleted = 1, is_available = 0 WHERE id = ?')->execute([$id]);
} else {
    $pdo->prepare('DELETE FROM food_items WHERE id = ?')->execute([$id]);
}

sendSuccess(['id' => $id, 'soft_deleted' => $hasOrders], 'Food item removed successfully.');
