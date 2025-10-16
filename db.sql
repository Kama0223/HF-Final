-- HF-Team-1/db.sql  (MySQL 8+)
-- Core tables used by your current code + common optional tables.
-- Safe to re-run: uses IF NOT EXISTS and INSERT IGNORE.

CREATE DATABASE IF NOT EXISTS web_dev_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;
USE web_dev_db;

-- =========
-- CORE (required)
-- =========

-- 1) Users (for login/register)
CREATE TABLE IF NOT EXISTS users (
  id            VARCHAR(32)  NOT NULL,                 -- 32-char hex (generated in PHP)
  first_name    VARCHAR(200) NOT NULL,
  last_name     VARCHAR(200) NOT NULL,
  username      VARCHAR(50) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  user_type     VARCHAR(200) NOT NULL,
  artist_bio    TEXT         NULL,
  is_admin boolean NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_users_email (email),
  UNIQUE KEY ux_users_username (username)
) ENGINE=InnoDB;

-- 2) Items (generic CRUD entity, owned by user)
CREATE TABLE IF NOT EXISTS items (
  id          VARCHAR(32)   NOT NULL,                  -- 32-char hex
  title       VARCHAR(300)  NOT NULL,
  description TEXT          NULL,
  price       DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  owner_id    VARCHAR(32)   NOT NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_items_owner (owner_id),
  CONSTRAINT fk_items_owner
    FOREIGN KEY (owner_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 3) Messages (your current demo page)
CREATE TABLE IF NOT EXISTS messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  message  VARCHAR(255) NOT NULL,
  reg_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4) Seeds (optional) — remove if you don’t want sample data
-- Password hash is for plaintext "pass1234"
-- INSERT IGNORE INTO users (id, name, email, password_hash) VALUES
-- ('karthik', 'Demo User', 'karthik@example.com',
--  '$2y$10$2y4p6TqF2fM1uGx1nY0d1uYh4zqg3pJQ2rZV9k6G8iB9pQ8P3mJvO');

-- INSERT IGNORE INTO items (id, title, description, price, owner_id) VALUES
-- ('reagan', 'Sample Item', 'First seeded item', 9.99, 'shan0292');

INSERT INTO users (
  id, first_name, last_name, username, email, password_hash,
  user_type, artist_bio, is_admin
) VALUES
('8f2a6c4b0d1e23f4a5b6c7d8e9f01234', 'Demo', 'User', 'karthik',
 'karthik@example.com',
 '$2y$10$2y4p6TqF2fM1uGx1nY0d1uYh4zqg3pJQ2rZV9k6G8iB9pQ8P3mJvO',
 'standard', 'Just a demo user.', 0),

('1c3e5a7b9d2f4a6c8e0b1d2f3a4c5e6f', 'Shan', 'Lee', 'shan0292',
 'shan@example.com',
 '$2y$10$2y4p6TqF2fM1uGx1nY0d1uYh4zqg3pJQ2rZV9k6G8iB9pQ8P3mJvO',
 'artist', 'Painter + illustrator.', 1);
commit


--commit
