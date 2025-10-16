<?php
declare(strict_types=1);

function pdo(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;

  $host = getenv('MYSQL_HOST') ?: 'db';
  $db   = getenv('MYSQL_DATABASE') ?: 'web_dev_db';
  $user = getenv('MYSQL_USER') ?: 'root';
  $pass = getenv('MYSQL_PASSWORD') ?: 'password';
  $port = getenv('MYSQL_PORT') ?: '3306';

  $dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";
  $opt = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
  ];
  return $pdo = new PDO($dsn, $user, $pass, $opt);
}
