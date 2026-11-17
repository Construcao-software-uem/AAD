import { createHash, randomBytes } from "node:crypto";
import { consultar } from "@/lib/db";

const VALIDADE_TOKEN_MINUTOS = 5;

export async function solicitarRecuperacaoSenha(email: string) {
  const resultado = await consultar<{ id: number; email: string }>(
    "SELECT id, email FROM usuario WHERE email = $1",
    [email.trim().toLowerCase()]
  );

  const usuario = resultado.rows[0];

  if (!usuario) {
    return null;
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  await consultar(
    `INSERT INTO token_recuperacao_senha (
       usuario_id,
       token_hash,
       expira_em
     )
     VALUES ($1, $2, NOW() + $3 * INTERVAL '1 minute')`,
    [usuario.id, tokenHash, VALIDADE_TOKEN_MINUTOS]
  );

  return {
    email: usuario.email,
    token,
  };
}