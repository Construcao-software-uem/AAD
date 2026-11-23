import { createHash, randomBytes } from "node:crypto";
import { consultar, transacao } from "@/lib/db";
import { enviarEmailRecuperacao } from "@/lib/email";
import { gerarHashSenha } from "@/lib/senha";
import {
  removerNulos,
  validarSenha,
  validarConfirmacaoSenha,
} from "@/services/validacao-usuario";
import { ErroValidacao } from "@/services/autenticacao";

const VALIDADE_TOKEN_MINUTOS = 5;

export class TokenRecuperacaoInvalidoError extends Error {
  constructor() {
    super("Link inválido ou expirado. Solicite uma nova recuperação de senha.");
    this.name = "TokenRecuperacaoInvalidoError";
  }
}

export async function redefinirSenha(
  token: unknown,
  senha: unknown,
  senhaConfirmada: unknown
) {
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) {
    throw new TokenRecuperacaoInvalidoError();
  }

  const novaSenha = typeof senha === "string" ? senha : "";
  const confirmacao = typeof senhaConfirmada === "string" ? senhaConfirmada : "";
  const erros = removerNulos([
    validarSenha(novaSenha),
    validarConfirmacaoSenha(novaSenha, confirmacao),
  ]);

  if (erros.length > 0) throw new ErroValidacao(erros);

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const senhaHash = await gerarHashSenha(novaSenha);

  await transacao(async (client) => {
    // O UPDATE garante que apenas uma requisição consiga consumir o token.
    const resultado = await client.query<{ usuario_id: number }>(
      `UPDATE token_recuperacao_senha
          SET usado_em = clock_timestamp()
        WHERE token_hash = $1
          AND expira_em > clock_timestamp()
          AND usado_em IS NULL
        RETURNING usuario_id`,
      [tokenHash]
    );

    const registro = resultado.rows[0];
    if (!registro) throw new TokenRecuperacaoInvalidoError();

    await client.query(
      "UPDATE usuario SET senha_hash = $1 WHERE id = $2",
      [senhaHash, registro.usuario_id]
    );
  });
}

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

  try {
    await enviarEmailRecuperacao(usuario.email, token, VALIDADE_TOKEN_MINUTOS);
  } catch (erro) {
    // Registra os códigos SMTP sem expor o token ou as credenciais.
    const falha = erro as { code?: string; responseCode?: number } | null;
    console.error("Falha ao enviar e-mail de recuperação de senha.", {
      codigo: falha?.code,
      codigoSMTP: falha?.responseCode,
    });
    await consultar(
      "DELETE FROM token_recuperacao_senha WHERE token_hash = $1",
      [tokenHash]
    );
    return null;
  }

  return {
    email: usuario.email,
    token,
  };
}
