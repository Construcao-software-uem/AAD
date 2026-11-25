import { consultar } from "@/lib/db";
import { CONSULTA_EVENTOS_PUBLICOS } from "@/services/eventos";
import type { EventoPublico } from "@/types/evento";
import type { OrganizadorSeguido, PerfilOrganizador } from "@/types/seguidor";

type CodigoErroSeguidor =
  | "PERFIL_NAO_ENCONTRADO"
  | "JA_SEGUE"
  | "NAO_SEGUE";

export class ErroSeguidor extends Error {
  constructor(
    public readonly codigo: CodigoErroSeguidor,
    mensagem: string
  ) {
    super(mensagem);
    this.name = "ErroSeguidor";
  }
}

// Mesmo critério de nome usado nos eventos: entidade usa o nome da entidade,
// professor usa o próprio nome.
const NOME_EXIBIDO = `COALESCE(NULLIF(btrim(u.nome_entidade), ''), u.nome)`;

// Ordena eventos que ainda vão acontecer antes dos já encerrados.
const ORDEM_EVENTOS = `ORDER BY (e.data_hora_fim <= NOW()) ASC, e.data_hora_inicio ASC, e.id ASC`;

// Organizadores e professores são a mesma coisa no banco: usuario com
// perfil 'organizador' (professor = tipo_organizador 'professor').
async function buscarOrganizadorAtivo(organizadorId: number) {
  const { rows } = await consultar<{ id: number; nome: string }>(
    `SELECT u.id, ${NOME_EXIBIDO} AS nome
       FROM usuario u
      WHERE u.id = $1
        AND u.perfil = 'organizador'
        AND u.status = 'ativo'`,
    [organizadorId]
  );

  return rows[0] ?? null;
}

export async function seguirOrganizador(
  usuarioId: number,
  organizadorId: number
) {
  const organizador = await buscarOrganizadorAtivo(organizadorId);

  if (!organizador) {
    throw new ErroSeguidor(
      "PERFIL_NAO_ENCONTRADO",
      "Este perfil não existe ou não pode ser seguido."
    );
  }

  // A PK (usuario_id, organizador_id) garante que não haja duplicidade,
  // mesmo com dois cliques simultâneos.
  const resultado = await consultar(
    `INSERT INTO seguidor (usuario_id, organizador_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [usuarioId, organizadorId]
  );

  if (!resultado.rowCount) {
    throw new ErroSeguidor(
      "JA_SEGUE",
      `Você já acompanha ${organizador.nome}.`
    );
  }

  return { seguindo: true as const, organizadorNome: organizador.nome };
}

// Não exige que o organizador ainda esteja ativo: se a conta foi
// desativada, o usuário continua podendo remover o vínculo.
export async function deixarDeSeguirOrganizador(
  usuarioId: number,
  organizadorId: number
) {
  const resultado = await consultar(
    `DELETE FROM seguidor
      WHERE usuario_id = $1 AND organizador_id = $2`,
    [usuarioId, organizadorId]
  );

  if (!resultado.rowCount) {
    throw new ErroSeguidor("NAO_SEGUE", "Você não acompanha este perfil.");
  }

  return { seguindo: false as const };
}

export async function estaSeguindo(
  usuarioId: number,
  organizadorId: number
): Promise<boolean> {
  const resultado = await consultar(
    `SELECT 1
       FROM seguidor
      WHERE usuario_id = $1 AND organizador_id = $2`,
    [usuarioId, organizadorId]
  );

  return (resultado.rowCount ?? 0) > 0;
}

// Área "Seguindo": organizadores e professores que o usuário acompanha,
// do mais recente para o mais antigo.
export async function listarOrganizadoresSeguidos(
  usuarioId: number
): Promise<OrganizadorSeguido[]> {
  const { rows } = await consultar<OrganizadorSeguido>(
    `SELECT u.id,
            ${NOME_EXIBIDO} AS nome,
            u.tipo_organizador AS "tipoOrganizador",
            u.foto_perfil AS "fotoPerfil"
       FROM seguidor s
       JOIN usuario u ON u.id = s.organizador_id
      WHERE s.usuario_id = $1
        AND u.perfil = 'organizador'
        AND u.status = 'ativo'
      ORDER BY s.criado_em DESC, u.id ASC`,
    [usuarioId]
  );

  return rows;
}

// Perfil público de um organizador (entidade ou professor).
export async function buscarPerfilOrganizador(
  organizadorId: number
): Promise<PerfilOrganizador | null> {
  const { rows } = await consultar<PerfilOrganizador>(
    `SELECT u.id,
            ${NOME_EXIBIDO} AS nome,
            u.tipo_organizador AS "tipoOrganizador",
            u.foto_perfil AS "fotoPerfil",
            (SELECT COUNT(*)::int
               FROM seguidor s
              WHERE s.organizador_id = u.id) AS "totalSeguidores"
       FROM usuario u
      WHERE u.id = $1
        AND u.perfil = 'organizador'
        AND u.status = 'ativo'`,
    [organizadorId]
  );

  return rows[0] ?? null;
}

// Eventos aprovados publicados pelos perfis que o usuário acompanha.
export async function listarEventosDosSeguidos(
  usuarioId: number
): Promise<EventoPublico[]> {
  const { rows } = await consultar<EventoPublico>(
    `${CONSULTA_EVENTOS_PUBLICOS}
     AND e.organizador_id IN (
       SELECT s.organizador_id FROM seguidor s WHERE s.usuario_id = $2
     )
     ${ORDEM_EVENTOS}`,
    ["aprovado", usuarioId]
  );

  return rows;
}

// Eventos aprovados de um único organizador (página do perfil).
export async function listarEventosPublicosDoOrganizador(
  organizadorId: number
): Promise<EventoPublico[]> {
  const { rows } = await consultar<EventoPublico>(
    `${CONSULTA_EVENTOS_PUBLICOS}
     AND e.organizador_id = $2
     ${ORDEM_EVENTOS}`,
    ["aprovado", organizadorId]
  );

  return rows;
}

// ---------------------------------------------------------------------------
// Pontos de integração com outras histórias (somente leitura).
// ---------------------------------------------------------------------------

// H022 (recomendação): quem o usuário segue conta como sinal de interesse.
export async function listarIdsOrganizadoresSeguidos(
  usuarioId: number
): Promise<number[]> {
  const { rows } = await consultar<{ organizador_id: number }>(
    `SELECT organizador_id
       FROM seguidor
      WHERE usuario_id = $1`,
    [usuarioId]
  );

  return rows.map((registro) => registro.organizador_id);
}

// H023 (notificações): quem deve ser avisado quando o organizador publicar
// um evento. Aqui só se consulta; o envio fica para a H023.
export async function listarIdsSeguidoresDoOrganizador(
  organizadorId: number
): Promise<number[]> {
  const { rows } = await consultar<{ usuario_id: number }>(
    `SELECT s.usuario_id
       FROM seguidor s
       JOIN usuario u ON u.id = s.usuario_id
      WHERE s.organizador_id = $1
        AND u.status = 'ativo'`,
    [organizadorId]
  );

  return rows.map((registro) => registro.usuario_id);
}
