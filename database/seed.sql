-- Dados de teste para desenvolvimento. Todas as senhas: Senha1234
-- As datas dos eventos são relativas ao dia em que o seed roda, então os cenários continuam válidos.

INSERT INTO usuario (nome, email, senha_hash, perfil, tipo_organizador, nome_entidade, solicitou_organizador, status_solicitacao, status) VALUES
    ('Admin Teste',        'admin@aad.test',        '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'administrador', NULL,             NULL,                              FALSE, NULL,       'ativo'),
    ('Organizador Teste',  'organizador@aad.test',  '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'organizador',   'centro-academico', 'Centro Acadêmico de Informática', TRUE,  'aprovada', 'ativo'),
    ('Aluno Teste',        'aluno@aad.test',        '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'comum',         NULL,             NULL,                              FALSE, NULL,       'ativo'),
    ('Solicitante Um',     'solicitante1@aad.test', '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'comum',         'extensao',       'Projeto de Extensão Teste',       TRUE,  'pendente', 'ativo'),
    ('Solicitante Dois',   'solicitante2@aad.test', '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'comum',         'pesquisa',       'Grupo de Pesquisa Teste',         TRUE,  'pendente', 'ativo'),
    ('Professora Teste',   'professora@aad.test',   '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'organizador',   'professor',      NULL,                              TRUE,  'aprovada', 'ativo'),
    ('Empresa Júnior',     'empresajr@aad.test',    '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'organizador',   'empresa-junior', 'Empresa Júnior de Computação',    TRUE,  'aprovada', 'ativo'),
    ('Maria Teste',        'maria@aad.test',        '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'comum',         NULL,             NULL,                              FALSE, NULL,       'ativo'),
    ('João Teste',         'joao@aad.test',         '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'comum',         NULL,             NULL,                              FALSE, NULL,       'ativo'),
    ('Conta Desativada',   'desativada@aad.test',   '$2b$10$v3MLZ90.iubfjulD3n9dCuQx/7as4UMq1j.ljYmdGWowh8LVksGrW', 'comum',         NULL,             NULL,                              FALSE, NULL,       'desativado');

WITH hoje AS (SELECT date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo') AS dia)
INSERT INTO evento (titulo, descricao, data_hora_inicio, data_hora_fim, local, categoria, imagem_capa, capacidade_maxima, status, motivo_rejeicao, organizador_id)
SELECT titulo, descricao, dia + inicio::interval, dia + fim::interval, local, categoria, imagem, capacidade, status, motivo, organizador
  FROM hoje, (VALUES
    ('Semana Acadêmica de Informática', 'Palestras e minicursos sobre computação.',       '10 days 8 hours',  '14 days 18 hours', 'Bloco C56',      'Semana acadêmica', '/images/evento 4.jpg',  200, 'aprovado',  NULL, 2),
    ('Workshop de Git',                 'Introdução ao Git e GitHub.',                    '12 days 14 hours', '12 days 17 hours', 'Laboratório 3',  'Workshop',         '/images/evento 10.jpg',  30, 'pendente',  NULL, 2),
    ('Palestra de Carreira em TI',      'Conversa com profissionais da área.',            '15 days 19 hours', '15 days 21 hours', 'Auditório',      'Palestra',         '/images/evento 3.jpg',  100, 'pendente',  NULL, 2),
    ('Hackathon AAD',                   'Maratona de programação de 24 horas.',           '20 days 9 hours',  '21 days 9 hours',  'Bloco C56',      'Outro',            '/images/evento 5.jpg',   60, 'pendente',  NULL, 2),
    ('Inteligência Artificial na Prática', 'Palestra com exemplos de IA aplicada.',       '1 day 19 hours',   '1 day 21 hours',   'Auditório',      'Palestra',         '/images/evento 1.jpg',   80, 'aprovado',  NULL, 6),
    ('Minicurso de Python',             'Primeiros passos em Python para iniciantes.',    '4 days 14 hours',  '4 days 18 hours',  'Laboratório 1',  'Minicurso',        '/images/evento 2.jpg',   25, 'aprovado',  NULL, 2),
    ('Seminário de Pesquisa em Biologia', 'Apresentação de projetos de iniciação científica.', '7 days 9 hours', '7 days 12 hours', 'Bloco H12',   'Seminário',        '/images/evento 6.jpg',   50, 'aprovado',  NULL, 6),
    ('Mostra Cultural',                 'Exposição de artes e apresentações culturais.',  '-1 day 9 hours',   '2 days 18 hours',  'Praça central',  'Outro',            '/images/evento 7.jpg',  300, 'aprovado',  NULL, 7),
    ('Congresso de Engenharia',         'Congresso anual com palestras e artigos.',       '-10 days 8 hours', '-8 days 18 hours', 'Centro de Eventos', 'Congresso',     '/images/evento 8.jpg',  400, 'aprovado',  NULL, 7),
    ('Oficina de Robótica',             'Montagem de robôs com Arduino.',                 '9 days 14 hours',  '9 days 18 hours',  'Laboratório 2',  'Workshop',         '/images/evento 9.jpg',   20, 'rejeitado', 'Faltam informações sobre os materiais necessários.', 2),
    ('Feira de Intercâmbio',            'Informações sobre programas de intercâmbio.',    '6 days 10 hours',  '6 days 16 hours',  'Biblioteca',     'Outro',            '/images/evento 11.jpg', 150, 'cancelado', NULL, 7)
  ) AS v(titulo, descricao, inicio, fim, local, categoria, imagem, capacidade, status, motivo, organizador);

INSERT INTO inscricao (usuario_id, evento_id, status) VALUES
    (3, 1, 'confirmada'), (3, 5, 'confirmada'), (3, 6, 'confirmada'), (3, 9, 'confirmada'), (3, 11, 'confirmada'),
    (8, 5, 'confirmada'), (8, 7, 'confirmada'), (8, 8, 'confirmada'),
    (9, 1, 'confirmada'), (9, 8, 'confirmada'), (9, 6, 'cancelada'),
    (10, 5, 'confirmada');

INSERT INTO favorito (usuario_id, evento_id) VALUES (3, 7), (3, 8), (8, 1), (9, 5);

INSERT INTO interesse (nome) VALUES
    ('Tecnologia'), ('Intercâmbio'),('Biologia'),('Artes'),('Competição'),('Cultural'),('Esporte');
INSERT INTO usuario_interesse (usuario_id, interesse_id) VALUES (3, 1), (3, 2), (8, 3), (8, 4), (9, 1), (9, 7);
INSERT INTO seguidor (usuario_id, organizador_id) VALUES (3, 2), (3, 6), (8, 7);
INSERT INTO evento_interesse (evento_id, interesse_id) VALUES
    (1, 1), (2, 1), (3, 1), (4, 1), (4, 5), (5, 1), (6, 1), (7, 3), (8, 4), (8, 6), (9, 1), (10, 1), (10, 5), (11, 2);
INSERT INTO usuario_curso (usuario_id, curso) VALUES
    (2, 'Ciência da Computação'),
    (2, 'Engenharia de Software'),
    (3, 'Ciência da Computação'),
    (4, 'Ciência da Computação'),
    (5, 'Ciência da Computação'),
    (8, 'Ciências Biológicas'),
    (9, 'Engenharia de Software');

INSERT INTO log_moderacao (evento_id, evento_titulo, administrador_id, acao, motivo) VALUES
    (1,  'Semana Acadêmica de Informática', 1, 'aprovado',  NULL),
    (10, 'Oficina de Robótica',             1, 'rejeitado', 'Faltam informações sobre os materiais necessários.');

INSERT INTO notificacao (usuario_id, tipo, titulo, mensagem, origem_tipo, origem_id, lida_em) VALUES
    (2, 'evento_aprovado',  'Evento aprovado',   'Seu evento "Semana Acadêmica de Informática" foi aprovado e já está público.', 'evento',  1, NOW()),
    (3, 'evento_alterado',  'Evento alterado',   'O evento "Semana Acadêmica de Informática", em que você está inscrito, teve alteração de local.', 'evento', 1, NULL),
    (2, 'conta_aprovada',   'Solicitação de organizador aprovada', 'Sua solicitação para ser organizador foi aprovada. Você já pode criar eventos.', 'usuario', 2, NOW()),
    (2, 'evento_rejeitado', 'Evento rejeitado',  'Seu evento "Oficina de Robótica" foi rejeitado. Motivo: Faltam informações sobre os materiais necessários.', 'evento', 10, NULL),
    (3, 'evento_cancelado', 'Evento cancelado',  'O evento "Feira de Intercâmbio", em que você estava inscrito, foi cancelado.', 'evento', 11, NULL);

INSERT INTO preferencia_notificacao (usuario_id, categoria, ativa, email) VALUES
    (3, 'lembretes', TRUE,  FALSE),
    (8, 'lembretes', FALSE, FALSE);

INSERT INTO amizade (solicitante_id, destinatario_id) VALUES (4, 3);
