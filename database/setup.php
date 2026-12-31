<?php
/**
 * UniBite Safe Database Setup & Seeding Script
 * Run via CLI: php database/setup.php
 */

declare(strict_types=1);

$host = getenv('UNIBITE_DB_HOST') ?: '127.0.0.1';
$port = getenv('UNIBITE_DB_PORT') ?: '3306';
$user = getenv('UNIBITE_DB_USER') ?: 'root';
$pass = getenv('UNIBITE_DB_PASS') ?: '';

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );

    $schemaSql = file_get_contents(__DIR__ . '/schema.sql');
    $seedSql   = file_get_contents(__DIR__ . '/seed.sql');

    if ($schemaSql === false || $seedSql === false) {
        throw new RuntimeException('Could not read schema.sql or seed.sql');
    }

    // Also keep combined database.sql in sync for phpMyAdmin one-click import
    file_put_contents(__DIR__ . '/database.sql', $schemaSql . "\n\n" . $seedSql);

    $pdo->exec($schemaSql);
    $pdo->exec($seedSql);

    // Ensure default admin hash is freshly verified with PHP password_hash
    $adminHash = password_hash('Admin@1234', PASSWORD_BCRYPT);
    $stmt = $pdo->prepare("UPDATE `unibite_db`.`users` SET `password_hash` = ? WHERE `email` = 'admin@unibite.edu' AND `role` = 'admin'");
    $stmt->execute([$adminHash]);

    echo "UniBite database (unibite_db) initialized and seeded successfully.\n";
    echo "Default Admin: admin@unibite.edu / Admin@1234\n";
    echo "Sample Student: alex.perera@student.unibite.edu / Student@1234\n";
} catch (Throwable $e) {
    fwrite(STDERR, "Setup failed: " . $e->getMessage() . "\n");
    exit(1);
}
