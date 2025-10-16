<?php
// /src/api/upload_images.php
declare(strict_types=1);
session_start();
header('Content-Type: application/json');

require_once _DIR_ . '/_db.php';   // <-- uses your existing PDO $pdo
require_once _DIR_ . '/_auth.php'; // <-- should set $current_user or exit

// only logged-in users
if (!$current_user) {
  http_response_code(401);
  echo json_encode(['ok'=>false,'error'=>'Not authenticated']);
  exit;
}

$item_id = $_POST['item_id'] ?? '';
if ($item_id === '') {
  http_response_code(400);
  echo json_encode(['ok'=>false,'error'=>'Missing item_id']);
  exit;
}

// verify item belongs to the current user (or at least exists)
$stmt = $pdo->prepare("SELECT id, user_id FROM items WHERE id = ?");
$stmt->execute([$item_id]);
$item = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$item) {
  http_response_code(404);
  echo json_encode(['ok'=>false,'error'=>'Item not found']);
  exit;
}
if ($item['user_id'] !== $current_user['id'] && empty($current_user['is_admin'])) {
  http_response_code(403);
  echo json_encode(['ok'=>false,'error'=>'Not allowed to upload for this item']);
  exit;
}

// validate files
if (!isset($_FILES['files'])) {
  http_response_code(400);
  echo json_encode(['ok'=>false,'error'=>'No files uploaded']);
  exit;
}

$files = $_FILES['files'];
$count = is_array($files['name']) ? count($files['name']) : 0;

$allowed = ['image/jpeg','image/png','image/gif','image/webp'];
$maxBytes = 10 * 1024 * 1024; // 10MB

$uploadRoot = realpath(_DIR_ . '/../uploads');
if ($uploadRoot === false) {
  // create directory if missing
  $uploadRoot = _DIR_ . '/../uploads';
  @mkdir($uploadRoot, 0775, true);
  $uploadRoot = realpath($uploadRoot);
}
$dir = $uploadRoot . '/' . $item_id;
@mkdir($dir, 0775, true);

$stored = [];
for ($i = 0; $i < $count; $i++) {
  if ($files['error'][$i] !== UPLOAD_ERR_OK) continue;

  $tmp  = $files['tmp_name'][$i];
  $name = $files['name'][$i];
  $type = mime_content_type($tmp) ?: $files['type'][$i];

  // basic checks
  if (!in_array($type, $allowed, true)) continue;
  if (filesize($tmp) > $maxBytes) continue;

  // safe filename
  $ext  = pathinfo($name, PATHINFO_EXTENSION) ?: 'jpg';
  $safe = bin2hex(random_bytes(8)) . '.' . strtolower($ext);

  $destAbs = $dir . '/' . $safe;
  if (!move_uploaded_file($tmp, $destAbs)) continue;

  // web path relative to the web root
  $webPath = '/src/uploads/' . $item_id . '/' . $safe;

  // insert into item_images
  $stmt = $pdo->prepare("INSERT INTO item_images (item_id, file_path, original_name, mime_type, file_size) VALUES (?, ?, ?, ?, ?)");
  $stmt->execute([$item_id, $webPath, $name, $type, filesize($destAbs)]);

  $stored[] = $webPath;
}

echo json_encode(['ok'=>true, 'count'=>count($stored), 'paths'=>$stored]);
