<?php
/**
 * POST / PUT /api/food/update.php - Admin: Update Food Item (JSON or multipart/form-data)
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST', 'PUT', 'PATCH');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$isMultipart = stripos($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data') !== false;
$data = $isMultipart ? $_POST : getJsonBody();

$id = (int)($data['id'] ?? 0);
if ($id <= 0) {
    sendError('Valid food item ID is required.', 422);
}

$existingStmt = $pdo->prepare('SELECT * FROM food_items WHERE id = ? AND is_deleted = 0 LIMIT 1');
$existingStmt->execute([$id]);
$existing = $existingStmt->fetch();
if (!$existing) {
    sendError('Food item not found.', 404);
}

$name              = array_key_exists('name', $data) ? cleanString($data['name'], 150) : $existing['name'];
$description       = array_key_exists('description', $data) ? cleanString($data['description'], 2000) : $existing['description'];
$categoryId        = array_key_exists('category_id', $data) ? (int)$data['category_id'] : (int)$existing['category_id'];
$supplierId        = array_key_exists('supplier_id', $data)
    ? ($data['supplier_id'] === '' || $data['supplier_id'] === null ? null : (int)$data['supplier_id'])
    : ($existing['supplier_id'] !== null ? (int)$existing['supplier_id'] : null);
$price             = array_key_exists('price', $data) ? (float)$data['price'] : (float)$existing['price'];
$prepTime          = array_key_exists('prep_time_minutes', $data) ? (int)$data['prep_time_minutes'] : (int)$existing['prep_time_minutes'];
$stockQty          = array_key_exists('stock_quantity', $data) ? (int)$data['stock_quantity'] : (int)$existing['stock_quantity'];
$lowStockThreshold = array_key_exists('low_stock_threshold', $data) ? (int)$data['low_stock_threshold'] : (int)$existing['low_stock_threshold'];
$isAvailable       = array_key_exists('is_available', $data) ? (filter_var($data['is_available'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0) : (int)$existing['is_available'];
$isPopular         = array_key_exists('is_popular', $data) ? (filter_var($data['is_popular'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0) : (int)$existing['is_popular'];
$isTodaysSpecial   = array_key_exists('is_todays_special', $data) ? (filter_var($data['is_todays_special'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0) : (int)$existing['is_todays_special'];
$imageUrl          = array_key_exists('image_url', $data) && $data['image_url'] !== '' ? cleanString($data['image_url'], 255) : $existing['image_url'];

if (strlen($name) < 2) sendError('Food name must be at least 2 characters.', 422);
if ($price <= 0) sendError('Price must be greater than 0.', 422);
if ($prepTime < 1 || $prepTime > 120) sendError('Prep time must be between 1 and 120 minutes.', 422);
if ($stockQty < 0) sendError('Stock quantity cannot be negative.', 422);

if (!empty($_FILES['image']) && ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $imageUrl = handleFoodImageUpload($_FILES['image']);
}

$stmt = $pdo->prepare(
    'UPDATE food_items
     SET category_id = ?, supplier_id = ?, name = ?, description = ?, price = ?, image_url = ?,
         prep_time_minutes = ?, stock_quantity = ?, low_stock_threshold = ?,
         is_available = ?, is_popular = ?, is_todays_special = ?
     WHERE id = ?'
);
$stmt->execute([
    $categoryId,
    $supplierId,
    $name,
    $description,
    round($price, 2),
    $imageUrl,
    $prepTime,
    $stockQty,
    max(1, $lowStockThreshold),
    $isAvailable,
    $isPopular,
    $isTodaysSpecial,
    $id,
]);

$row = $pdo->prepare(
    'SELECT f.*, c.name AS category_name, s.name AS supplier_name
     FROM food_items f
     INNER JOIN food_categories c ON c.id = f.category_id
     LEFT JOIN suppliers s ON s.id = f.supplier_id
     WHERE f.id = ?'
);
$row->execute([$id]);

sendSuccess(['item' => $row->fetch()], 'Food item updated successfully.');
