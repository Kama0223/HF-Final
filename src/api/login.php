<?php
require __DIR__ . '/../inc/dbconn.inc.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}

$in = json_input();
$email    = trim($in['email']    ?? '');
$password = (string)($in['password'] ?? '');

if ($email === '' || $password === '') {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'email and password required']);
  exit;
}

try {
  $stmt = $pdo->prepare('SELECT id, name, email, password_hash, is_admin FROM users WHERE email = ? LIMIT 1');
  $stmt->execute([$email]);
  $row = $stmt->fetch();

  if (!$row || !password_verify($password, $row['password_hash'])) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Invalid credentials']);
    exit;
  }

  $user = [
    'id'       => $row['id'],
    'name'     => $row['name'],
    'email'    => $row['email'],
    'is_admin' => (int)$row['is_admin'] === 1,
  ];
  $_SESSION['user'] = $user;

  echo json_encode(['ok' => true, 'user' => $user]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Login failed', 'details' => $e->getMessage()]);
}
