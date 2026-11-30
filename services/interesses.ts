import type { PoolClient } from "pg";
import { consultar } from "@/lib/db";
import { ErroValidacao } from "@/services/validacao-usuario";
import type { Interesse } from "@/types/perfil";
import type { ErroCampo } from "@/types/usuario";

const ID_MAXIMO_POSTGRES = 2_147_483_647;
const MENSAGEM_INTERESSES_INVALIDOS = "A seleção contém interesses inválidos.";

export async function listarInteresses(): Promise<Interesse[]> {
  const resultado = await consultar<Interesse>(
    "SELECT id, nome FROM interesse ORDER BY nome"
  );
  return resultado.rows;
}

export async function buscarInteressesDoUsuario(
  idUsuario: number
): Promise<Interesse[]> {
  const resultado = await consultar<Interesse>(
    `SELECT i.id, i.nome
       FROM interesse i
       JOIN usuario_interesse ui ON ui.interesse_id = i.id
      WHERE ui.usuario_id = $1
      ORDER BY i.nome`,
    [idUsuario]
  );
  return resultado.rows;
}

export async function buscarInteressesDoEvento(
  idEvento: number
): Promise<Interesse[]> {
  const resultado = await consultar<Interesse>(
    `SELECT i.id, i.nome
       FROM interesse i
       JOIN evento_interesse ei ON ei.interesse_id = i.id
      WHERE ei.evento_id = $1
      ORDER BY i.nome`,
    [idEvento]
  );
  return resultado.rows;
}

export function validarIdsInteresses(ids: number[]): ErroCampo | null {
  return ids.every(ehIdValido) ? null : erroInteresses();
}

export async function listarInteressadosNoEvento(
  cliente: PoolClient,
  eventoId: number
): Promise<number[]> {
  const { rows } = await cliente.query<{ usuarioId: number }>(
    `SELECT DISTINCT ui.usuario_id AS "usuarioId"
       FROM evento_interesse ei
       JOIN usuario_interesse ui ON ui.interesse_id = ei.interesse_id
       JOIN usuario u ON u.id = ui.usuario_id
      WHERE ei.evento_id = $1
        AND u.perfil = 'comum'
        AND u.status = 'ativo'`,
    [eventoId]
  );
  return rows.map(({ usuarioId }) => usuarioId);
}

export async function interessesExistem(
  ids: number[],
  cliente?: PoolClient
): Promise<boolean> {
  if (ids.length === 0) return true;

  const sql = "SELECT id FROM interesse WHERE id = ANY($1::int[])";
  const resultado = cliente
    ? await cliente.query<{ id: number }>(sql, [ids])
    : await consultar<{ id: number }>(sql, [ids]);
  return resultado.rows.length === ids.length;
}

export async function garantirInteressesExistem(ids: number[], cliente?: PoolClient): Promise<void> {
  if (!(await interessesExistem(ids, cliente))) {
    throw new ErroValidacao([erroInteresses()]);
  }
}

export async function substituirInteressesDoEvento(
  cliente: PoolClient,
  idEvento: number,
  ids: number[]
): Promise<void> {
  await cliente.query("DELETE FROM evento_interesse WHERE evento_id = $1", [
    idEvento,
  ]);
  await cliente.query(
    `INSERT INTO evento_interesse (evento_id, interesse_id)
     SELECT $1, UNNEST($2::int[])`,
    [idEvento, ids]
  );
}

export async function substituirInteressesDoUsuario(
  cliente: PoolClient,
  idUsuario: number,
  ids: number[]
): Promise<void> {
  await cliente.query("DELETE FROM usuario_interesse WHERE usuario_id = $1", [
    idUsuario,
  ]);
  await cliente.query(
    `INSERT INTO usuario_interesse (usuario_id, interesse_id)
     SELECT $1, UNNEST($2::int[])`,
    [idUsuario, ids]
  );
}

const ehIdValido = (valor: unknown): valor is number =>
  typeof valor === "number" &&
  Number.isInteger(valor) &&
  valor > 0 &&
  valor <= ID_MAXIMO_POSTGRES;

export const erroInteresses = (): ErroCampo => ({
  campo: "interesses",
  mensagem: MENSAGEM_INTERESSES_INVALIDOS,
});
