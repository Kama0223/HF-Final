<?php
require __DIR__ . '/../inc/dbconn.inc.php';
echo json_encode([
  'ok'  => true,
  'php' => PHP_VERSION,
  'db'  => $DB_NAME,
  'user'=> current_user()
]);
