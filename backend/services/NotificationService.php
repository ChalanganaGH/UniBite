<?php
/**
 * UniBite In-App Notification Service
 */

declare(strict_types=1);

class NotificationService
{
    public static function notify(
        PDO $pdo,
        int $userId,
        ?int $orderId,
        string $type,
        string $title,
        string $message
    ): void {
        $stmt = $pdo->prepare(
            'INSERT INTO notifications (user_id, order_id, type, title, message)
             VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $orderId, $type, $title, $message]);
    }
}
