import { consultar } from "@/lib/db";
import type {
  AmigoNoEvento,
  PerfilUsuarioPublico,
  PrivacidadeAmizades,
  RelacaoAmizade,
  SolicitacaoAmizade,
  SolicitacoesAmizade,
  UsuarioComRelacao,
  UsuarioResumo,
} from "@/types/amizade";

const MINIMO_CARACTERES_BUSCA = 2;
const LIMITE_BUSCA = 20;

export class ErroAmizade extends Error {
  constructor(
    mensagem: string,
    public readonly status: 400 | 404 | 409
  ) {
    super(mensagem);
    this.name = "ErroAmizade";
  }
}

const solicitacaoNaoEncontrada = () => new ErroAmizade("Solicitação não encontrada.", 404);

const camposUsuario = (alias: string) => `
  ${alias}.id, ${alias}.nome, ${alias}.foto_perfil AS "fotoPerfil",
  ARRAY(SELECT uc.curso FROM usuario_curso uc WHERE uc.usuario_id = ${alias}.id ORDER BY uc.curso) AS cursos`;

const mesmoPar = (alias: string, usuarioA: string, usuarioB: string) => `
  LEAST(${alias}.solicitante_id, ${alias}.destinatario_id) = LEAST(${usuarioA}, ${usuarioB})
  AND GREATEST(${alias}.solicitante_id, ${alias}.destinatario_id) = GREATEST(${usuarioA}, ${usuarioB})`;

const RELACAO = `
  CASE
    WHEN a.id IS NULL THEN 'nenhuma'
    WHEN a.status = 'aceita' THEN 'amigos'
    WHEN a.solicitante_id = $1 THEN 'enviada'
    ELSE 'recebida'
  END AS relacao,
  CASE WHEN a.status = 'pendente' THEN a.id END AS "solicitacaoId"`;

const USUARIO_COMUM_ATIVO = "u.perfil = 'comum' AND u.status = 'ativo'";

async function buscarRelacao(usuarioId: number, outroId: number) {
  const { rows } = await consultar<{ nome: string; relacao: RelacaoAmizade }>(
    `SELECT u.nome, ${RELACAO}
       FROM usuario u
       LEFT JOIN amizade a ON ${mesmoPar("a", "u.id", "$1")}
      WHERE u.id = $2 AND ${USUARIO_COMUM_ATIVO}`,
    [usuarioId, outroId]
  );
  return rows[0] ?? null;
}

const MENSAGENS_RELACAO_EXISTENTE: Record<Exclude<RelacaoAmizade, "nenhuma">, (nome: string) => string> = {
  amigos: (nome) => `Você e ${nome} já são amigos.`,
  enviada: (nome) => `Você já enviou uma solicitação para ${nome}.`,
  recebida: (nome) => `${nome} já enviou uma solicitação para você. Responda em Solicitações.`,
};

export async function enviarSolicitacao(solicitanteId: number, destinatarioId: number) {
  if (solicitanteId === destinatarioId) {
    throw new ErroAmizade("Você não pode enviar uma solicitação para si mesmo.", 400);
  }

  const destinatario = await buscarRelacao(solicitanteId, destinatarioId);
  if (!destinatario) throw new ErroAmizade("Usuário não encontrado.", 404);
  if (destinatario.relacao !== "nenhuma") {
    throw new ErroAmizade(MENSAGENS_RELACAO_EXISTENTE[destinatario.relacao](destinatario.nome), 409);
  }

  const { rowCount } = await consultar(
    `INSERT INTO amizade (solicitante_id, destinatario_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [solicitanteId, destinatarioId]
  );

  if (!rowCount) throw new ErroAmizade(`Já existe uma solicitação entre você e ${destinatario.nome}.`, 409);

  return `Solicitação enviada para ${destinatario.nome}.`;
}

export async function listarSolicitacoes(usuarioId: number): Promise<SolicitacoesAmizade> {
  const { rows } = await consultar<UsuarioResumo & { solicitacaoId: number; criadoEm: Date; recebida: boolean }>(
    `SELECT a.id AS "solicitacaoId", a.criado_em AS "criadoEm", a.destinatario_id = $1 AS recebida,
            ${camposUsuario("u")}
       FROM amizade a
       JOIN usuario u ON u.id = CASE WHEN a.destinatario_id = $1 THEN a.solicitante_id ELSE a.destinatario_id END
      WHERE a.status = 'pendente' AND $1 IN (a.solicitante_id, a.destinatario_id) AND u.status = 'ativo'
      ORDER BY a.criado_em DESC, a.id DESC`,
    [usuarioId]
  );

  const paraSolicitacao = ({ solicitacaoId, criadoEm, id, nome, fotoPerfil, cursos }: (typeof rows)[number]): SolicitacaoAmizade => ({
    id: solicitacaoId,
    criadoEm: criadoEm.toISOString(),
    usuario: { id, nome, fotoPerfil, cursos },
  });

  return {
    recebidas: rows.filter((linha) => linha.recebida).map(paraSolicitacao),
    enviadas: rows.filter((linha) => !linha.recebida).map(paraSolicitacao),
  };
}

export async function aceitarSolicitacao(solicitacaoId: number, usuarioId: number): Promise<number> {
  const { rows } = await consultar<{ solicitanteId: number }>(
    `UPDATE amizade
        SET status = 'aceita', respondido_em = NOW()
      WHERE id = $1 AND destinatario_id = $2 AND status = 'pendente'
      RETURNING solicitante_id AS "solicitanteId"`,
    [solicitacaoId, usuarioId]
  );
  if (!rows[0]) throw solicitacaoNaoEncontrada();
  return rows[0].solicitanteId;
}

export async function recusarSolicitacao(solicitacaoId: number, usuarioId: number) {
  const { rowCount } = await consultar(
    `DELETE FROM amizade
      WHERE id = $1 AND destinatario_id = $2 AND status = 'pendente'`,
    [solicitacaoId, usuarioId]
  );
  if (!rowCount) throw solicitacaoNaoEncontrada();
  return "Solicitação recusada.";
}

export async function cancelarSolicitacao(solicitacaoId: number, usuarioId: number) {
  const { rowCount } = await consultar(
    `DELETE FROM amizade
      WHERE id = $1 AND solicitante_id = $2 AND status = 'pendente'`,
    [solicitacaoId, usuarioId]
  );
  if (!rowCount) throw solicitacaoNaoEncontrada();
  return "Solicitação cancelada.";
}

export async function buscarUsuarios(usuarioId: number, busca: string): Promise<UsuarioComRelacao[]> {
  const termo = busca.trim();
  if (termo.length < MINIMO_CARACTERES_BUSCA) return [];

  const { rows } = await consultar<UsuarioComRelacao>(
    `SELECT ${camposUsuario("u")}, ${RELACAO}
       FROM usuario u
       LEFT JOIN amizade a ON ${mesmoPar("a", "u.id", "$1")}
      WHERE ${USUARIO_COMUM_ATIVO} AND u.id <> $1 AND u.nome ILIKE $2
      ORDER BY u.nome, u.id
      LIMIT $3`,
    [usuarioId, `%${termo.replace(/[\\%_]/g, "\\$&")}%`, LIMITE_BUSCA]
  );
  return rows;
}

export async function listarAmigos(usuarioId: number): Promise<UsuarioResumo[]> {
  const { rows } = await consultar<UsuarioResumo>(
    `SELECT ${camposUsuario("u")}
       FROM amizade a
       JOIN usuario u ON u.id = CASE WHEN a.solicitante_id = $1 THEN a.destinatario_id ELSE a.solicitante_id END
      WHERE a.status = 'aceita' AND $1 IN (a.solicitante_id, a.destinatario_id) AND u.status = 'ativo'
      ORDER BY u.nome, u.id`,
    [usuarioId]
  );
  return rows;
}

export async function removerAmizade(usuarioId: number, amigoId: number) {
  const { rows } = await consultar<{ nome: string }>(
    `DELETE FROM amizade a
      USING usuario u
      WHERE a.status = 'aceita' AND ${mesmoPar("a", "$1::int", "$2::int")} AND u.id = $2
      RETURNING u.nome`,
    [usuarioId, amigoId]
  );
  if (!rows[0]) throw new ErroAmizade("Amizade não encontrada.", 404);
  return `Você e ${rows[0].nome} não são mais amigos.`;
}

export async function buscarPerfilUsuario(
  usuarioId: number,
  outroId: number
): Promise<PerfilUsuarioPublico> {
  const { rows } = await consultar<PerfilUsuarioPublico>(
    `SELECT ${camposUsuario("u")}, ${RELACAO},
            ARRAY(SELECT i.nome FROM usuario_interesse ui JOIN interesse i ON i.id = ui.interesse_id
                   WHERE ui.usuario_id = u.id ORDER BY i.nome) AS interesses
       FROM usuario u
       LEFT JOIN amizade a ON ${mesmoPar("a", "u.id", "$1")}
      WHERE u.id = $2 AND u.id <> $1 AND ${USUARIO_COMUM_ATIVO}`,
    [usuarioId, outroId]
  );
  if (!rows[0]) throw new ErroAmizade("Usuário não encontrado.", 404);
  return rows[0];
}

const PRIVACIDADE_PADRAO: PrivacidadeAmizades = { mostrarInscricoes: true, mostrarFavoritos: true };

export async function buscarPrivacidade(usuarioId: number): Promise<PrivacidadeAmizades> {
  const { rows } = await consultar<PrivacidadeAmizades>(
    `SELECT mostrar_inscricoes AS "mostrarInscricoes", mostrar_favoritos AS "mostrarFavoritos"
       FROM privacidade_amizade
      WHERE usuario_id = $1`,
    [usuarioId]
  );
  return rows[0] ?? PRIVACIDADE_PADRAO;
}

export async function salvarPrivacidade(usuarioId: number, privacidade: PrivacidadeAmizades) {
  await consultar(
    `INSERT INTO privacidade_amizade (usuario_id, mostrar_inscricoes, mostrar_favoritos)
     VALUES ($1, $2, $3)
     ON CONFLICT (usuario_id)
     DO UPDATE SET mostrar_inscricoes = EXCLUDED.mostrar_inscricoes, mostrar_favoritos = EXCLUDED.mostrar_favoritos`,
    [usuarioId, privacidade.mostrarInscricoes, privacidade.mostrarFavoritos]
  );
  return "Privacidade atualizada.";
}

export async function listarAmigosNoEvento(usuarioId: number, eventoId: number): Promise<AmigoNoEvento[]> {
  const { rows } = await consultar<AmigoNoEvento>(
    `SELECT ${camposUsuario("u")},
            CASE WHEN i.id IS NOT NULL THEN 'inscrito' ELSE 'interessado' END AS participacao
       FROM amizade a
       JOIN usuario u ON u.id = CASE WHEN a.solicitante_id = $1 THEN a.destinatario_id ELSE a.solicitante_id END
       LEFT JOIN privacidade_amizade p ON p.usuario_id = u.id
       LEFT JOIN inscricao i ON i.usuario_id = u.id AND i.evento_id = $2 AND i.status = 'confirmada'
                            AND COALESCE(p.mostrar_inscricoes, TRUE)
       LEFT JOIN favorito f ON f.usuario_id = u.id AND f.evento_id = $2
                           AND COALESCE(p.mostrar_favoritos, TRUE)
      WHERE a.status = 'aceita' AND $1 IN (a.solicitante_id, a.destinatario_id) AND u.status = 'ativo'
        AND (i.id IS NOT NULL OR f.usuario_id IS NOT NULL)
      ORDER BY (i.id IS NULL), u.nome, u.id`,
    [usuarioId, eventoId]
  );
  return rows;
}
