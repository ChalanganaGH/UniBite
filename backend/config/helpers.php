<?php
/**
 * UniBite Shared API Helpers
 */

declare(strict_types=1);

function sendJson(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function sendSuccess($data = null, string $message = 'OK', int $statusCode = 200): void
{
    $response = [
        'success' => true,
        'message' => $message,
    ];
    if ($data !== null) {
        $response['data'] = $data;
    }
    sendJson($response, $statusCode);
}

function sendError(string $message, int $statusCode = 400, array $errors = []): void
{
    $response = [
        'success' => false,
        'message' => $message,
    ];
    if (!empty($errors)) {
        $response['errors'] = $errors;
    }
    sendJson($response, $statusCode);
}

function requireMethod(string ...$methods): void
{
    $current = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $allowed = array_map('strtoupper', $methods);
    if (!in_array($current, $allowed, true)) {
        sendError('Method not allowed.', 405);
    }
}

function getJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
        sendError('Invalid JSON request payload.', 400);
    }
    return $decoded;
}

function cleanString(?string $value, int $maxLength = 255): string
{
    $trimmed = trim((string)($value ?? ''));
    if (function_exists('mb_substr')) {
        return mb_substr($trimmed, 0, $maxLength);
    }
    return substr($trimmed, 0, $maxLength);
}

function slugify(string $text): string
{
    $text = strtolower(trim($text));
    $text = preg_replace('/[^a-z0-9]+/', '-', $text) ?? '';
    return trim($text, '-') ?: 'category-' . time();
}

function sanitizeUser(array $user): array
{
    return [
        'id'         => (int)$user['id'],
        'full_name'  => $user['full_name'],
        'email'      => $user['email'],
        'role'       => $user['role'],
        'student_id' => $user['student_id'],
        'phone'      => $user['phone'],
        'department' => $user['department'],
        'is_active'  => (bool)$user['is_active'],
        'created_at' => $user['created_at'] ?? null,
    ];
}

function handleFoodImageUpload(array $file): string
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        sendError('Image upload failed with error code ' . ($file['error'] ?? -1), 400);
    }

    $maxBytes = 5 * 1024 * 1024; // 5 MB
    if (($file['size'] ?? 0) > $maxBytes) {
        sendError('Image file size must not exceed 5 MB.', 400);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowedMimes = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif',
    ];

    if (!isset($allowedMimes[$mime])) {
        sendError('Invalid image format. Only JPG, PNG, WEBP, and GIF are allowed.', 400);
    }

    $uploadDir = dirname(__DIR__) . '/uploads/food';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0775, true);
    }

    $ext = $allowedMimes[$mime];
    $filename = 'food_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $destination = $uploadDir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        // Fallback for non-SAPI test contexts
        if (!rename($file['tmp_name'], $destination)) {
            sendError('Failed to save uploaded image.', 500);
        }
    }

    return '/uploads/food/' . $filename;
}
