<?php
/**
 * POST /api/food/upload-image.php - Admin: Secure Standalone Food Image Upload
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../middleware/auth.php';

requireMethod('POST');

$pdo = getDbConnection();
requireAuth($pdo, 'admin');

if (empty($_FILES['image'])) {
    sendError('No image file uploaded.', 422);
}

$url = handleFoodImageUpload($_FILES['image']);

sendSuccess(['image_url' => $url], 'Image uploaded successfully.', 201);
