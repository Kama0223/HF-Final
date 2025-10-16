<?php
require __DIR__ . '/../inc/dbconn.inc.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}

$in = json_input();
$name     = trim($in['name']     ?? '');
$email    = trim($in['email']    ?? '');
$password = (string)($in['password'] ?? '');

if ($name === '' || $email === '' || $password === '') {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'name, email, password are required']);
  exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Invalid email']);
  exit;
}

try {
  // unique email?
  $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
  $stmt->execute([$email]);
  if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(['ok' => false, 'error' => 'Email already exists']);
    exit;
  }

  $id   = bin2hex(random_bytes(16));
  $hash = password_hash($password, PASSWORD_BCRYPT);

  $ins = $pdo->prepare('
    INSERT INTO users (id, name, email, password_hash, is_admin, created_at, updated_at)
    VALUES (?, ?, ?, ?, 0, NOW(), NOW())
  ');
  $ins->execute([$id, $name, $email, $hash]);

  $get = $pdo->prepare('SELECT id, name, email, is_admin FROM users WHERE id = ? LIMIT 1');
  $get->execute([$id]);
  $user = $get->fetch();

  $_SESSION['user'] = $user;

  echo json_encode(['ok' => true, 'user' => public_user($user)]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Registration failed', 'details' => $e->getMessage()]);
}
