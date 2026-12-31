<?php
/**
 * UniBite Authentication & Role-Based Authorization Middleware
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

function getBearerToken(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if (!$header && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        foreach ($headers as $key => $val) {
            if (strtolower($key) === 'authorization') {
                $header = $val;
                break;
            }
        }
    }

    if (preg_match('/Bearer\s+([a-fA-F0-9]{64})/i', $header, $matches)) {
        return $matches[1];
    }

    return null;
}

function createAuthSession(PDO $pdo, int $userId): array
{
    $rawToken  = bin2hex(random_bytes(32)); // 64 hex chars
    $tokenHash = hash('sha256', $rawToken);
    $expiresAt = date('Y-m-d H:i:s', strtotime('+7 days'));

    $stmt = $pdo->prepare(
        'INSERT INTO user_sessions (user_id, token_hash, user_agent, ip_address, expires_at)
         VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $userId,
        $tokenHash,
        substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 255),
        substr($_SERVER['REMOTE_ADDR'] ?? '', 0, 45),
        $expiresAt,
    ]);

    return [
        'token'      => $rawToken,
        'expires_at' => $expiresAt,
    ];
}

function getAuthenticatedUser(PDO $pdo): ?array
{
    $token = getBearerToken();
    if (!$token) {
        return null;
    }

    $tokenHash = hash('sha256', $token);
    $stmt = $pdo->prepare(
        'SELECT u.*
         FROM user_sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > NOW()
         LIMIT 1'
    );
    $stmt->execute([$tokenHash]);
    $user = $stmt->fetch();

    if (!$user) {
        return null;
    }

    if ((int)$user['is_active'] !== 1) {
        sendError('Your account has been deactivated. Please contact the canteen administrator.', 403);
    }

    return $user;
}

function requireAuth(PDO $pdo, ?string $requiredRole = null): array
{
    $user = getAuthenticatedUser($pdo);
    if (!$user) {
        sendError('Authentication required. Please log in to continue.', 401);
    }

    if ($requiredRole !== null && $user['role'] !== $requiredRole) {
        sendError('Access denied. Insufficient permissions for this resource.', 403);
    }

    return $user;
}
