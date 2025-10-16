-- ====== Migrate users table (run once) ======

-- Use your DB
CREATE DATABASE IF NOT EXISTS web_dev_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;
USE web_dev_db;

-- Make sure the table exists (skip if it's already there)
-- CREATE TABLE IF NOT EXISTS users (
--   id VARCHAR(32),
--   name VARCHAR(200),
--   email VARCHAR(320),
--   password_hash VARCHAR(255),
--   created_at DATETIME
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 1) Normalize existing columns (safe to run even if already similar)
ALTER TABLE users
  MODIFY id             VARCHAR(32)  NOT NULL,
  MODIFY name           VARCHAR(200) NOT NULL,
  MODIFY email          VARCHAR(320) NOT NULL,
  MODIFY password_hash  VARCHAR(255) NOT NULL,
  MODIFY created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP;

COMMIT

-- 2) Add new columns (will fail only if you already created them)
ALTER TABLE users
  ADD COLUMN is_admin   TINYINT(1)   NOT NULL DEFAULT 0 AFTER password_hash,
  ADD COLUMN updated_at DATETIME     NOT NULL
      DEFAULT CURRENT_TIMESTAMP
      ON UPDATE CURRENT_TIMESTAMP
      AFTER created_at;

INSERT INTO users (id, name, email, password_hash)
VALUES (LPAD(HEX(RANDOM_BYTES(16)),32,'0'),
        'Demo User 2',
        'demo2@example.com',
        '$2y$10$J1C2s4Hq1YzqfV9Hq2Fte7mNa8o2I8o7j1a9iDq8m0m8g1HqY1y2'); -- replace with a real hash

-- ITEMS: add columns if they don't already existCREATE TABLE IF NOT EXISTS items (
CREATE TABLE IF NOT EXISTS items (
  id              VARCHAR(32)  NOT NULL PRIMARY KEY,
  user_id         VARCHAR(32)  NOT NULL,
  title           VARCHAR(200) NOT NULL,
  description     TEXT         NOT NULL,
  art_type        VARCHAR(64)  NOT NULL,
  period          VARCHAR(32)  NOT NULL,
  condition_notes TEXT         NULL,
  artist_name     VARCHAR(200) NULL,
  artist_bio      TEXT         NULL,
  artist_contact  VARCHAR(320) NULL,
  region          VARCHAR(64)  NULL,
  location_desc   VARCHAR(255) NULL,
  latitude        DECIMAL(9,6) NULL,
  longitude       DECIMAL(9,6) NULL,
  is_sensitive    TINYINT(1)   NOT NULL DEFAULT 0,
  status          ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_items_user (user_id),
  INDEX idx_items_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

COMMIT

CREATE TABLE item_images (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  item_id        VARCHAR(32) NOT NULL,                 -- matches items.id
  file_path      VARCHAR(255) NOT NULL,                -- e.g. /src/uploads/42/img_abc.jpg
  original_name  VARCHAR(255) NOT NULL,
  mime_type      VARCHAR(100) NOT NULL,
  file_size      INT UNSIGNED NOT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_item_images_item_id (item_id),
  CONSTRAINT fk_item_images_item
    FOREIGN KEY (item_id) REFERENCES items(id)
    ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;