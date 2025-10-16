<?php
declare(strict_types=1);
session_start();

header('Content-Type: application/json');

/**
 * DB config (Docker-friendly defaults)
 * Env vars (recommended): MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE, MYSQL_PORT
 */
$DB_HOST = getenv('MYSQL_HOST') ?: 'db';
$DB_USER = getenv('MYSQL_USER') ?: 'root';
$DB_PASS = getenv('MYSQL_PASSWORD') ?: 'password';
$DB_NAME = getenv('MYSQL_DATABASE') ?: 'web_dev_db';
$DB_PORT = getenv('MYSQL_PORT') ?: '3306';

try {
  $dsn = "mysql:host={$DB_HOST};port={$DB_PORT};dbname={$DB_NAME};charset=utf8mb4";
  $pdo = new PDO($dsn, $DB_USER, $DB_PASS, [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode([
    'ok'     => false,
    'error'  => 'DB connection failed',
    'details'=> $e->getMessage(),
    'config' => ['host'=>$DB_HOST, 'port'=>$DB_PORT, 'db'=>$DB_NAME, 'user'=>$DB_USER]
  ]);
  exit;
}

/** ---- Helpers ---- */
function json_input(): array {
  $raw = file_get_contents('php://input');
  $data = json_decode($raw ?: '[]', true);
  return is_array($data) ? $data : [];
}

function current_user(): ?array {
  return $_SESSION['user'] ?? null;
}

function public_user(array $row): array {
  return [
    'id'       => $row['id'],
    'name'     => $row['name'],
    'email'    => $row['email'],
    'is_admin' => (int)($row['is_admin'] ?? 0) === 1,
  ];
}
