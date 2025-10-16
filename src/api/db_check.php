<?php
declare(strict_types=1);
require_once __DIR__ . '/../inc/db.php';
header('Content-Type: application/json');

try {
  $db = pdo();
  $db->query("SELECT 1");
  $tables = $db->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
  echo json_encode(['ok'=>true,'db_ok'=>true,'tables'=>$tables]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'db_ok'=>false,'error'=>$e->getMessage()]);
}
