<?php
// /src/api/items.php
declare(strict_types=1);
session_start();
header('Content-Type: application/json');

// ---- DB (your Codespaces env) ----
$DB_HOST = getenv('MYSQL_HOST') ?: 'db';
$DB_NAME = getenv('MYSQL_DATABASE') ?: 'web_dev_db';
$DB_USER = getenv('MYSQL_USER') ?: 'root';
$DB_PASS = getenv('MYSQL_PASSWORD') ?: 'password';

function pdo(): PDO {
  global $DB_HOST,$DB_NAME,$DB_USER,$DB_PASS;
  static $pdo = null;
  if ($pdo) return $pdo;
  $dsn = "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4";
  $pdo = new PDO($dsn, $DB_USER, $DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);
  return $pdo;
}

function require_login(): string {
  if (!isset($_SESSION['user']) || empty($_SESSION['user']['id'])) {
    http_response_code(401);
    echo json_encode(['ok'=>false,'error'=>'Not authenticated']); exit;
  }
  return $_SESSION['user']['id'];
}

$method = $_SERVER['REQUEST_METHOD'];

// -------- GET: list my items or one item --------
if ($method === 'GET') {
  $user_id = require_login();
  $pdo = pdo();

  if (isset($_GET['id']) && $_GET['id'] !== '') {
    $stmt = $pdo->prepare("SELECT * FROM items WHERE id = :id AND user_id = :uid");
    $stmt->execute([':id'=>$_GET['id'], ':uid'=>$user_id]);
    $item = $stmt->fetch();
    if (!$item) { http_response_code(404); echo json_encode(['ok'=>false,'error'=>'Not found']); exit; }
    echo json_encode(['ok'=>true,'item'=>$item]); exit;
  }

  $stmt = $pdo->prepare("SELECT * FROM items WHERE user_id = :uid ORDER BY created_at DESC");
  $stmt->execute([':uid'=>$user_id]);
  echo json_encode(['ok'=>true,'items'=>$stmt->fetchAll()]); exit;
}

// -------- POST: create new item --------
if ($method === 'POST') {
  $user_id = require_login();
  $pdo = pdo();

  $raw = file_get_contents('php://input');
  $data = json_decode($raw, true);
  if (!is_array($data)) { $data = $_POST; }

  $title       = trim($data['title'] ?? '');
  $description = trim($data['description'] ?? '');
  $art_type    = trim($data['art_type'] ?? '');
  $period      = trim($data['period'] ?? '');
  $location_desc = trim($data['location_desc'] ?? '');

  if ($title === '' || $description === '' || $art_type === '' || $period === '' || $location_desc === '') {
    http_response_code(422);
    echo json_encode(['ok'=>false,'error'=>'Missing required fields']); exit;
  }

  $condition_notes = $data['condition_notes'] ?? null;
  $artist_name     = $data['artist_name'] ?? null;
  $artist_bio      = $data['artist_bio'] ?? null;
  $artist_contact  = $data['artist_contact'] ?? null;
  $region          = $data['region'] ?? null;
  $latitude        = ($data['latitude'] ?? '') === '' ? null : (float)$data['latitude'];
  $longitude       = ($data['longitude'] ?? '') === '' ? null : (float)$data['longitude'];
  $is_sensitive    = isset($data['is_sensitive']) ? (int)!!$data['is_sensitive'] : 0;

  $id = bin2hex(random_bytes(16));

  $sql = "INSERT INTO items (
            id, user_id, title, description, art_type, period,
            condition_notes, artist_name, artist_bio, artist_contact,
            region, location_desc, latitude, longitude, is_sensitive, status
          ) VALUES (
            :id, :user_id, :title, :description, :art_type, :period,
            :condition_notes, :artist_name, :artist_bio, :artist_contact,
            :region, :location_desc, :latitude, :longitude, :is_sensitive, 'pending'
          )";

  $stmt = pdo()->prepare($sql);
  $stmt->execute([
    ':id'=>$id, ':user_id'=>$user_id, ':title'=>$title, ':description'=>$description,
    ':art_type'=>$art_type, ':period'=>$period, ':condition_notes'=>$condition_notes,
    ':artist_name'=>$artist_name, ':artist_bio'=>$artist_bio, ':artist_contact'=>$artist_contact,
    ':region'=>$region, ':location_desc'=>$location_desc, ':latitude'=>$latitude,
    ':longitude'=>$longitude, ':is_sensitive'=>$is_sensitive
  ]);

  echo json_encode(['ok'=>true,'id'=>$id]); exit;
}

http_response_code(405);
echo json_encode(['ok'=>false,'error'=>'Method not allowed']);
