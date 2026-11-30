-- Dados de teste para desenvolvimento
-- senha_hash é provisório: trocar pelos hashes reais quando o login (H002) for implementado

INSERT INTO usuario (nome, email, senha_hash, perfil, tipo_organizador, nome_entidade, solicitou_organizador, status_solicitacao) VALUES
    ('Admin Teste',       'admin@aad.test',        '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW',                    'administrador', NULL,               NULL,                             FALSE, NULL),
    ('Organizador Teste', 'organizador@aad.test',  '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW',  'organizador',   'centro-academico', 'Centro Acadêmico de Informática', TRUE,  'aprovada'),
    ('Aluno Teste',       'aluno@aad.test',        '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW',        'comum',         NULL,               NULL,                             FALSE, NULL),
    ('Solicitante Um',    'solicitante1@aad.test', '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW',         'comum',         'extensao',         'Projeto de Extensão Teste',      TRUE,  'pendente'),
    ('Solicitante Dois',  'solicitante2@aad.test', '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW',          'comum',         'pesquisa',         'Grupo de Pesquisa Teste',        TRUE,  'pendente');
INSERT INTO evento (titulo, descricao, data_hora_inicio, data_hora_fim, local, categoria, imagem_capa, capacidade_maxima, status, organizador_id) VALUES
    ('Semana Acadêmica de Informática', 'Palestras e minicursos.',     '2026-11-10 08:00', '2026-11-14 18:00', 'Bloco C56',     'Semana acadêmica', '/images/evento 4.jpg', 200, 'aprovado', 2),
    ('Workshop de Git',                 'Introdução ao Git e GitHub.', '2026-11-20 14:00', '2026-11-20 17:00', 'Laboratório 3', 'Workshop',         '/images/evento 10.jpg',  30, 'pendente', 2),
    ('Palestra de Carreira em TI',      'Conversa com profissionais da área.', '2026-12-02 19:00', '2026-12-02 21:00', 'Auditório', 'Palestra', '/images/evento 3.jpg', 100, 'pendente', 2),
    ('Hackathon AAD',                   'Maratona de programação de 24h.',     '2026-12-10 09:00', '2026-12-11 09:00', 'Bloco C56',  'Competição', '/images/evento 5.jpg', 60, 'pendente', 2);

INSERT INTO inscricao (usuario_id, evento_id) VALUES (3, 1);
INSERT INTO interesse (nome) VALUES
    ('Tecnologia'), ('Intercâmbio'),('Biologia'),('Artes'),('Competição'),('Cultural'),('Esporte');
INSERT INTO usuario_interesse (usuario_id, interesse_id) VALUES (3, 1), (3, 2);
INSERT INTO seguidor (usuario_id, organizador_id) VALUES (3, 2);
INSERT INTO evento_interesse (evento_id, interesse_id) VALUES (1, 1), (2, 1), (3, 1), (4, 1), (4, 5);
INSERT INTO usuario_curso (usuario_id, curso) VALUES
    (2, 'Ciência da Computação'),
    (2, 'Engenharia de Software'),
    (3, 'Ciência da Computação'),
    (4, 'Ciência da Computação'),
    (5, 'Ciência da Computação');
INSERT INTO notificacao (usuario_id, tipo, titulo, mensagem, origem_tipo, origem_id, lida_em) VALUES
    (2, 'evento_aprovado',  'Evento aprovado',   'Seu evento "Semana Acadêmica de Informática" foi aprovado e já está público.', 'evento',  1, NOW()),
    (3, 'evento_alterado',  'Evento alterado',   'O evento "Semana Acadêmica de Informática", em que você está inscrito, teve alteração de local.', 'evento', 1, NULL),
    (2, 'conta_aprovada',   'Solicitação de organizador aprovada', 'Sua solicitação para ser organizador foi aprovada. Você já pode criar eventos.', 'usuario', 2, NOW());
INSERT INTO amizade (solicitante_id, destinatario_id) VALUES (4, 3);
