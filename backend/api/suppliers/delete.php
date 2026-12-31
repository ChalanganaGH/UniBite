<?php
/**
 * DELETE / POST /api/suppliers/delete.php - Admin: Delete Supplier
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

if ($id <= 0) {
    sendError('Valid supplier ID is required.', 422);
}

$exists = $pdo->prepare('SELECT id, name FROM suppliers WHERE id = ? LIMIT 1');
$exists->execute([$id]);
if (!$exists->fetch()) {
    sendError('Supplier not found.', 404);
}

// Check if active food items are linked; allow deletion (FK ON DELETE SET NULL) unless force=false
$linkedStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM food_items WHERE supplier_id = ? AND is_deleted = 0');
$linkedStmt->execute([$id]);
$linkedCount = (int)($linkedStmt->fetch()['cnt'] ?? 0);

$force = (bool)($data['force'] ?? ($_GET['force'] ?? false));
if ($linkedCount > 0 && !$force) {
    sendError(
        "This supplier is linked to {$linkedCount} active food item(s). Confirm force deletion to detach those items and remove the supplier.",
        409,
        ['linked_food_items' => $linkedCount]
    );
}

$pdo->prepare('DELETE FROM suppliers WHERE id = ?')->execute([$id]);

sendSuccess(['id' => $id], 'Supplier deleted successfully.');
