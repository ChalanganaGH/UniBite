<?php
/**
 * POST /api/orders/create.php - Student: Place Order, Assign FIFO Queue #, Record Initial Wait Estimate
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../services/QueueService.php';
require_once __DIR__ . '/../../services/NotificationService.php';

requireMethod('POST');

$pdo = getDbConnection();
$user = requireAuth($pdo, 'student');

$data = getJsonBody();
$itemsInput = $data['items'] ?? [];
$notes      = cleanString($data['notes'] ?? '', 500);

if (!is_array($itemsInput) || empty($itemsInput)) {
    sendError('Your cart is empty. Please add at least one food item.', 422);
}

// Normalize and aggregate quantities per food_item_id
$requested = [];
foreach ($itemsInput as $row) {
    $foodId = (int)($row['food_item_id'] ?? ($row['id'] ?? 0));
    $qty    = (int)($row['quantity'] ?? 0);
    if ($foodId <= 0 || $qty <= 0 || $qty > 20) {
        sendError('Invalid food item or quantity (must be between 1 and 20).', 422);
    }
    $requested[$foodId] = ($requested[$foodId] ?? 0) + $qty;
}

try {
    $pdo->beginTransaction();

    $placeholders = implode(',', array_fill(0, count($requested), '?'));
    $stmt = $pdo->prepare(
        "SELECT id, name, price, prep_time_minutes, stock_quantity, is_available, is_deleted
         FROM food_items
         WHERE id IN ({$placeholders})
         FOR UPDATE"
    );
    $stmt->execute(array_keys($requested));
    $dbItems = [];
    foreach ($stmt->fetchAll() as $it) {
        $dbItems[(int)$it['id']] = $it;
    }

    $orderLines = [];
    $totalAmount = 0.0;

    foreach ($requested as $foodId => $qty) {
        if (!isset($dbItems[$foodId]) || (int)$dbItems[$foodId]['is_deleted'] === 1) {
            throw new RuntimeException("Food item #{$foodId} is no longer available.");
        }
        $food = $dbItems[$foodId];
        if ((int)$food['is_available'] !== 1) {
            throw new RuntimeException("'{$food['name']}' is currently unavailable.");
        }
        if ((int)$food['stock_quantity'] < $qty) {
            throw new RuntimeException(
                "Insufficient stock for '{$food['name']}'. Only {$food['stock_quantity']} remaining."
            );
        }

        $unitPrice = round((float)$food['price'], 2);
        $subtotal  = round($unitPrice * $qty, 2);
        $totalAmount += $subtotal;

        $orderLines[] = [
            'food_item_id'      => $foodId,
            'food_name_snapshot'=> $food['name'],
            'unit_price'        => $unitPrice,
            'quantity'          => $qty,
            'prep_time_minutes' => (int)$food['prep_time_minutes'],
            'subtotal'          => $subtotal,
        ];
    }

    $totalAmount = round($totalAmount, 2);

    // Generate unique order number (UB-YYYYMMDD-XXXX)
    $todayPrefix = 'UB-' . date('Ymd') . '-';
    $countStmt = $pdo->prepare(
        'SELECT COUNT(*) AS cnt FROM orders WHERE order_number LIKE ? FOR UPDATE'
    );
    $countStmt->execute([$todayPrefix . '%']);
    $seq = (int)($countStmt->fetch()['cnt'] ?? 0) + 1;
    $orderNumber = $todayPrefix . str_pad((string)$seq, 4, '0', STR_PAD_LEFT);

    // Ensure uniqueness even under unusual deletes
    while (true) {
        $chk = $pdo->prepare('SELECT id FROM orders WHERE order_number = ? LIMIT 1');
        $chk->execute([$orderNumber]);
        if (!$chk->fetch()) {
            break;
        }
        $seq++;
        $orderNumber = $todayPrefix . str_pad((string)$seq, 4, '0', STR_PAD_LEFT);
    }

    // Insert order
    $orderStmt = $pdo->prepare(
        "INSERT INTO orders (order_number, user_id, total_amount, status, notes, is_sample_data, placed_at)
         VALUES (?, ?, ?, 'Pending', ?, 0, NOW())"
    );
    $orderStmt->execute([
        $orderNumber,
        (int)$user['id'],
        $totalAmount,
        $notes !== '' ? $notes : null,
    ]);
    $orderId = (int)$pdo->lastInsertId();

    // Insert order items & deduct stock
    $itemInsert = $pdo->prepare(
        'INSERT INTO order_items
         (order_id, food_item_id, food_name_snapshot, unit_price, quantity, prep_time_minutes, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stockUpdate = $pdo->prepare(
        'UPDATE food_items SET stock_quantity = stock_quantity - ? WHERE id = ?'
    );

    foreach ($orderLines as $line) {
        $itemInsert->execute([
            $orderId,
            $line['food_item_id'],
            $line['food_name_snapshot'],
            $line['unit_price'],
            $line['quantity'],
            $line['prep_time_minutes'],
            $line['subtotal'],
        ]);
        $stockUpdate->execute([$line['quantity'], $line['food_item_id']]);
    }

    // Calculate preparation time & enqueue in FIFO queue
    $prepMinutes = QueueService::calculateOrderPrepTime($orderLines);
    $queueInfo   = QueueService::enqueueOrder($pdo, $orderId, $prepMinutes);

    // Notify student
    NotificationService::notify(
        $pdo,
        (int)$user['id'],
        $orderId,
        'order_placed',
        "Order {$orderNumber} Placed!",
        "Your queue number is {$queueInfo['queue_number']} (Position #{$queueInfo['queue_position']}). Estimated waiting time: ~{$queueInfo['estimated_wait_minutes']} min."
    );

    $pdo->commit();

    sendSuccess([
        'order' => [
            'id'                     => $orderId,
            'order_number'           => $orderNumber,
            'total_amount'           => $totalAmount,
            'status'                 => 'Pending',
            'notes'                  => $notes,
            'items'                  => $orderLines,
            'queue_number'           => $queueInfo['queue_number'],
            'queue_position'         => $queueInfo['queue_position'],
            'estimated_prep_minutes' => $queueInfo['estimated_prep_minutes'],
            'estimated_wait_minutes' => $queueInfo['estimated_wait_minutes'],
        ],
    ], 'Order placed successfully! Your spot in the queue is confirmed.', 201);
} catch (RuntimeException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    sendError($e->getMessage(), 409);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    sendError('Could not place order: ' . $e->getMessage(), 500);
}
