import type { PoolClient } from "pg";
import { consultar, transacao } from "@/lib/db";
import type { Usuario } from "@/types/usuario";
import { notificarSituacaoConta } from "@/services/notificacoes";
import { UsuarioNaoEncontradoError } from "@/services/perfil";

export class PropriaContaError extends Error {
  constructor() {
    super("Você não pode desativar ou excluir a própria conta.");
    this.name = "PropriaContaError";
  }
}

export class ContaComVinculosError extends Error {
  constructor() {
    super("Esta conta possui eventos ou registros de moderação. Desative-a para preservar esses vínculos.");
    this.name = "ContaComVinculosError";
  }
}

export class ContaComEventoEmAndamentoError extends Error {
  constructor() {
    super("Esta conta está organizando um evento em andamento. Aguarde o encerramento do evento para desativá-la.");
    this.name = "ContaComEventoEmAndamentoError";
  }
}

export interface Conta extends Usuario {
  foto_perfil: string | null;
  status: "ativo" | "desativado";
  criado_em: Date;
}

const ORDENACOES = new Map([
  ["recentes", "criado_em DESC, id DESC"],
  ["antigas", "criado_em ASC, id ASC"],
  ["nome-az", "LOWER(nome) ASC, id ASC"],
  ["nome-za", "LOWER(nome) DESC, id DESC"],
]);

export async function listarContas(ordenacao = "recentes", busca = "", filtro = ""): Promise<Conta[]> {
  const ordem = ORDENACOES.get(ordenacao) ?? ORDENACOES.get("recentes");
  const termo = `%${busca.trim().replace(/[!%_]/g, "!$&")}%`;
  const { rows } = await consultar<Conta>(
    `SELECT id, nome, email, perfil, status, criado_em, foto_perfil
       FROM usuario
      WHERE status <> 'excluido'
        AND CASE $2::text
              WHEN 'ativos' THEN status = 'ativo'
              WHEN 'organizadores-aprovados' THEN perfil = 'organizador'
              ELSE TRUE
            END
        AND (nome ILIKE $1 ESCAPE '!' OR email ILIKE $1 ESCAPE '!')
      ORDER BY ${ordem}`,
    [termo, filtro]
  );

  return rows;
}

export async function alterarStatusConta(
  contaId: number,
  administradorId: number,
  status: Conta["status"]
): Promise<void> {
  if (contaId === administradorId && status === "desativado") {
    throw new PropriaContaError();
  }

  await transacao(async (client) => {
    const statusAtual = await buscarStatusConta(client, contaId);
    if (statusAtual === status) return;

    const resultado = await client.query(
      `UPDATE usuario
          SET status = $2
        WHERE id = $1
          AND ($2 = 'ativo' OR NOT EXISTS (
            SELECT 1 FROM evento
             WHERE organizador_id = $1
               AND status = 'aprovado'
               AND data_hora_inicio <= statement_timestamp()
               AND data_hora_fim > statement_timestamp()
          ))
        RETURNING id`,
      [contaId, status]
    );

    if (resultado.rowCount === 0) throw new ContaComEventoEmAndamentoError();

    const reativada = status === "ativo";
    await registrarAcaoConta(client, contaId, administradorId, reativada ? "reativado" : "desativado");
    await notificarSituacaoConta(client, contaId, reativada ? "conta_reativada" : "conta_desativada");
  });
}

export async function excluirConta(contaId: number, administradorId: number): Promise<void> {
  if (contaId === administradorId) throw new PropriaContaError();

  await transacao(async (client) => {
    await buscarStatusConta(client, contaId);

    const resultado = await client.query(
      `UPDATE usuario
          SET status = 'excluido'
        WHERE id = $1
          AND NOT EXISTS (SELECT 1 FROM evento WHERE organizador_id = $1)
          AND NOT EXISTS (SELECT 1 FROM log_moderacao WHERE administrador_id = $1)
        RETURNING id`,
      [contaId]
    );

    if (resultado.rowCount === 0) throw new ContaComVinculosError();

    await registrarAcaoConta(client, contaId, administradorId, "excluido");
  });
}

async function buscarStatusConta(client: PoolClient, contaId: number): Promise<Conta["status"]> {
  const { rows } = await client.query<{ status: Conta["status"] }>(
    "SELECT status FROM usuario WHERE id = $1 AND status <> 'excluido' FOR UPDATE",
    [contaId]
  );
  if (!rows[0]) throw new UsuarioNaoEncontradoError();
  return rows[0].status;
}

async function registrarAcaoConta(
  client: PoolClient,
  contaId: number,
  administradorId: number,
  acao: "desativado" | "reativado" | "excluido"
): Promise<void> {
  await client.query(
    "INSERT INTO log_conta (usuario_id, administrador_id, acao) VALUES ($1, $2, $3)",
    [contaId, administradorId, acao]
  );
}
