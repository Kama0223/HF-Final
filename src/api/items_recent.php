<?php
// src/api/items_recent.php
require_once __DIR__ . '/_bootstrap.php'; // must create $pdo and set JSON headers

try {
    $sql = "
      SELECT
        i.id, i.title, i.description, i.art_type, i.period, i.region, i.status, i.created_at,
        (
          SELECT im.file_path
          FROM item_images im
          WHERE im.item_id = i.id
          ORDER BY im.id ASC
          LIMIT 1
        ) AS image
      FROM items i
      ORDER BY i.created_at DESC
      LIMIT 6
    ";
    $stmt = $pdo->query($sql);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['ok' => true, 'items' => $items], JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'DB error', 'detail' => $e->getMessage()]);
}
