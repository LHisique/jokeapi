-- Script SQL para Criação do Banco de Dados do Projeto Final JokeAPI
-- Banco de dados relacional: MySQL

CREATE DATABASE IF NOT EXISTS jokeapi_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jokeapi_db;

-- 1. Tabela de Usuários (Login e Registro)
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabela de Piadas Customizadas (CRUD - Minhas Piadas)
CREATE TABLE IF NOT EXISTS piadas_customizadas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    texto TEXT NOT NULL,
    categoria VARCHAR(50) DEFAULT 'Geral',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabela de Piadas Favoritas (CRUD - Favoritas + Comentários)
CREATE TABLE IF NOT EXISTS piadas_favoritas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    joke_id INT NOT NULL,
    tipo VARCHAR(20) NOT NULL, -- 'single' ou 'twopart'
    setup TEXT DEFAULT NULL,    -- preenchido se for twopart
    delivery TEXT DEFAULT NULL, -- preenchido se for twopart
    piada TEXT DEFAULT NULL,    -- preenchido se for single
    categoria VARCHAR(50) DEFAULT 'Any',
    comentario TEXT DEFAULT NULL, -- Campo CRUD editável pelo usuário
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE KEY uq_usuario_joke (usuario_id, joke_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
