-- Estrutura do banco do Campeonato ETECAMP (MySQL)
-- Execute este arquivo primeiro e depois o seed.sql (dados de exemplo).

CREATE DATABASE IF NOT EXISTS campeonato_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE campeonato_db;

CREATE TABLE IF NOT EXISTS EVENTO (
    id_evento INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(50) NOT NULL,
    descricao VARCHAR(255),
    data_inicio DATE NOT NULL,
    data_fim DATE NOT NULL,
    local VARCHAR(150),
    status VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS EQUIPE (
    id_equipe INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cidade VARCHAR(100),
    categoria VARCHAR(50),
    ano_fundacao INT,
    escudo VARCHAR(255),
    status_inscricao VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS ARBITRO (
    id_arbitro INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) UNIQUE NOT NULL,
    categoria VARCHAR(50),
    nivel VARCHAR(50),
    telefone VARCHAR(20),
    status VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS ATLETA (
    id_atleta INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    data_nascimento DATE,
    nacionalidade VARCHAR(50),
    posicao VARCHAR(50),
    numero_camisa INT,
    altura DECIMAL(5,2),
    peso DECIMAL(5,2),
    equipe_id INT,
    status_inscricao VARCHAR(50),
    FOREIGN KEY (equipe_id) REFERENCES EQUIPE(id_equipe),
    -- Não pode haver dois atletas com a mesma camisa na mesma equipe
    UNIQUE (equipe_id, numero_camisa)
);

CREATE TABLE IF NOT EXISTS PARTIDA (
    id_partida INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    hora TIME NOT NULL,
    local VARCHAR(150),
    equipe_casa_id INT NOT NULL,
    equipe_visitante_id INT NOT NULL,
    placar_casa INT DEFAULT 0,
    placar_visitante INT DEFAULT 0,
    evento_id INT NOT NULL,
    status VARCHAR(50),
    FOREIGN KEY (equipe_casa_id) REFERENCES EQUIPE(id_equipe),
    FOREIGN KEY (equipe_visitante_id) REFERENCES EQUIPE(id_equipe),
    FOREIGN KEY (evento_id) REFERENCES EVENTO(id_evento),
    -- Uma equipe não joga contra ela mesma
    CHECK (equipe_casa_id <> equipe_visitante_id)
);

CREATE TABLE IF NOT EXISTS ESTATISTICA_PARTIDA (
    id_estatistica INT AUTO_INCREMENT PRIMARY KEY,
    pontos INT DEFAULT 0,
    rebotes INT DEFAULT 0,
    assistencias INT DEFAULT 0,
    faltas INT DEFAULT 0,
    minutos_jogados DECIMAL(5,2),
    turnovers INT DEFAULT 0,
    atleta_id INT NOT NULL,
    partida_id INT NOT NULL,
    FOREIGN KEY (atleta_id) REFERENCES ATLETA(id_atleta),
    FOREIGN KEY (partida_id) REFERENCES PARTIDA(id_partida),
    UNIQUE (atleta_id, partida_id)
);

CREATE TABLE IF NOT EXISTS ARBITRAGEM (
    id_arbitragem INT AUTO_INCREMENT PRIMARY KEY,
    partida_id INT NOT NULL UNIQUE,
    arbitro_principal_id INT NOT NULL,
    arbitro_auxiliar_id INT,
    comissario_id INT,
    FOREIGN KEY (partida_id) REFERENCES PARTIDA(id_partida),
    FOREIGN KEY (arbitro_principal_id) REFERENCES ARBITRO(id_arbitro),
    FOREIGN KEY (arbitro_auxiliar_id) REFERENCES ARBITRO(id_arbitro),
    FOREIGN KEY (comissario_id) REFERENCES ARBITRO(id_arbitro)
);
