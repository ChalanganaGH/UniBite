<?php
/**
 * UniBite Smart FIFO Queue & Waiting Time Estimation Service
 *
 * Waiting Time Formula:
 *   Estimated Waiting Time =
 *       Remaining preparation time of the currently active (Preparing) order(s)
 *     + Preparation times of all waiting orders ahead in the FIFO queue
 *     + Preparation time of the student's own order
 *
 *   If the kitchen is idle, Estimated Waiting Time = Preparation time of the student's own order.
 *
 * Multi-Item Preparation Time Rule:
 *   For each item line (base prep p, qty q):
 *       itemPrep = p + (q - 1) * (0.35 * p)
 *   Sorted descending [t1, t2, ..., tk]:
 *       orderPrep = round(max(2.0, t1 + 0.5 * sum(t2..tk)), 1)
 */

declare(strict_types=1);

class QueueService
{
    /**
     * Calculate estimated preparation time (minutes) for an order's items.
     *
     * @param array<int, array{prep_time_minutes:int|float, quantity:int}> $items
     */
    public static function calculateOrderPrepTime(array $items): float
    {
        if (empty($items)) {
            return 2.0;
        }

        $linePreps = [];
        foreach ($items as $item) {
            $base = max(1.0, (float)($item['prep_time_minutes'] ?? 5));
            $qty  = max(1, (int)($item['quantity'] ?? 1));
            $linePreps[] = $base + (($qty - 1) * (0.35 * $base));
        }

        rsort($linePreps, SORT_NUMERIC);
        $primary = $linePreps[0];
        $additional = 0.0;
        for ($i = 1; $i < count($linePreps); $i++) {
            $additional += 0.5 * $linePreps[$i];
        }

        return round(max(2.0, $primary + $additional), 1);
    }

    /**
     * Compute remaining preparation time for an active queue entry.
     */
    private static function computeRemainingPrep(array $row, int $nowTs): float
    {
        $prep = (float)$row['estimated_prep_minutes'];
        if ($row['queue_status'] === 'In Progress' && !empty($row['started_at'])) {
            $startedTs = strtotime($row['started_at']);
            $elapsedMin = max(0.0, ($nowTs - $startedTs) / 60.0);
            return round(max(1.0, $prep - $elapsedMin), 1);
        }
        return round(max(1.0, $prep), 1);
    }

    /**
     * Recalculate and persist FIFO queue positions and dynamic estimated wait times
     * for all active orders in today's operating queue.
     */
    public static function syncTodayQueue(PDO $pdo): array
    {
        $stmt = $pdo->query(
            "SELECT
                q.id AS queue_id,
                q.order_id,
                q.queue_date,
                q.queue_sequence,
                q.queue_number,
                q.queue_status,
                q.estimated_prep_minutes,
                q.estimated_wait_minutes,
                q.joined_at,
                q.started_at,
                o.order_number,
                o.user_id,
                o.total_amount,
                o.status AS order_status,
                o.notes,
                o.placed_at,
                u.full_name AS student_name,
                u.student_id AS student_code,
                u.email AS student_email
             FROM queue q
             INNER JOIN orders o ON o.id = q.order_id
             INNER JOIN users u ON u.id = o.user_id
             WHERE q.queue_date = CURDATE()
               AND q.queue_status IN ('Waiting', 'In Progress')
               AND o.status IN ('Pending', 'Confirmed', 'Preparing')
               AND o.is_sample_data = 0
             ORDER BY
               CASE WHEN q.queue_status = 'In Progress' THEN 0 ELSE 1 END ASC,
               q.queue_sequence ASC"
        );
        $rows = $stmt->fetchAll();

        $nowTs = time();
        $cumulativeAhead = 0.0;
        $position = 1;

        $updateQueue = $pdo->prepare(
            'UPDATE queue SET queue_position = ?, estimated_wait_minutes = ? WHERE id = ?'
        );
        $updateTiming = $pdo->prepare(
            'UPDATE order_timing_records SET current_estimated_wait_minutes = ? WHERE order_id = ?'
        );

        $synced = [];
        foreach ($rows as $row) {
            $remaining = self::computeRemainingPrep($row, $nowTs);
            $estimatedWait = round($cumulativeAhead + $remaining, 1);

            $updateQueue->execute([$position, $estimatedWait, (int)$row['queue_id']]);
            $updateTiming->execute([$estimatedWait, (int)$row['order_id']]);

            $row['queue_position'] = $position;
            $row['remaining_prep_minutes'] = $remaining;
            $row['estimated_wait_minutes'] = $estimatedWait;
            $row['orders_ahead'] = $position - 1;
            $synced[] = $row;

            $cumulativeAhead += $remaining;
            $position++;
        }

        return $synced;
    }

    /**
     * Estimate waiting time for a prospective order given its calculated prep time.
     */
    public static function estimateWaitForNewOrder(PDO $pdo, float $newOrderPrepMinutes): array
    {
        $activeQueue = self::syncTodayQueue($pdo);
        $aheadMinutes = 0.0;
        $inProgressCount = 0;

        foreach ($activeQueue as $entry) {
            $aheadMinutes += (float)$entry['remaining_prep_minutes'];
            if ($entry['queue_status'] === 'In Progress') {
                $inProgressCount++;
            }
        }

        $totalWait = round($aheadMinutes + $newOrderPrepMinutes, 1);

        return [
            'kitchen_status'         => count($activeQueue) === 0 ? 'Idle' : 'Busy',
            'active_orders_ahead'    => count($activeQueue),
            'preparing_now_count'    => $inProgressCount,
            'ahead_wait_minutes'     => round($aheadMinutes, 1),
            'order_prep_minutes'     => round($newOrderPrepMinutes, 1),
            'estimated_wait_minutes' => $totalWait,
            'next_queue_position'    => count($activeQueue) + 1,
        ];
    }

    /**
     * Assign the next unique FIFO queue number for today inside an open transaction.
     */
    public static function enqueueOrder(PDO $pdo, int $orderId, float $prepMinutes): array
    {
        // Lock today's queue rows to guarantee zero duplicate queue numbers
        $seqStmt = $pdo->query(
            'SELECT COALESCE(MAX(queue_sequence), 0) AS max_seq
             FROM queue
             WHERE queue_date = CURDATE()
             FOR UPDATE'
        );
        $maxSeq = (int)($seqStmt->fetch()['max_seq'] ?? 0);
        $nextSeq = $maxSeq + 1;
        $queueNumber = sprintf('Q-%03d', $nextSeq);

        // Compute current ahead wait time before inserting this order
        $estimate = self::estimateWaitForNewOrder($pdo, $prepMinutes);
        $initialWait = $estimate['estimated_wait_minutes'];
        $initialPos  = $estimate['next_queue_position'];

        $insertQueue = $pdo->prepare(
            "INSERT INTO queue
             (order_id, queue_date, queue_sequence, queue_number, queue_position, queue_status,
              estimated_prep_minutes, estimated_wait_minutes, joined_at)
             VALUES (?, CURDATE(), ?, ?, ?, 'Waiting', ?, ?, NOW())"
        );
        $insertQueue->execute([
            $orderId,
            $nextSeq,
            $queueNumber,
            $initialPos,
            $prepMinutes,
            $initialWait,
        ]);

        $insertTiming = $pdo->prepare(
            'INSERT INTO order_timing_records
             (order_id, estimated_prep_time_minutes, initial_estimated_wait_minutes, current_estimated_wait_minutes, is_sample_data)
             VALUES (?, ?, ?, ?, 0)'
        );
        $insertTiming->execute([
            $orderId,
            $prepMinutes,
            $initialWait,
            $initialWait,
        ]);

        // Re-sync queue to ensure total consistency
        self::syncTodayQueue($pdo);

        return [
            'queue_sequence'         => $nextSeq,
            'queue_number'           => $queueNumber,
            'queue_position'         => $initialPos,
            'estimated_prep_minutes' => $prepMinutes,
            'estimated_wait_minutes' => $initialWait,
        ];
    }

    /**
     * Transition an order status, update timestamps, record actual wait & MAE error,
     * and recalculate the active FIFO queue.
     */
    public static function transitionOrderStatus(
        PDO $pdo,
        array $order,
        string $newStatus,
        ?string $cancelReason = null,
        ?string $cancelledBy = null
    ): array {
        $orderId = (int)$order['id'];
        $currentStatus = $order['status'];

        $validTransitions = [
            'Pending'          => ['Confirmed', 'Preparing', 'Cancelled'],
            'Confirmed'        => ['Preparing', 'Cancelled'],
            'Preparing'        => ['Ready for Pickup', 'Cancelled'],
            'Ready for Pickup' => ['Completed'],
            'Completed'        => [],
            'Cancelled'        => [],
        ];

        if ($currentStatus === $newStatus) {
            return ['changed' => false];
        }

        if (!in_array($newStatus, $validTransitions[$currentStatus] ?? [], true)) {
            throw new InvalidArgumentException(
                "Invalid status transition from '{$currentStatus}' to '{$newStatus}'."
            );
        }

        $now = date('Y-m-d H:i:s');

        switch ($newStatus) {
            case 'Confirmed':
                $pdo->prepare('UPDATE orders SET status = ?, confirmed_at = ? WHERE id = ?')
                    ->execute([$newStatus, $now, $orderId]);
                break;

            case 'Preparing':
                $pdo->prepare(
                    'UPDATE orders
                     SET status = ?,
                         confirmed_at = COALESCE(confirmed_at, ?),
                         preparing_started_at = COALESCE(preparing_started_at, ?)
                     WHERE id = ?'
                )->execute([$newStatus, $now, $now, $orderId]);

                $pdo->prepare(
                    "UPDATE queue
                     SET queue_status = 'In Progress', started_at = COALESCE(started_at, ?)
                     WHERE order_id = ?"
                )->execute([$now, $orderId]);

                $pdo->prepare(
                    'UPDATE order_timing_records
                     SET prep_started_at = COALESCE(prep_started_at, ?)
                     WHERE order_id = ?'
                )->execute([$now, $orderId]);
                break;

            case 'Ready for Pickup':
                $pdo->prepare(
                    'UPDATE orders
                     SET status = ?,
                         preparing_started_at = COALESCE(preparing_started_at, ?),
                         ready_at = ?
                     WHERE id = ?'
                )->execute([$newStatus, $now, $now, $orderId]);

                $pdo->prepare(
                    "UPDATE queue
                     SET queue_status = 'Ready',
                         queue_position = NULL,
                         estimated_wait_minutes = 0.00,
                         completed_at = ?
                     WHERE order_id = ?"
                )->execute([$now, $orderId]);

                self::recordActualTimings($pdo, $orderId, $now, false);
                break;

            case 'Completed':
                $pdo->prepare(
                    'UPDATE orders
                     SET status = ?,
                         ready_at = COALESCE(ready_at, ?),
                         completed_at = ?
                     WHERE id = ?'
                )->execute([$newStatus, $now, $now, $orderId]);

                $pdo->prepare(
                    "UPDATE queue
                     SET queue_status = 'Completed',
                         queue_position = NULL,
                         estimated_wait_minutes = 0.00,
                         completed_at = COALESCE(completed_at, ?)
                     WHERE order_id = ?"
                )->execute([$now, $orderId]);

                self::recordActualTimings($pdo, $orderId, $now, true);
                break;

            case 'Cancelled':
                $pdo->prepare(
                    'UPDATE orders
                     SET status = ?,
                         cancellation_reason = ?,
                         cancelled_by = ?,
                         cancelled_at = ?
                     WHERE id = ?'
                )->execute([$newStatus, $cancelReason, $cancelledBy, $now, $orderId]);

                $pdo->prepare(
                    "UPDATE queue
                     SET queue_status = 'Cancelled',
                         queue_position = NULL,
                         estimated_wait_minutes = 0.00,
                         completed_at = ?
                     WHERE order_id = ?"
                )->execute([$now, $orderId]);

                $pdo->prepare(
                    'UPDATE order_timing_records
                     SET current_estimated_wait_minutes = 0.00
                     WHERE order_id = ?'
                )->execute([$orderId]);

                // Restore item stock quantities on cancellation
                $itemsStmt = $pdo->prepare('SELECT food_item_id, quantity FROM order_items WHERE order_id = ?');
                $itemsStmt->execute([$orderId]);
                $restoreStmt = $pdo->prepare(
                    'UPDATE food_items SET stock_quantity = stock_quantity + ? WHERE id = ?'
                );
                foreach ($itemsStmt->fetchAll() as $it) {
                    $restoreStmt->execute([(int)$it['quantity'], (int)$it['food_item_id']]);
                }
                break;
        }

        // Recalculate queue positions and waiting times for all remaining active orders
        self::syncTodayQueue($pdo);

        return ['changed' => true, 'status' => $newStatus, 'timestamp' => $now];
    }

    /**
     * Compute actual wait time, actual prep time, and absolute error for MAE evaluation.
     */
    private static function recordActualTimings(PDO $pdo, int $orderId, string $now, bool $isCompleted): void
    {
        $stmt = $pdo->prepare(
            'SELECT o.placed_at, o.preparing_started_at, o.ready_at,
                    t.initial_estimated_wait_minutes, t.actual_wait_time_minutes
             FROM orders o
             INNER JOIN order_timing_records t ON t.order_id = o.id
             WHERE o.id = ?
             LIMIT 1'
        );
        $stmt->execute([$orderId]);
        $row = $stmt->fetch();
        if (!$row) {
            return;
        }

        // Measure wait time until food is Ready for Pickup (or Completed if skipped)
        if ($row['actual_wait_time_minutes'] === null) {
            $placedTs = strtotime($row['placed_at']);
            $endTs    = strtotime($row['ready_at'] ?: $now);
            $actualWait = round(max(0.5, ($endTs - $placedTs) / 60.0), 2);

            $actualPrep = null;
            if (!empty($row['preparing_started_at'])) {
                $prepStartTs = strtotime($row['preparing_started_at']);
                $actualPrep = round(max(0.5, ($endTs - $prepStartTs) / 60.0), 2);
            }

            $estimatedWait = (float)$row['initial_estimated_wait_minutes'];
            $absError = round(abs($actualWait - $estimatedWait), 2);

            $pdo->prepare(
                'UPDATE order_timing_records
                 SET ready_at = COALESCE(ready_at, ?),
                     completed_at = CASE WHEN ? = 1 THEN ? ELSE completed_at END,
                     current_estimated_wait_minutes = 0.00,
                     actual_prep_time_minutes = ?,
                     actual_wait_time_minutes = ?,
                     absolute_error_minutes = ?
                 WHERE order_id = ?'
            )->execute([$now, $isCompleted ? 1 : 0, $now, $actualPrep, $actualWait, $absError, $orderId]);
        } elseif ($isCompleted) {
            $pdo->prepare(
                'UPDATE order_timing_records
                 SET completed_at = ?, current_estimated_wait_minutes = 0.00
                 WHERE order_id = ?'
            )->execute([$now, $orderId]);
        }
    }
}
