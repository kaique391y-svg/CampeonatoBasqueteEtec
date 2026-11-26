-- Dados de exemplo (nomes e datas ilustrativos, iguais aos do protótipo das telas).
-- Rode UMA vez, em um banco recém-criado com o campeonato.sql.
-- Os ids dependem da ordem dos INSERTs abaixo (1, 2, 3...), por isso não mude a ordem.

USE campeonato_db;

INSERT INTO EVENTO (tipo, descricao, data_inicio, data_fim, local, status) VALUES
('Campeonato', 'Taça ETECAMP 2026',   '2026-11-03', '2026-11-14', 'Ginásio ETECAMP · Campo Limpo Paulista', 'Em andamento'),
('Torneio',    'Torneio Interclasses', '2026-11-18', '2026-11-22', 'Quadra Central · Campo Limpo Paulista',   'Inscrições'),
('Circuito',   'Circuito 3x3',         '2026-12-05', '2026-12-05', 'Pátio esportivo · ETECAMP',               'Planejado');

INSERT INTO EQUIPE (nome, cidade, categoria, ano_fundacao, escudo, status_inscricao) VALUES
('Águias ETECAMP',   'Campo Limpo Paulista', 'Sub-18', 2018, NULL, 'Inscrita'),
('Fênix Basketball', 'Jundiaí',              'Sub-18', 2016, NULL, 'Inscrita'),
('Panteras',         'Várzea Paulista',      'Sub-16', 2020, NULL, 'Pendente'),
('Lobos da Serra',   'Francisco Morato',     'Sub-16', 2019, NULL, 'Inscrita');

INSERT INTO ARBITRO (nome, cpf, categoria, nivel, telefone, status) VALUES
('Marcos Oliveira', '000.000.000-01', 'Basquete 5x5', 'Nível estadual', '(11) 90000-0001', 'Disponível'),
('Renata Alves',    '000.000.000-02', 'Basquete 5x5', 'Nível regional', '(11) 90000-0002', 'Disponível'),
('João Pereira',    '000.000.000-03', 'Basquete 3x3', 'Nível escolar',  '(11) 90000-0003', 'Alocado'),
('Sofia Martins',   '000.000.000-04', 'Basquete 5x5', 'Nível estadual', '(11) 90000-0004', 'Disponível');

INSERT INTO ATLETA (nome, data_nascimento, nacionalidade, posicao, numero_camisa, altura, peso, equipe_id, status_inscricao) VALUES
('Lucas Mendes', '2008-05-12', 'Brasileira', 'Armador',      8,  1.82, 74.50, 1, 'Ativo'),
('Ana Costa',    '2008-09-03', 'Brasileira', 'Ala',          12, 1.75, 66.00, 1, 'Ativo'),
('Pedro Lima',   '2007-11-21', 'Brasileira', 'Pivô',         5,  1.95, 88.00, 2, 'Ativo'),
('Júlia Santos', '2009-02-10', 'Brasileira', 'Ala-armadora', 21, 1.70, 62.00, 3, 'Pendente'),
('Caio Rocha',   '2009-07-30', 'Brasileira', 'Ala-pivô',     10, 1.88, 79.00, 4, 'Ativo'),
('Rafael Dias',  '2009-04-18', 'Brasileira', 'Pivô',         7,  1.92, 84.00, 3, 'Ativo');

INSERT INTO PARTIDA (data, hora, local, equipe_casa_id, equipe_visitante_id, placar_casa, placar_visitante, evento_id, status) VALUES
('2026-11-03', '14:30:00', 'Ginásio ETECAMP', 1, 2, 0,  0,  1, 'Agendada'),
('2026-11-05', '15:00:00', 'Quadra Central',  3, 4, 0,  0,  1, 'Agendada'),
('2026-11-07', '16:00:00', 'Ginásio ETECAMP', 1, 3, 52, 48, 1, 'Finalizada'),
('2026-11-10', '14:00:00', 'Ginásio ETECAMP', 2, 4, 0,  0,  1, 'Agendada');

-- Estatísticas da partida 3 (Águias 52 x 48 Panteras)
INSERT INTO ESTATISTICA_PARTIDA (pontos, rebotes, assistencias, faltas, minutos_jogados, turnovers, atleta_id, partida_id) VALUES
(18, 4, 7, 2, 28.00, 3, 1, 3),
(12, 6, 3, 1, 24.00, 2, 2, 3),
(11, 3, 5, 2, 27.00, 4, 4, 3),
(18, 9, 2, 3, 31.00, 1, 6, 3);

INSERT INTO ARBITRAGEM (partida_id, arbitro_principal_id, arbitro_auxiliar_id, comissario_id) VALUES
(1, 1, 2, NULL),
(3, 4, 3, NULL);
