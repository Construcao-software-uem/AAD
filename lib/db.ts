import { Pool, type QueryResultRow } from "pg";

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
const CODIGO_VIOLACAO_UNICIDADE = "23505";

export function violouUnicidade(erro: unknown): boolean {
  return (
    typeof erro === "object" &&
    erro !== null &&
    (erro as { code?: string }).code === CODIGO_VIOLACAO_UNICIDADE
  );
}