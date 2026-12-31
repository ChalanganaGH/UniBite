<?php
/**
 * GET /api/food/list.php - List Food Items (Search, Filter, Sort, Specials, Popular)
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';

requireMethod('GET');

$pdo = getDbConnection();

$search      = cleanString($_GET['search'] ?? '', 120);
$categoryId  = isset($_GET['category_id']) && $_GET['category_id'] !== '' ? (int)$_GET['category_id'] : null;
$supplierId  = isset($_GET['supplier_id']) && $_GET['supplier_id'] !== '' ? (int)$_GET['supplier_id'] : null;
$available   = $_GET['available'] ?? '';
$popular     = $_GET['popular'] ?? '';
$special     = $_GET['special'] ?? '';
$sort        = cleanString($_GET['sort'] ?? 'featured', 30);

$sql = "SELECT
            f.*,
            c.name AS category_name,
            c.slug AS category_slug,
            s.name AS supplier_name
        FROM food_items f
        INNER JOIN food_categories c ON c.id = f.category_id
        LEFT JOIN suppliers s ON s.id = f.supplier_id
        WHERE f.is_deleted = 0";
$params = [];

if ($search !== '') {
    $sql .= ' AND (f.name LIKE ? OR f.description LIKE ? OR c.name LIKE ?)';
    $like = "%{$search}%";
    $params = array_merge($params, [$like, $like, $like]);
}
if ($categoryId !== null && $categoryId > 0) {
    $sql .= ' AND f.category_id = ?';
    $params[] = $categoryId;
}
if ($supplierId !== null && $supplierId > 0) {
    $sql .= ' AND f.supplier_id = ?';
    $params[] = $supplierId;
}
if ($available === '1' || $available === 'true') {
    $sql .= ' AND f.is_available = 1 AND f.stock_quantity > 0';
} elseif ($available === '0' || $available === 'false') {
    $sql .= ' AND (f.is_available = 0 OR f.stock_quantity = 0)';
}
if ($popular === '1' || $popular === 'true') {
    $sql .= ' AND f.is_popular = 1';
}
if ($special === '1' || $special === 'true') {
    $sql .= ' AND f.is_todays_special = 1';
}

switch ($sort) {
    case 'price_asc':
        $sql .= ' ORDER BY f.price ASC, f.name ASC';
        break;
    case 'price_desc':
        $sql .= ' ORDER BY f.price DESC, f.name ASC';
        break;
    case 'prep_asc':
        $sql .= ' ORDER BY f.prep_time_minutes ASC, f.name ASC';
        break;
    case 'name_asc':
        $sql .= ' ORDER BY f.name ASC';
        break;
    case 'newest':
        $sql .= ' ORDER BY f.created_at DESC';
        break;
    default:
        $sql .= ' ORDER BY f.is_todays_special DESC, f.is_popular DESC, f.id ASC';
        break;
}

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$items = $stmt->fetchAll();

foreach ($items as &$item) {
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
}

sendSuccess(['items' => $items]);
