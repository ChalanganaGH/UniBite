<?php
/**
 * GET /api/food/detail.php?id=1 - Single Food Item Details
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';

requireMethod('GET');

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) {
    sendError('Valid food item ID is required.', 422);
}

$pdo = getDbConnection();
$stmt = $pdo->prepare(
    "SELECT
        f.*,
        c.name AS category_name,
        c.slug AS category_slug,
        s.name AS supplier_name
     FROM food_items f
     INNER JOIN food_categories c ON c.id = f.category_id
     LEFT JOIN suppliers s ON s.id = f.supplier_id
     WHERE f.id = ? AND f.is_deleted = 0
     LIMIT 1"
);
$stmt->execute([$id]);
$item = $stmt->fetch();

if (!$item) {
    sendError('Food item not found.', 404);
}

$item['id'] = (int)$item['id'];
$item['category_id'] = (int)$item['category_id'];
$item['supplier_id'] = $item['supplier_id'] !== null ? (int)$item['supplier_id'] : null;
$item['price'] = round((float)$item['price'], 2);
$item['prep_time_minutes'] = (int)$item['prep_time_minutes'];
$item['stock_quantity'] = (int)$item['stock_quantity'];
$item['low_stock_threshold'] = (int)$item['low_stock_threshold'];
$item['is_available'] = (bool)$item['is_available'];
$item['is_popular'] = (bool)$item['is_popular'];
$item['is_todays_special'] = (bool)$item['is_todays_special'];
$item['is_low_stock'] = $item['stock_quantity'] > 0 && $item['stock_quantity'] <= $item['low_stock_threshold'];
$item['effectively_available'] = $item['is_available'] && $item['stock_quantity'] > 0;

sendSuccess(['item' => $item]);
