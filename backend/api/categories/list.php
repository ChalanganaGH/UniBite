<?php
/**
 * GET /api/categories/list.php - Public/Admin: List Food Categories
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';

requireMethod('GET');

$pdo = getDbConnection();

$stmt = $pdo->query(
    "SELECT
        c.*,
        COUNT(CASE WHEN f.is_deleted = 0 THEN f.id END) AS food_count,
        COUNT(CASE WHEN f.is_deleted = 0 AND f.is_available = 1 AND f.stock_quantity > 0 THEN f.id END) AS available_count
     FROM food_categories c
     LEFT JOIN food_items f ON f.category_id = c.id
     GROUP BY c.id
     ORDER BY c.display_order ASC, c.name ASC"
);
$categories = $stmt->fetchAll();

foreach ($categories as &$c) {
    $c['id'] = (int)$c['id'];
    $c['display_order'] = (int)$c['display_order'];
    $c['food_count'] = (int)$c['food_count'];
    $c['available_count'] = (int)$c['available_count'];
}

sendSuccess(['categories' => $categories]);
