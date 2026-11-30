import type { PoolClient } from "pg";
import { consultar } from "@/lib/db";
import { CATEGORIAS_NOTIFICACAO } from "@/lib/categorias-notificacao";
import { ErroValidacao } from "@/services/autenticacao";
import type { CategoriaNotificacao, PreferenciaNotificacao } from "@/types/notificacao";

type CanaisPreferidos = Pick<PreferenciaNotificacao, "ativa" | "email">;

const PADRAO: CanaisPreferidos = { ativa: true, email: true };

const CATEGORIAS = Object.keys(CATEGORIAS_NOTIFICACAO) as CategoriaNotificacao[];

const ehCategoria = (valor: unknown): valor is CategoriaNotificacao =>
  typeof valor === "string" && Object.hasOwn(CATEGORIAS_NOTIFICACAO, valor);

export async function listarPreferenciasNotificacao(
  usuarioId: number
): Promise<PreferenciaNotificacao[]> {
  const { rows } = await consultar<PreferenciaNotificacao>(
    `SELECT categoria, ativa, email
       FROM preferencia_notificacao
      WHERE usuario_id = $1`,
    [usuarioId]
  );
  const salvas = new Map(rows.map(({ categoria, ...canais }) => [categoria, canais]));

  return CATEGORIAS.map((categoria) => ({
    categoria,
    ...(salvas.get(categoria) ?? PADRAO),
  }));
}

export async function salvarPreferenciasNotificacao(
  usuarioId: number,
  dados: unknown
): Promise<void> {
  const preferencias = validarPreferencias(dados);

  await consultar(
    `INSERT INTO preferencia_notificacao (usuario_id, categoria, ativa, email)
     SELECT $1, * FROM UNNEST($2::text[], $3::boolean[], $4::boolean[])
     ON CONFLICT (usuario_id, categoria)
     DO UPDATE SET ativa = EXCLUDED.ativa, email = EXCLUDED.email`,
    [
      usuarioId,
      preferencias.map(({ categoria }) => categoria),
      preferencias.map(({ ativa }) => ativa),
      preferencias.map(({ email }) => email),
    ]
  );
}

function validarPreferencias(dados: unknown): PreferenciaNotificacao[] {
  const itens = Array.isArray(dados) ? dados : [];
  const preferencias = itens.filter(
    (item): item is PreferenciaNotificacao =>
      typeof item === "object" &&
      item !== null &&
      ehCategoria(item.categoria) &&
      typeof item.ativa === "boolean" &&
      typeof item.email === "boolean"
  );
  const categorias = new Set(preferencias.map(({ categoria }) => categoria));

  if (preferencias.length === 0 || preferencias.length !== itens.length || categorias.size !== itens.length) {
    throw new ErroValidacao([
      { campo: "preferencias", mensagem: "Informe preferências válidas para as categorias de notificação." },
    ]);
  }

  return preferencias;
}

export async function buscarCanaisPreferidos(
  cliente: PoolClient,
  categoria: CategoriaNotificacao,
  usuarioIds: number[]
): Promise<Map<number, CanaisPreferidos>> {
  const { rows } = await cliente.query<CanaisPreferidos & { usuarioId: number }>(
    `SELECT usuario_id AS "usuarioId", ativa, email
       FROM preferencia_notificacao
      WHERE categoria = $1 AND usuario_id = ANY($2::int[])`,
    [categoria, usuarioIds]
  );
  const salvas = new Map(rows.map(({ usuarioId, ...canais }) => [usuarioId, canais]));

  return new Map(usuarioIds.map((id) => [id, salvas.get(id) ?? PADRAO]));
}
