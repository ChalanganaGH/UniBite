<?php
/**
 * GET /api/students/list.php - Admin: List & Search Registered Students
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
$status = cleanString($_GET['status'] ?? '', 20); // 'active' | 'inactive'

$sql = "SELECT
            u.id, u.full_name, u.email, u.student_id, u.phone, u.department,
            u.is_active, u.created_at,
            COUNT(CASE WHEN o.is_sample_data = 0 THEN o.id END) AS total_orders,
            COALESCE(SUM(CASE WHEN o.is_sample_data = 0 AND o.status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent
        FROM users u
        LEFT JOIN orders o ON o.user_id = u.id
        WHERE u.role = 'student'";

$params = [];
if ($search !== '') {
    $sql .= ' AND (u.full_name LIKE ? OR u.email LIKE ? OR u.student_id LIKE ? OR u.department LIKE ?)';
    $like = "%{$search}%";
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
}
if ($status === 'active') {
    $sql .= ' AND u.is_active = 1';
} elseif ($status === 'inactive') {
    $sql .= ' AND u.is_active = 0';
}

$sql .= ' GROUP BY u.id ORDER BY u.created_at DESC';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$students = $stmt->fetchAll();

foreach ($students as &$s) {
    $s['id'] = (int)$s['id'];
    $s['is_active'] = (bool)$s['is_active'];
    $s['total_orders'] = (int)$s['total_orders'];
    $s['total_spent'] = round((float)$s['total_spent'], 2);
}

sendSuccess(['students' => $students]);
