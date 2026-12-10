CREATE DATABASE IF NOT EXISTS pokemon_api
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE pokemon_api;

CREATE TABLE IF NOT EXISTS types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS pokemon (
  id INT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE,
  primary_type_id INT NOT NULL,
  secondary_type_id INT NULL,
  has_mega_evolution BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_pokemon_primary_type FOREIGN KEY (primary_type_id) REFERENCES types(id),
  CONSTRAINT fk_pokemon_secondary_type FOREIGN KEY (secondary_type_id) REFERENCES types(id)
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash CHAR(60) NOT NULL,
  role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
