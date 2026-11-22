import { consultar } from "@/lib/db";
import type { Usuario } from "@/types/usuario";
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

export async function listarContas(ordenacao = "recentes", busca = ""): Promise<Conta[]> {
  const ordem = ORDENACOES.get(ordenacao) ?? ORDENACOES.get("recentes");
  const { rows } = await consultar<Conta>(
    `SELECT id, nome, email, perfil, status, criado_em, foto_perfil
       FROM usuario
      WHERE status <> 'excluido'
        AND (nome ILIKE $1 ESCAPE '!' OR email ILIKE $1 ESCAPE '!')
      ORDER BY ${ordem}`,
    [`%${busca.trim().replace(/[!%_]/g, "!$&")}%`]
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

  const resultado = await consultar(
    `UPDATE usuario
        SET status = $2
      WHERE id = $1 AND status <> 'excluido'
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

  if (resultado.rowCount === 0) {
    const conta = await consultar(
      "SELECT id FROM usuario WHERE id = $1 AND status <> 'excluido'",
      [contaId]
    );
    if (conta.rowCount === 0) throw new UsuarioNaoEncontradoError();
    throw new ContaComEventoEmAndamentoError();
  }
}

export async function excluirConta(contaId: number, administradorId: number): Promise<void> {
  if (contaId === administradorId) throw new PropriaContaError();

  const resultado = await consultar(
    `UPDATE usuario
        SET status = 'excluido'
      WHERE id = $1 AND status <> 'excluido'
        AND NOT EXISTS (SELECT 1 FROM evento WHERE organizador_id = $1)
        AND NOT EXISTS (SELECT 1 FROM log_moderacao WHERE administrador_id = $1)
      RETURNING id`,
    [contaId]
  );

  if (resultado.rowCount === 0) {
    const conta = await consultar("SELECT id FROM usuario WHERE id = $1 AND status <> 'excluido'", [contaId]);
    if (conta.rowCount === 0) throw new UsuarioNaoEncontradoError();
    throw new ContaComVinculosError();
  }
}
