-- Apaga e recria as tabelas (rodar de novo = banco limpo)
DROP TABLE IF EXISTS lista_espera, privacidade_amizade, seguidor, notificacao_envio, notificacao, favorito, log_conta,
    token_recuperacao_senha, usuario_curso, evento_interesse,
    usuario_interesse, interesse, log_moderacao, inscricao, evento, amizade,
    usuario CASCADE;

CREATE TABLE usuario (
    id                     SERIAL PRIMARY KEY,
    nome                   VARCHAR(100) NOT NULL,
    email                  VARCHAR(255) NOT NULL UNIQUE,
    senha_hash             VARCHAR(255) NOT NULL,
    foto_perfil            VARCHAR(255),
    status                 VARCHAR(20)  NOT NULL DEFAULT 'ativo',   -- ativo | desativado | excluido
    perfil                 VARCHAR(20)  NOT NULL DEFAULT 'comum',   -- comum | organizador | administrador
    tipo_organizador       VARCHAR(30),                             -- professor | entidade | coordenador (só organizador)
    nome_entidade          VARCHAR(150),                            -- só organizador de entidade
    solicitou_organizador  BOOLEAN      NOT NULL DEFAULT FALSE,     -- H007
    status_solicitacao     VARCHAR(20) CHECK (status_solicitacao IN ('pendente', 'aprovada', 'recusada')),  -- H007: NULL = nunca solicitou
    criado_em              TIMESTAMP    NOT NULL DEFAULT NOW()      -- H015
);

CREATE TABLE log_conta (
    id                SERIAL PRIMARY KEY,
    usuario_id        INTEGER NOT NULL REFERENCES usuario(id),
    administrador_id  INTEGER NOT NULL REFERENCES usuario(id),
    acao              VARCHAR(20) NOT NULL CHECK (acao IN ('desativado', 'reativado', 'excluido')),
    criado_em         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE token_recuperacao_senha (
    id          SERIAL PRIMARY KEY,
    usuario_id  INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    token_hash  VARCHAR(64) NOT NULL UNIQUE,
    expira_em   TIMESTAMPTZ NOT NULL,
    usado_em    TIMESTAMPTZ
);

CREATE TABLE evento (
    id                   SERIAL PRIMARY KEY,
    titulo               VARCHAR(150) NOT NULL,
    descricao            TEXT         NOT NULL,
    data_hora_inicio     TIMESTAMP    NOT NULL,
    data_hora_fim        TIMESTAMP    NOT NULL,
    local                VARCHAR(150) NOT NULL,
    categoria            VARCHAR(50)  NOT NULL,
    imagem_capa          VARCHAR(255) NOT NULL,                     -- H010: obrigatória
    capacidade_maxima    INTEGER      NOT NULL CHECK (capacidade_maxima > 0),
    total_visualizacoes  INTEGER      NOT NULL DEFAULT 0,           -- H011
    status               VARCHAR(20)  NOT NULL DEFAULT 'pendente',  -- pendente | aprovado | rejeitado | cancelado
    motivo_rejeicao      TEXT,
    organizador_id       INTEGER      NOT NULL REFERENCES usuario(id),
    criado_em            TIMESTAMP    NOT NULL DEFAULT NOW(),
    CHECK (data_hora_fim > data_hora_inicio)                        -- H010
);

CREATE TABLE inscricao (
    id                   SERIAL PRIMARY KEY,
    usuario_id           INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    evento_id            INTEGER     NOT NULL REFERENCES evento(id)  ON DELETE CASCADE,
    data_inscricao       TIMESTAMP   NOT NULL DEFAULT NOW(),
    status               VARCHAR(20) NOT NULL DEFAULT 'confirmada', -- confirmada | cancelada
    presenca_confirmada  BOOLEAN     NOT NULL DEFAULT FALSE,
    UNIQUE (usuario_id, evento_id)                                  -- H012: sem inscrição duplicada
);

CREATE TABLE lista_espera (                                         -- H018
    id          SERIAL PRIMARY KEY,                                 -- a ordem da fila é a ordem do id
    usuario_id  INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    evento_id   INTEGER     NOT NULL REFERENCES evento(id)  ON DELETE CASCADE,
    status      VARCHAR(20) NOT NULL DEFAULT 'ativa' CHECK (status IN ('ativa', 'contemplada', 'desistiu')),
    criado_em   TIMESTAMP   NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX lista_espera_ativa_unica ON lista_espera (evento_id, usuario_id) WHERE status = 'ativa';  -- sem entrada duplicada
CREATE INDEX lista_espera_fila ON lista_espera (evento_id, id) WHERE status = 'ativa';

CREATE TABLE log_moderacao (
    id                SERIAL PRIMARY KEY,
    evento_id         INTEGER,                                      -- H004
    evento_titulo     VARCHAR(150) NOT NULL,
    administrador_id  INTEGER      NOT NULL REFERENCES usuario(id),
    acao              VARCHAR(20)  NOT NULL,                        -- aprovado | rejeitado | editado | excluido
    motivo            TEXT,
    criado_em         TIMESTAMP    NOT NULL DEFAULT NOW()
);
CREATE TABLE interesse (
    id                   SERIAL PRIMARY KEY,
    nome                 VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE usuario_interesse (
    usuario_id           INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    interesse_id         INTEGER NOT NULL REFERENCES interesse(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, interesse_id)
);
CREATE TABLE evento_interesse (                                     -- áreas de interesse do evento (recomendação)
    evento_id            INTEGER NOT NULL REFERENCES evento(id) ON DELETE CASCADE,
    interesse_id         INTEGER NOT NULL REFERENCES interesse(id) ON DELETE CASCADE,
    PRIMARY KEY (evento_id, interesse_id)
);
CREATE TABLE usuario_curso (
    usuario_id  INTEGER      NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    curso       VARCHAR(100) NOT NULL,
    PRIMARY KEY (usuario_id, curso)
);

CREATE TABLE amizade (
    id               SERIAL PRIMARY KEY,
    solicitante_id   INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    destinatario_id  INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    status           VARCHAR(20) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aceita')),
    criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    respondido_em    TIMESTAMPTZ,
    CHECK (solicitante_id <> destinatario_id)
);
CREATE UNIQUE INDEX amizade_par_unico
    ON amizade (LEAST(solicitante_id, destinatario_id), GREATEST(solicitante_id, destinatario_id));

CREATE TABLE seguidor (
    usuario_id      INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,  -- quem segue
    organizador_id  INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,  -- quem é seguido
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (usuario_id, organizador_id),                                       -- H020: sem relação duplicada
    CHECK (usuario_id <> organizador_id)
);
CREATE INDEX idx_seguidor_organizador ON seguidor (organizador_id);

CREATE TABLE favorito (
    usuario_id INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    evento_id INTEGER NOT NULL REFERENCES evento(id) ON DELETE CASCADE,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (usuario_id, evento_id)
);
CREATE TABLE notificacao (
    id           SERIAL PRIMARY KEY,
    usuario_id   INTEGER      NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    tipo         VARCHAR(40)  NOT NULL,
    titulo       VARCHAR(150) NOT NULL,
    mensagem     TEXT         NOT NULL,
    origem_tipo  VARCHAR(20)  NOT NULL,
    origem_id    INTEGER      NOT NULL,                             -- sem FK: a origem pode ter sido excluída
    lida_em      TIMESTAMPTZ,
    criado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX notificacao_usuario_criado_em ON notificacao (usuario_id, criado_em DESC);
CREATE TABLE notificacao_envio (
    id              SERIAL PRIMARY KEY,
    notificacao_id  INTEGER     NOT NULL REFERENCES notificacao(id) ON DELETE CASCADE,
    canal           VARCHAR(20) NOT NULL,
    status          VARCHAR(20) NOT NULL CHECK (status IN ('pendente', 'enviado', 'falhou')),
    erro            TEXT,
    tentado_em      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE amizade (
    id               SERIAL PRIMARY KEY,
    solicitante_id   INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    destinatario_id  INTEGER     NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    status           VARCHAR(20) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aceita')),
    criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    respondido_em    TIMESTAMPTZ,
    CHECK (solicitante_id <> destinatario_id)
);
CREATE UNIQUE INDEX amizade_par_unico
    ON amizade (LEAST(solicitante_id, destinatario_id), GREATEST(solicitante_id, destinatario_id));
CREATE TABLE privacidade_amizade (
    usuario_id          INTEGER PRIMARY KEY REFERENCES usuario(id) ON DELETE CASCADE,
    mostrar_inscricoes  BOOLEAN NOT NULL,
    mostrar_favoritos   BOOLEAN NOT NULL
);
