<?php
/**
 * UniBite Health Check Endpoint
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

requireMethod('GET');

$pdo = getDbConnection();
$dbTime = $pdo->query('SELECT NOW() AS db_time')->fetch()['db_time'] ?? null;

sendSuccess([
    'service'     => 'UniBite PHP REST API',
    'status'      => 'healthy',
    'database'    => 'connected',
    'server_time' => $dbTime,
    'php_version' => PHP_VERSION,
], 'UniBite API is operational.');
