import type { PoolClient } from "pg";
import { consultar } from "@/lib/db";
import { ErroValidacao } from "@/services/autenticacao";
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

export function validarIdsInteresses(ids: number[]): ErroCampo | null {
  return ids.every(ehIdValido) ? null : erroInteresses();
}

export async function garantirInteressesExistem(ids: number[]): Promise<void> {
  if (ids.length === 0) return;

  const resultado = await consultar<{ id: number }>(
    "SELECT id FROM interesse WHERE id = ANY($1::int[])",
    [ids]
  );
  if (resultado.rows.length !== ids.length) {
    throw new ErroValidacao([erroInteresses()]);
  }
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

const erroInteresses = (): ErroCampo => ({
  campo: "interesses",
  mensagem: MENSAGEM_INTERESSES_INVALIDOS,
});