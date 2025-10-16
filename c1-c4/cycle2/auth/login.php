<?php
// /auth/login.php
declare(strict_types=1);
session_start();
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: ../pages/login.html');
  exit;
}

$email = trim($_POST['email'] ?? '');
$pass  = $_POST['password'] ?? '';

if ($email === '' || $pass === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  $_SESSION['auth_error'] = 'Please enter a valid email and password.';
  header('Location: /pages/login.html');
  exit;
}

$stmt = $pdo->prepare('SELECT id, username, password_hash, user_type, is_admin FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($pass, $user['password_hash'])) {
  $_SESSION['auth_error'] = 'Invalid email or password.';
  header('Location: /pages/login.html');
  exit;
}

// (Optional) rehash if algorithm parameters changed
if (password_needs_rehash($user['password_hash'], defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT)) {
  $newHash = password_hash_secure($pass);
  $upd = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
  $upd->execute([$newHash, $user['id']]);
}

$_SESSION['user_id'] = (int)$user['id'];
$_SESSION['username'] = $user['username'];
$_SESSION['user_type'] = $user['user_type'];
$_SESSION['is_admin']  = (bool)$user['is_admin'];

// Redirect after login:
// If you later want admins to land on /pages/admin.html, you can branch here.
header('Location: /pages/dashboard.html');
exit;
