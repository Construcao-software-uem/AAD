import { consultar, violouUnicidade } from "@/lib/db";
import { gerarHashSenha, senhaConfere } from "@/lib/senha";
import { EmailJaCadastradoError, ErroValidacao,} from "@/services/autenticacao";
import { lerSenha, limpar, removerNulos, validarConfirmacaoSenha, validarEmail, validarNome, validarSenha, validarSenhaAtual, validarSenhaDiferenteDaAtual,} from "@/services/validacao-usuario";
import type { DadosAlteracaoSenha, DadosNomeEmail, Interesse, Perfil,} from "@/types/perfil";

export class UsuarioNaoEncontradoError extends Error {
  constructor() {
    super("Usuário não encontrado.");
    this.name = "UsuarioNaoEncontradoError";
  }
}

export async function buscarPerfil(idUsuario: number): Promise<Perfil> {
  const resultadoUsuario = await consultar<{
    id: number;
    nome: string;
    email: string;
    curso: string | null;
    foto_perfil: string | null;
    }>(
    `SELECT id, nome, email, curso, foto_perfil
        FROM usuario
        WHERE id = $1`,
    [idUsuario]
    );

  if (resultadoUsuario.rows.length === 0) {
    throw new UsuarioNaoEncontradoError();
  }

  const resultadoInteresses = await consultar<Interesse>(
  `SELECT i.id, i.nome
     FROM interesse i
     JOIN usuario_interesse ui ON ui.interesse_id = i.id
    WHERE ui.usuario_id = $1
    ORDER BY i.nome`,
  [idUsuario]
);

  const u = resultadoUsuario.rows[0];

  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    curso: u.curso,
    fotoPerfil: u.foto_perfil,
    interesses: resultadoInteresses.rows,
  };
}
export async function atualizarNomeEmail(
  idUsuario: number,
  dados: DadosNomeEmail
): Promise<Perfil> {
  const nome = limpar(dados.nome);
  const email = limpar(dados.email).toLowerCase();

  const erros = removerNulos([validarNome(nome), validarEmail(email)]);
  if (erros.length > 0) throw new ErroValidacao(erros);

  try {
    const resultado = await consultar(
      "UPDATE usuario SET nome = $1, email = $2 WHERE id = $3",
      [nome, email, idUsuario]
    );
    if (resultado.rowCount === 0) throw new UsuarioNaoEncontradoError();
  } catch (erro) {
    if (violouUnicidade(erro)) throw new EmailJaCadastradoError();
    throw erro;
  }

  return buscarPerfil(idUsuario);
}
export async function alterarSenha(
  idUsuario: number,
  dados: DadosAlteracaoSenha
): Promise<void> {
  const senhaAtual = lerSenha(dados.senhaAtual);
  const novaSenha = lerSenha(dados.novaSenha);
  const novaSenhaConfirmada = lerSenha(dados.novaSenhaConfirmada);

  const erros = removerNulos([
    validarSenhaAtual(senhaAtual),
    validarSenha(novaSenha, "novaSenha") ??
      validarSenhaDiferenteDaAtual(senhaAtual, novaSenha),
    validarConfirmacaoSenha(novaSenha, novaSenhaConfirmada, "novaSenhaConfirmada"),
  ]);
  if (erros.length > 0) throw new ErroValidacao(erros);

  const hashAtual = await buscarHashSenha(idUsuario);
  if (!(await senhaConfere(senhaAtual, hashAtual))) {
    throw new ErroValidacao([
      { campo: "senhaAtual", mensagem: "Senha atual incorreta." },
    ]);
  }

  const novoHash = await gerarHashSenha(novaSenha);
  await consultar("UPDATE usuario SET senha_hash = $1 WHERE id = $2", [
    novoHash,
    idUsuario,
  ]);
}

async function buscarHashSenha(idUsuario: number): Promise<string> {
  const resultado = await consultar<{ senha_hash: string }>(
    "SELECT senha_hash FROM usuario WHERE id = $1",
    [idUsuario]
  );
  if (resultado.rows.length === 0) throw new UsuarioNaoEncontradoError();
  return resultado.rows[0].senha_hash;
}