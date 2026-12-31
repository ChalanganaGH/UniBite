<?php
/**
 * UniBite Database Connection (PDO / MySQL)
 * Compatible with XAMPP MySQL/MariaDB and environment overrides.
 */

declare(strict_types=1);

function getDbConnection(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('UNIBITE_DB_HOST') ?: '127.0.0.1';
    $port = getenv('UNIBITE_DB_PORT') ?: '3306';
    $db   = getenv('UNIBITE_DB_NAME') ?: 'unibite_db';
    $user = getenv('UNIBITE_DB_USER') ?: 'root';
    $pass = getenv('UNIBITE_DB_PASS') ?: '';

    $dsn = "mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4";

    try {
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'message' => 'Database connection failed. Please ensure XAMPP MySQL is running and unibite_db is imported.',
        ]);
        exit;
    }

    return $pdo;
}
