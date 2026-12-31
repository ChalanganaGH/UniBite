<?php
/**
 * GET /api/reports/mae.php - Admin: Waiting-Time Estimation Accuracy & Mean Absolute Error (MAE) Report
 *
 * Formula:
 *   Absolute Error = |Actual Waiting Time - Estimated Waiting Time|
 *   MAE = Sum(Absolute Errors) / Number of Completed Orders
 *
 * Strictly separates REAL operational orders (is_sample_data = 0) from
 * clearly labeled SAMPLE evaluation data (is_sample_data = 1).
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('GET');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

$scope = cleanString($_GET['scope'] ?? 'real', 20); // 'real' | 'sample' | 'all'
if (!in_array($scope, ['real', 'sample', 'all'], true)) {
    $scope = 'real';
}

$fetchGroup = static function (PDO $pdo, string $filterSql): array {
    $stmt = $pdo->query(
        "SELECT
            o.id AS order_id,
            o.order_number,
            o.status,
            o.placed_at,
            o.is_sample_data,
            u.full_name AS student_name,
            q.queue_number,
            t.estimated_prep_time_minutes,
            t.initial_estimated_wait_minutes,
            t.actual_prep_time_minutes,
            t.actual_wait_time_minutes,
            t.absolute_error_minutes,
            t.prep_started_at,
            t.ready_at,
            t.completed_at
         FROM order_timing_records t
         INNER JOIN orders o ON o.id = t.order_id
         INNER JOIN users u ON u.id = o.user_id
         LEFT JOIN queue q ON q.order_id = o.id
         WHERE t.actual_wait_time_minutes IS NOT NULL
           AND o.status IN ('Ready for Pickup', 'Completed')
           AND {$filterSql}
         ORDER BY o.placed_at DESC"
    );
    $records = $stmt->fetchAll();

    $count = count($records);
    $sumAbsError = 0.0;
    $sumEst = 0.0;
    $sumAct = 0.0;
    $within2Min = 0;

    foreach ($records as &$r) {
        $est = round((float)$r['initial_estimated_wait_minutes'], 2);
        $act = round((float)$r['actual_wait_time_minutes'], 2);
        $err = round(abs($act - $est), 2);
        $r['initial_estimated_wait_minutes'] = $est;
        $r['actual_wait_time_minutes'] = $act;
        $r['absolute_error_minutes'] = $err;
        $r['is_sample_data'] = (bool)$r['is_sample_data'];
        $r['data_source_label'] = $r['is_sample_data'] ? 'Sample Benchmark Data' : 'Real Order';

        $sumAbsError += $err;
        $sumEst += $est;
        $sumAct += $act;
        if ($err <= 2.0) {
            $within2Min++;
        }
    }

    return [
        'evaluated_orders_count'   => $count,
        'mae_minutes'              => $count > 0 ? round($sumAbsError / $count, 2) : null,
        'sum_absolute_error'       => round($sumAbsError, 2),
        'avg_estimated_wait'       => $count > 0 ? round($sumEst / $count, 2) : null,
        'avg_actual_wait'          => $count > 0 ? round($sumAct / $count, 2) : null,
        'within_2min_accuracy_pct' => $count > 0 ? round(($within2Min / $count) * 100, 1) : null,
        'records'                  => $records,
    ];
};

$realReport   = $fetchGroup($pdo, 'o.is_sample_data = 0');
$sampleReport = $fetchGroup($pdo, 'o.is_sample_data = 1');

$activeReport = $scope === 'sample'
    ? $sampleReport
    : ($scope === 'all' ? $fetchGroup($pdo, '1=1') : $realReport);

sendSuccess([
    'scope'         => $scope,
    'formula'       => 'MAE = Sum(|Actual Waiting Time - Estimated Waiting Time|) / Number of Completed Orders',
    'active_report' => $activeReport,
    'real_summary'  => [
        'count'       => $realReport['evaluated_orders_count'],
        'mae_minutes' => $realReport['mae_minutes'],
    ],
    'sample_summary'=> [
        'count'       => $sampleReport['evaluated_orders_count'],
        'mae_minutes' => $sampleReport['mae_minutes'],
        'disclaimer'  => 'Sample benchmark dataset is explicitly tagged (is_sample_data = 1) for academic MAE evaluation and is never mixed with real student order counts.',
    ],
]);
