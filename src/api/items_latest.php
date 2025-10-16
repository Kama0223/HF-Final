<?php
/**
 * GET /src/api/items_latest.php?limit=6
 * Returns the latest approved items with a cover image (if available).
 * Output:
 * {
 *   "ok": true,
 *   "items": [
 *     {
 *       "id": 123,
 *       "title": "Example",
 *       "description": "...",
 *       "art_type": "painting",
 *       "period": "modern",
 *       "region": "north-america",
 *       "status": "approved",
 *       "created_at": "2025-01-26 14:02:10",
 *       "image_url": "/src/uploads/42/abcd.jpg" | null
 *     }
 *   ]
 * }
 */

header('Content-Type: application/json');

try {
    // Try to reuse a shared connection if your project has one.
    $conn = null;
    $cfg  = __DIR__ . '/config.php';
    if (file_exists($cfg)) {
        /** @noinspection PhpIncludeInspection */
        require_once $cfg;
        // expecting $conn from config.php; if not set we'll build it below
        if (isset($conn) && $conn instanceof mysqli) {
            // ensure utf8mb4
            $conn->set_charset('utf8mb4');
        } else {
            $conn = null;
        }
    }

    // --- Compose-friendly connection (MYSQL_* / DB_* envs) ---
    if (!$conn) {
        $dbHost   = getenv('DB_HOST')     ?: getenv('MYSQL_HOST')     ?: 'db';
        $dbUser   = getenv('DB_USER')     ?: getenv('MYSQL_USER')     ?: 'root';
        $dbPass   = getenv('DB_PASS')     ?: getenv('MYSQL_PASSWORD') ?: 'password';
        $dbName   = getenv('DB_NAME')     ?: getenv('MYSQL_DATABASE') ?: 'web_dev_db';
        $dbPort   = (int)(getenv('DB_PORT') ?: getenv('MYSQL_PORT') ?: 3306);
        $dbSocket = getenv('DB_SOCKET') ?: null;

        $conn = @new mysqli($dbHost, $dbUser, $dbPass, $dbName, $dbPort, $dbSocket ?: null);
        if ($conn->connect_errno) {
            throw new Exception('DB connection failed: ' . $conn->connect_error);
        }
        $conn->set_charset('utf8mb4');
    }

    // Limit (safe, bounded)
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 6;
    if ($limit <= 0) $limit = 6;
    if ($limit > 24) $limit = 24;

    // Query: latest approved items + one image (first by id)
    $sql = "
        SELECT
            i.id,
            i.title,
            i.description,
            i.art_type,
            i.period,
            i.region,
            i.status,
            i.created_at,
            (
                SELECT img.file_path
                FROM item_images AS img
                WHERE img.item_id = i.id
                ORDER BY img.id ASC
                LIMIT 1
            ) AS image_path
        FROM items AS i
        WHERE i.status = 'approved'
        ORDER BY i.created_at DESC
        LIMIT ?
    ";

    if (!($stmt = $conn->prepare($sql))) {
        throw new Exception('Prepare failed: ' . $conn->error);
    }

    $stmt->bind_param('i', $limit);
    if (!$stmt->execute()) {
        throw new Exception('Execute failed: ' . $stmt->error);
    }

    $res = $stmt->get_result();
    $items = [];
    while ($row = $res->fetch_assoc()) {
        // Normalize fields and expose a consistent "image_url" key
        $items[] = [
            'id'          => (int)$row['id'],
            'title'       => $row['title'],
            'description' => $row['description'],
            'art_type'    => $row['art_type'],
            'period'      => $row['period'],
            'region'      => $row['region'],
            'status'      => $row['status'],
            'created_at'  => $row['created_at'],
            'image_url'   => $row['image_path'] ? $row['image_path'] : null,
        ];
    }
    $stmt->close();

    echo json_encode(['ok' => true, 'items' => $items], JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
