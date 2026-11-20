import { Pool, type PoolClient, type QueryResultRow } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL não definida. Crie o .env.local");
}

declare global {
  // eslint-disable-next-line no-var
  var aadPool: Pool | undefined;
}

if (!globalThis.aadPool) {
  globalThis.aadPool = new Pool({ connectionString: databaseUrl });
}

export const pool = globalThis.aadPool;

export function consultar<T extends QueryResultRow = QueryResultRow>(
  texto: string,
  parametros?: unknown[]
) {
  return pool.query<T>(texto, parametros);
}

export async function transacao<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const resultado = await callback(client);
    await client.query("COMMIT");
    return resultado;
  } catch (erro) {
    await client.query("ROLLBACK");
    throw erro;
  } finally {
    client.release();
  }
}
const CODIGO_VIOLACAO_UNICIDADE = "23505";

export function violouUnicidade(erro: unknown): boolean {
  return (
    typeof erro === "object" &&
    erro !== null &&
    (erro as { code?: string }).code === CODIGO_VIOLACAO_UNICIDADE
  );
}
export async function emTransacao<T>(
  operacao: (cliente: PoolClient) => Promise<T>
): Promise<T> {
  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    const resultado = await operacao(cliente);
    await cliente.query("COMMIT");
    return resultado;
  } catch (erro) {
    await cliente.query("ROLLBACK");
    throw erro;
  } finally {
    cliente.release();
  }
}