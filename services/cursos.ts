import type { PoolClient } from "pg";
import { consultar } from "@/lib/db";

export async function buscarCursosDoUsuario(
  idUsuario: number
): Promise<string[]> {
  const resultado = await consultar<{ curso: string }>(
    "SELECT curso FROM usuario_curso WHERE usuario_id = $1 ORDER BY curso",
    [idUsuario]
  );
  return resultado.rows.map((linha) => linha.curso);
}

export async function substituirCursosDoUsuario(
  cliente: PoolClient,
  idUsuario: number,
  cursos: string[]
): Promise<void> {
  await cliente.query("DELETE FROM usuario_curso WHERE usuario_id = $1", [
    idUsuario,
  ]);
  await cliente.query(
    `INSERT INTO usuario_curso (usuario_id, curso)
     SELECT $1, UNNEST($2::text[])`,
    [idUsuario, cursos]
  );
}