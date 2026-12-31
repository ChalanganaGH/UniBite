<?php
/**
 * GET /api/suppliers/list.php - Admin: List & Search Suppliers
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$search = cleanString($_GET['search'] ?? '', 120);
$status = cleanString($_GET['status'] ?? '', 20);

$sql = "SELECT
            s.*,
            COUNT(CASE WHEN f.is_deleted = 0 THEN f.id END) AS food_item_count
        FROM suppliers s
        LEFT JOIN food_items f ON f.supplier_id = s.id
        WHERE 1=1";
$params = [];

if ($search !== '') {
    $sql .= ' AND (s.name LIKE ? OR s.contact_person LIKE ? OR s.email LIKE ? OR s.phone LIKE ?)';
    $like = "%{$search}%";
    $params = array_merge($params, [$like, $like, $like, $like]);
}
if (in_array($status, ['active', 'inactive'], true)) {
    $sql .= ' AND s.status = ?';
    $params[] = $status;
}

$sql .= ' GROUP BY s.id ORDER BY s.created_at DESC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$suppliers = $stmt->fetchAll();

foreach ($suppliers as &$s) {
    $s['id'] = (int)$s['id'];
    $s['food_item_count'] = (int)$s['food_item_count'];
}

sendSuccess(['suppliers' => $suppliers]);
