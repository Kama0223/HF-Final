<?php
require __DIR__ . '/../inc/dbconn.inc.php';

$user = current_user();
if (!$user) {
  http_response_code(401);
  echo json_encode(['ok' => false, 'error' => 'Not authenticated']);
  exit;
}

echo json_encode(['ok' => true, 'user' => $user]);
