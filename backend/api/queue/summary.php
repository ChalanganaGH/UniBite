<?php
/**
 * GET /api/queue/summary.php - Public Canteen Live Queue Status Summary
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../services/QueueService.php';

requireMethod('GET');

$pdo = getDbConnection();
$activeQueue = QueueService::syncTodayQueue($pdo);
$estimate5 = QueueService::estimateWaitForNewOrder($pdo, 5.0);

$nowServing = null;
foreach ($activeQueue as $q) {
    if ($q['queue_status'] === 'In Progress') {
        $nowServing = $q['queue_number'];
        break;
    }
}
if ($nowServing === null && !empty($activeQueue)) {
    $nowServing = $activeQueue[0]['queue_number'];
}

sendSuccess([
    'active_queue_length'    => count($activeQueue),
    'kitchen_status'         => $estimate5['kitchen_status'],
    'now_serving'            => $nowServing,
    'avg_new_order_wait_min' => $estimate5['estimated_wait_minutes'],
]);
