<?php
// /auth/register.php
declare(strict_types=1);
session_start();
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: /pages/register.html');
  exit;
}

$first   = trim($_POST['first-name'] ?? '');
$last    = trim($_POST['last-name'] ?? '');
$username= trim($_POST['username'] ?? '');
$email   = trim($_POST['email'] ?? '');
$pass    = $_POST['password'] ?? '';
$confirm = $_POST['confirm-password'] ?? '';
$userType= $_POST['user-type'] ?? '';
$artistBio = trim($_POST['artist-bio'] ?? '');

$errors = [];

// Basic validation
if ($first === '' || $last === '' || $username === '' || $email === '' || $pass === '' || $confirm === '' || $userType === '') {
  $errors[] = 'Please fill in all required fields.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  $errors[] = 'Invalid email address.';
}
if ($pass !== $confirm) {
  $errors[] = 'Passwords do not match.';
}
if (strlen($pass) < 8) {
  $errors[] = 'Password must be at least 8 characters.';
}
if (!in_array($userType, ['general','artist'], true)) {
  $errors[] = 'Invalid account type.';
}

if ($errors) {
  $_SESSION['form_errors'] = $errors;
  $_SESSION['form_old'] = $_POST;
  header('Location: /pages/register.html');
  exit;
}

// Uniqueness checks
$stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1');
$stmt->execute([$email, $username]);
if ($stmt->fetch()) {
  $_SESSION['form_errors'] = ['Email or username already exists.'];
  $_SESSION['form_old'] = $_POST;
  header('Location: /pages/register.html');
  exit;
}

// Create user
$hash = password_hash_secure($pass);
$isAdmin = 0; // default

$insert = $pdo->prepare('
  INSERT INTO users (first_name, last_name, username, email, password_hash, user_type, artist_bio, is_admin)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
');
$insert->execute([$first, $last, $username, $email, $hash, $userType, $artistBio ?: null, $isAdmin]);

$userId = (int)$pdo->lastInsertId();

// Start session
$_SESSION['user_id'] = $userId;
$_SESSION['username'] = $username;
$_SESSION['user_type'] = $userType;
$_SESSION['is_admin']  = (bool)$isAdmin;

// Redirect to dashboard
header('Location: /pages/dashboard.html');
exit;
