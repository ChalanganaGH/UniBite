<?php
/**
 * POST / GET /api/queue/estimate.php - Live Waiting Time Estimate for a Prospective Cart
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../services/QueueService.php';

requireMethod('GET', 'POST');

$pdo = getDbConnection();
$prepMinutes = 5.0;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = getJsonBody();
    $items = $data['items'] ?? [];
    if (is_array($items) && !empty($items)) {
        $ids = [];
        $qtyMap = [];
        foreach ($items as $it) {
            $fid = (int)($it['food_item_id'] ?? ($it['id'] ?? 0));
            $qty = max(1, (int)($it['quantity'] ?? 1));
            if ($fid > 0) {
                $ids[] = $fid;
                $qtyMap[$fid] = ($qtyMap[$fid] ?? 0) + $qty;
            }
        }
        if (!empty($ids)) {
            $ph = implode(',', array_fill(0, count($ids), '?'));
            $stmt = $pdo->prepare("SELECT id, prep_time_minutes FROM food_items WHERE id IN ({$ph})");
            $stmt->execute($ids);
            $calcItems = [];
            foreach ($stmt->fetchAll() as $row) {
                $calcItems[] = [
                    'prep_time_minutes' => (int)$row['prep_time_minutes'],
                    'quantity'          => $qtyMap[(int)$row['id']] ?? 1,
                ];
            }
            $prepMinutes = QueueService::calculateOrderPrepTime($calcItems);
        }
    } elseif (isset($data['prep_minutes'])) {
        $prepMinutes = max(2.0, (float)$data['prep_minutes']);
    }
} else {
    $prepMinutes = max(2.0, (float)($_GET['prep_minutes'] ?? 5));
}

$estimate = QueueService::estimateWaitForNewOrder($pdo, $prepMinutes);

sendSuccess($estimate);
