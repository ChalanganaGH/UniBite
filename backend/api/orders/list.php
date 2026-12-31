<?php
/**
 * GET /api/orders/list.php - List Orders (Student sees own real orders; Admin sees all orders with filters)
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/QueueService.php';

requireMethod('GET');

$pdo = getDbConnection();
$user = requireAuth($pdo);

// Sync today's active queue first so positions/wait times are fresh
QueueService::syncTodayQueue($pdo);

$status       = cleanString($_GET['status'] ?? '', 40);
$search       = cleanString($_GET['search'] ?? '', 120);
$includeSample = ($user['role'] === 'admin') && (($_GET['include_sample'] ?? '0') === '1');
$page         = max(1, (int)($_GET['page'] ?? 1));
$limit        = min(100, max(5, (int)($_GET['limit'] ?? 25)));
$offset       = ($page - 1) * $limit;

$where = [];
$params = [];

if ($user['role'] === 'student') {
    $where[] = 'o.user_id = ?';
    $params[] = (int)$user['id'];
    $where[] = 'o.is_sample_data = 0';
} elseif (!$includeSample) {
    $where[] = 'o.is_sample_data = 0';
}

if ($status !== '' && $status !== 'all') {
    $where[] = 'o.status = ?';
    $params[] = $status;
}

if ($search !== '') {
    $where[] = '(o.order_number LIKE ? OR u.full_name LIKE ? OR u.student_id LIKE ? OR q.queue_number LIKE ?)';
    $like = "%{$search}%";
    $params = array_merge($params, [$like, $like, $like, $like]);
}

$whereSql = !empty($where) ? 'WHERE ' . implode(' AND ', $where) : '';

// Total count for pagination
$cntStmt = $pdo->prepare(
    "SELECT COUNT(*) AS total
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     LEFT JOIN queue q ON q.order_id = o.id
     {$whereSql}"
);
$cntStmt->execute($params);
$total = (int)($cntStmt->fetch()['total'] ?? 0);

$sql = "SELECT
            o.*,
            u.full_name AS student_name,
            u.email AS student_email,
            u.student_id AS student_code,
            q.queue_number,
            q.queue_position,
            q.queue_status,
            q.estimated_prep_minutes,
            q.estimated_wait_minutes,
            t.initial_estimated_wait_minutes,
            t.actual_wait_time_minutes,
            t.absolute_error_minutes
        FROM orders o
        INNER JOIN users u ON u.id = o.user_id
        LEFT JOIN queue q ON q.order_id = o.id
        LEFT JOIN order_timing_records t ON t.order_id = o.id
        {$whereSql}
        ORDER BY o.placed_at DESC
        LIMIT {$limit} OFFSET {$offset}";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$orders = $stmt->fetchAll();

// Attach order_items in a single batched query
if (!empty($orders)) {
    $orderIds = array_map(static fn($o) => (int)$o['id'], $orders);
    $ph = implode(',', array_fill(0, count($orderIds), '?'));
    $itemsStmt = $pdo->prepare(
        "SELECT oi.*, f.image_url
         FROM order_items oi
         LEFT JOIN food_items f ON f.id = oi.food_item_id
         WHERE oi.order_id IN ({$ph})
         ORDER BY oi.id ASC"
    );
    $itemsStmt->execute($orderIds);
    $itemsByOrder = [];
    foreach ($itemsStmt->fetchAll() as $it) {
        $oid = (int)$it['order_id'];
        $it['unit_price'] = round((float)$it['unit_price'], 2);
        $it['subtotal']   = round((float)$it['subtotal'], 2);
        $it['quantity']   = (int)$it['quantity'];
        $itemsByOrder[$oid][] = $it;
    }

    foreach ($orders as &$o) {
        $oid = (int)$o['id'];
        $o['id'] = $oid;
        $o['total_amount'] = round((float)$o['total_amount'], 2);
        $o['is_sample_data'] = (bool)$o['is_sample_data'];
        $o['queue_position'] = $o['queue_position'] !== null ? (int)$o['queue_position'] : null;
        $o['estimated_wait_minutes'] = $o['estimated_wait_minutes'] !== null ? round((float)$o['estimated_wait_minutes'], 1) : null;
        $o['can_cancel'] = in_array($o['status'], ['Pending', 'Confirmed'], true);
        $o['items'] = $itemsByOrder[$oid] ?? [];
    }
}

sendSuccess([
    'orders'     => $orders,
    'pagination' => [
        'page'        => $page,
        'limit'       => $limit,
        'total'       => $total,
        'total_pages' => (int)ceil($total / $limit),
    ],
]);
