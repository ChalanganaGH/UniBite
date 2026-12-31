<?php
/**
 * POST /api/food/create.php - Admin: Create Food Item (JSON or multipart/form-data with image)
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$isMultipart = stripos($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data') !== false;
$data = $isMultipart ? $_POST : getJsonBody();

$name              = cleanString($data['name'] ?? '', 150);
$description       = cleanString($data['description'] ?? '', 2000);
$categoryId        = (int)($data['category_id'] ?? 0);
$supplierId        = isset($data['supplier_id']) && $data['supplier_id'] !== '' ? (int)$data['supplier_id'] : null;
$price             = (float)($data['price'] ?? -1);
$prepTime          = (int)($data['prep_time_minutes'] ?? 5);
$stockQty          = (int)($data['stock_quantity'] ?? 50);
$lowStockThreshold = (int)($data['low_stock_threshold'] ?? 10);
$isAvailable       = filter_var($data['is_available'] ?? true, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
$isPopular         = filter_var($data['is_popular'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
$isTodaysSpecial   = filter_var($data['is_todays_special'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
$imageUrl          = cleanString($data['image_url'] ?? '', 255);

$errors = [];
if (strlen($name) < 2) $errors['name'] = 'Food name must be at least 2 characters.';
if (strlen($description) < 5) $errors['description'] = 'Please enter a short description.';
if ($categoryId <= 0) $errors['category_id'] = 'Please select a valid category.';
if ($price <= 0) $errors['price'] = 'Price must be greater than 0.';
if ($prepTime < 1 || $prepTime > 120) $errors['prep_time_minutes'] = 'Prep time must be between 1 and 120 minutes.';
if ($stockQty < 0) $errors['stock_quantity'] = 'Stock quantity cannot be negative.';

if (!empty($errors)) {
    sendError('Validation failed.', 422, $errors);
}

// Handle optional image file upload
if (!empty($_FILES['image']) && ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $imageUrl = handleFoodImageUpload($_FILES['image']);
}

$stmt = $pdo->prepare(
    'INSERT INTO food_items
     (category_id, supplier_id, name, description, price, image_url, prep_time_minutes,
      stock_quantity, low_stock_threshold, is_available, is_popular, is_todays_special)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
);
$stmt->execute([
    $categoryId,
    $supplierId,
    $name,
    $description,
    round($price, 2),
    $imageUrl !== '' ? $imageUrl : '/uploads/food/chicken-rice-bowl.jpg',
    $prepTime,
    $stockQty,
    max(1, $lowStockThreshold),
    $isAvailable,
    $isPopular,
    $isTodaysSpecial,
]);

$id = (int)$pdo->lastInsertId();
$row = $pdo->prepare(
    'SELECT f.*, c.name AS category_name, s.name AS supplier_name
     FROM food_items f
     INNER JOIN food_categories c ON c.id = f.category_id
     LEFT JOIN suppliers s ON s.id = f.supplier_id
     WHERE f.id = ?'
);
$row->execute([$id]);

sendSuccess(['item' => $row->fetch()], 'Food item created successfully.', 201);
