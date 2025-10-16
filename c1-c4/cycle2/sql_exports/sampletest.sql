/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.5.29-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: db    Database: web_dev_db
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table categories
--

DROP TABLE IF EXISTS categories;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE categories (
  id varchar(32) NOT NULL,
  name varchar(120) NOT NULL,
  slug varchar(140) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY ux_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table categories
--

/*!40000 ALTER TABLE categories DISABLE KEYS */;
/*!40000 ALTER TABLE categories ENABLE KEYS */;

--
-- Table structure for table comments
--

DROP TABLE IF EXISTS comments;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE comments (
  id varchar(32) NOT NULL,
  item_id varchar(32) NOT NULL,
  user_id varchar(32) NOT NULL,
  body text NOT NULL,
  created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_comments_item (item_id),
  KEY ix_comments_user (user_id),
  CONSTRAINT fk_comments_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table comments
--

/*!40000 ALTER TABLE comments DISABLE KEYS */;
/*!40000 ALTER TABLE comments ENABLE KEYS */;

--
-- Table structure for table favorites
--

DROP TABLE IF EXISTS favorites;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE favorites (
  user_id varchar(32) NOT NULL,
  item_id varchar(32) NOT NULL,
  created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id,item_id),
  KEY ix_fav_item (item_id),
  CONSTRAINT fk_fav_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table favorites
--

/*!40000 ALTER TABLE favorites DISABLE KEYS */;
/*!40000 ALTER TABLE favorites ENABLE KEYS */;

--
-- Table structure for table item_categories
--

DROP TABLE IF EXISTS item_categories;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE item_categories (
  item_id varchar(32) NOT NULL,
  category_id varchar(32) NOT NULL,
  PRIMARY KEY (item_id,category_id),
  KEY ix_ic_category (category_id),
  CONSTRAINT fk_ic_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ic_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table item_categories
--

/*!40000 ALTER TABLE item_categories DISABLE KEYS */;
/*!40000 ALTER TABLE item_categories ENABLE KEYS */;

--
-- Table structure for table items
--

DROP TABLE IF EXISTS items;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE items (
  id varchar(32) NOT NULL,
  user_id varchar(32) NOT NULL,
  title varchar(200) NOT NULL,
  description text NOT NULL,
  art_type varchar(64) NOT NULL,
  period varchar(32) NOT NULL,
  condition_notes text,
  artist_name varchar(200) DEFAULT NULL,
  artist_bio text,
  artist_contact varchar(320) DEFAULT NULL,
  region varchar(64) DEFAULT NULL,
  location_desc varchar(255) DEFAULT NULL,
  latitude decimal(9,6) DEFAULT NULL,
  longitude decimal(9,6) DEFAULT NULL,
  is_sensitive tinyint(1) NOT NULL DEFAULT '0',
  status enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_items_user (user_id),
  KEY idx_items_status (status),
  CONSTRAINT fk_items_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table items
--

/*!40000 ALTER TABLE items DISABLE KEYS */;
INSERT INTO items VALUES ('1f73aa627beb325ee8301be5ff106472','f24e82b2520f49ccf9e3a0481a554bbb','Test','Test','pottery','ancient','test',NULL,NULL,NULL,NULL,'Goodwood',NULL,NULL,0,'pending','2025-10-11 04:07:47','2025-10-11 04:07:47'),('789828d740251fcd1a0a2a007cd7d5f1','f24e82b2520f49ccf9e3a0481a554bbb','Clare valley','Canola farm art','painting','modern','Art','Karthik','Professional landscape artist',NULL,NULL,'10 King William Street',NULL,NULL,0,'pending','2025-10-11 04:06:01','2025-10-11 04:06:01');
/*!40000 ALTER TABLE items ENABLE KEYS */;

--
-- Table structure for table messages
--

DROP TABLE IF EXISTS messages;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE messages (
  id int unsigned NOT NULL AUTO_INCREMENT,
  message varchar(255) NOT NULL,
  reg_date timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table messages
--

/*!40000 ALTER TABLE messages DISABLE KEYS */;
INSERT INTO messages VALUES (1,'Connection and insert into db successful','2025-10-10 12:08:10');
/*!40000 ALTER TABLE messages ENABLE KEYS */;

--
-- Table structure for table password_resets
--

DROP TABLE IF EXISTS password_resets;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE password_resets (
  token varchar(64) NOT NULL,
  user_id varchar(32) NOT NULL,
  expires_at datetime NOT NULL,
  used_at datetime DEFAULT NULL,
  created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token),
  KEY ix_pr_user (user_id),
  CONSTRAINT fk_pr_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table password_resets
--

/*!40000 ALTER TABLE password_resets DISABLE KEYS */;
/*!40000 ALTER TABLE password_resets ENABLE KEYS */;

--
-- Table structure for table users
--

DROP TABLE IF EXISTS users;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE users (
  id varchar(32) NOT NULL,
  name varchar(200) NOT NULL,
  email varchar(320) NOT NULL,
  password_hash varchar(255) NOT NULL,
  is_admin tinyint(1) NOT NULL DEFAULT '0',
  created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table users
--

/*!40000 ALTER TABLE users DISABLE KEYS */;
INSERT INTO users VALUES ('12b563528a0056c2e90f8e670e2cdee4','hamza sheriff','halalhamza@abc.com','$2y$10$uez/lail4DvBjHhEH3LTXeUv/mCOmC2/gIgVBLeEOLwOJm5uTwliW',0,'2025-10-10 13:18:28','2025-10-10 13:18:28'),('90FF3D7986FD9127AB1504CF4630AF7B','Demo User 2','demo2@example.com','$2y$10$J1C2s4Hq1YzqfV9Hq2Fte7mNa8o2I8o7j1a9iDq8m0m8g1HqY1y2',0,'2025-10-10 10:40:20','2025-10-10 10:40:20'),('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa','Demo User','demo@example.com','$2y$10$2y4p6TqF2fM1uGx1nY0d1uYh4zqg3pJQ2rZV9k6G8iB9pQ8P3mJvO',0,'2025-10-10 05:33:08','2025-10-10 10:31:32'),('ecb9e69b1e1c49c39c3b0c84001efc25','samar hassan','samar@abc.com','$2y$10$o7iZiqaRI9qoj9oh5Pat8eCxV/S4G1iC6iDvfVnBHAzpH0YtvZRtO',0,'2025-10-10 13:22:46','2025-10-10 13:22:46'),('f24e82b2520f49ccf9e3a0481a554bbb','Ancy Biyatess','ancy@abc.com','$2y$10$G1O8pVxXGjrtZNLhotcwpuqh7ew/2A9wEReJ7J.4I6/Z4wWwGe88i',1,'2025-10-10 12:39:28','2025-10-10 12:42:54');
/*!40000 ALTER TABLE users ENABLE KEYS */;

--
-- Dumping routines for database 'web_dev_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-11  4:46:30


DROP TABLE IF EXISTS item_images;

-- Recreate with item_id as VARCHAR(32) to match items.id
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

  COMMIT
