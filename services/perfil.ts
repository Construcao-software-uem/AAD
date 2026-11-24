import type { PoolClient } from "pg";
import { removerFotoPerfil, salvarFotoPerfil } from "@/lib/armazenamento-foto";
import { temCursos, temInteresses } from "@/lib/campos-perfil";
import { consultar, emTransacao, violouUnicidade } from "@/lib/db";
import { detectarTipoImagem, type TipoImagem } from "@/lib/imagem";
import { gerarHashSenha, senhaConfere } from "@/lib/senha";
import {
  EmailJaCadastradoError,
  ErroValidacao,
} from "@/services/autenticacao";
import {
  buscarCursosDoUsuario,
  substituirCursosDoUsuario,
} from "@/services/cursos";
import {
  buscarInteressesDoUsuario,
  garantirInteressesExistem,
  substituirInteressesDoUsuario,
  validarIdsInteresses,
} from "@/services/interesses";
import {
  lerCursos,
  lerSenha,
  limpar,
  removerNulos,
  validarConfirmacaoSenha,
  validarCursos,
  validarEmail,
  validarNome,
  validarSenha,
  validarSenhaAtual,
  validarSenhaDiferenteDaAtual,
} from "@/services/validacao-usuario";
import type { AlteracoesPerfil, Perfil } from "@/types/perfil";
import type { ErroCampo, PerfilUsuario } from "@/types/usuario";

const TAMANHO_MAXIMO_FOTO_MB = 2;
const TAMANHO_MAXIMO_FOTO_BYTES = TAMANHO_MAXIMO_FOTO_MB * 1024 * 1024;

type AlteracoesNormalizadas = {
  nome: string;
  email: string;
  cursos: string[];
  interesses: number[];
  foto: File | null;
  senhaAtual: string;
  novaSenha: string;
  novaSenhaConfirmada: string;
  trocaSenha: boolean;
};

type ImagemValida = { conteudo: Buffer; tipo: TipoImagem };

type DadosBasicos = {
  nome: string;
  email: string;
  fotoPerfil: string | null;
  senhaHash: string | null;
};

export class UsuarioNaoEncontradoError extends Error {
  constructor() {
    super("Usuário não encontrado.");
    this.name = "UsuarioNaoEncontradoError";
  }
}

export const podeTerVariosCursos = ({
  perfil,
  solicitouOrganizador,
}: Pick<Perfil, "perfil" | "solicitouOrganizador">): boolean =>
  perfil === "organizador" || solicitouOrganizador;

export async function buscarPerfil(idUsuario: number): Promise<Perfil> {
  const resultado = await consultar<{
    id: number;
    nome: string;
    email: string;
    perfil: PerfilUsuario;
    solicitou_organizador: boolean;
    foto_perfil: string | null;
  }>(
    `SELECT id, nome, email, perfil, solicitou_organizador, foto_perfil
       FROM usuario
      WHERE id = $1`,
    [idUsuario]
  );

  if (resultado.rows.length === 0) throw new UsuarioNaoEncontradoError();

  const u = resultado.rows[0];
  const [cursos, interesses] = await Promise.all([
    temCursos(u.perfil) ? buscarCursosDoUsuario(idUsuario) : [],
    temInteresses(u.perfil) ? buscarInteressesDoUsuario(idUsuario) : [],
  ]);

  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: u.perfil,
    solicitouOrganizador: u.solicitou_organizador,
    cursos,
    fotoPerfil: u.foto_perfil,
    interesses,
  };
}

export async function atualizarPerfil(
  idUsuario: number,
  alteracoes: AlteracoesPerfil
): Promise<Perfil> {
  const atual = await buscarPerfil(idUsuario);
  const dados = normalizar(alteracoes);

  const erros = validarAlteracoes(dados, atual);
  if (erros.length > 0) throw new ErroValidacao(erros);

  const imagem = await verificarContraBanco(idUsuario, atual, dados);
  await gravarAlteracoes(idUsuario, atual, dados, imagem);

  return buscarPerfil(idUsuario);
}

function normalizar(alteracoes: AlteracoesPerfil): AlteracoesNormalizadas {
  const senhaAtual = lerSenha(alteracoes.senhaAtual);
  const novaSenha = lerSenha(alteracoes.novaSenha);
  const novaSenhaConfirmada = lerSenha(alteracoes.novaSenhaConfirmada);
  const { foto } = alteracoes;

  return {
    nome: limpar(alteracoes.nome),
    email: limpar(alteracoes.email).toLowerCase(),
    cursos: lerCursos(alteracoes.cursos),
    interesses: [...new Set(alteracoes.interesses)],
    foto: foto instanceof File && foto.size > 0 ? foto : null,
    senhaAtual,
    novaSenha,
    novaSenhaConfirmada,
    trocaSenha: Boolean(senhaAtual || novaSenha || novaSenhaConfirmada),
  };
}

function validarAlteracoes(
  dados: AlteracoesNormalizadas,
  atual: Perfil
): ErroCampo[] {
  return removerNulos([
    validarNome(dados.nome),
    validarEmail(dados.email),
    temCursos(atual.perfil)
      ? validarCursos(dados.cursos, { multiplo: podeTerVariosCursos(atual) })
      : null,
    temInteresses(atual.perfil) ? validarIdsInteresses(dados.interesses) : null,
    validarTamanhoFoto(dados.foto),
    ...(dados.trocaSenha ? validarTrocaSenha(dados) : []),
  ]);
}

function validarTrocaSenha({
  senhaAtual,
  novaSenha,
  novaSenhaConfirmada,
}: AlteracoesNormalizadas): (ErroCampo | null)[] {
  return [
    validarSenhaAtual(senhaAtual),
    validarSenha(novaSenha, "novaSenha") ??
      validarSenhaDiferenteDaAtual(senhaAtual, novaSenha),
    validarConfirmacaoSenha(novaSenha, novaSenhaConfirmada, "novaSenhaConfirmada"),
  ];
}

function validarTamanhoFoto(foto: File | null): ErroCampo | null {
  return foto && foto.size > TAMANHO_MAXIMO_FOTO_BYTES
    ? erroFoto(`A foto deve ter no máximo ${TAMANHO_MAXIMO_FOTO_MB} MB.`)
    : null;
}

async function verificarContraBanco(
  idUsuario: number,
  atual: Perfil,
  dados: AlteracoesNormalizadas
): Promise<ImagemValida | null> {
  if (temInteresses(atual.perfil)) {
    await garantirInteressesExistem(dados.interesses);
  }
  if (dados.trocaSenha) await conferirSenhaAtual(idUsuario, dados.senhaAtual);
  return dados.foto ? lerImagemValida(dados.foto) : null;
}

async function conferirSenhaAtual(
  idUsuario: number,
  senhaAtual: string
): Promise<void> {
  const hashAtual = await buscarHashSenha(idUsuario);
  if (!(await senhaConfere(senhaAtual, hashAtual))) {
    throw new ErroValidacao([
      { campo: "senhaAtual", mensagem: "Senha atual incorreta." },
    ]);
  }
}

async function buscarHashSenha(idUsuario: number): Promise<string> {
  const resultado = await consultar<{ senha_hash: string }>(
    "SELECT senha_hash FROM usuario WHERE id = $1",
    [idUsuario]
  );
  if (resultado.rows.length === 0) throw new UsuarioNaoEncontradoError();
  return resultado.rows[0].senha_hash;
}

async function lerImagemValida(arquivo: File): Promise<ImagemValida> {
  const conteudo = Buffer.from(await arquivo.arrayBuffer());
  const tipo = detectarTipoImagem(conteudo);
  if (!tipo) {
    throw new ErroValidacao([
      erroFoto("Formato inválido. Envie uma imagem JPG, PNG ou WEBP."),
    ]);
  }
  return { conteudo, tipo };
}

async function gravarAlteracoes(
  idUsuario: number,
  atual: Perfil,
  dados: AlteracoesNormalizadas,
  imagem: ImagemValida | null
): Promise<void> {
  const novaFoto = imagem
    ? await salvarFotoPerfil(idUsuario, imagem.conteudo, imagem.tipo)
    : null;
  const novoHash = dados.trocaSenha
    ? await gerarHashSenha(dados.novaSenha)
    : null;

  try {
    await emTransacao(async (cliente) => {
      await atualizarDadosBasicos(cliente, idUsuario, {
        nome: dados.nome,
        email: dados.email,
        fotoPerfil: novaFoto,
        senhaHash: novoHash,
      });
      if (temCursos(atual.perfil)) {
        await substituirCursosDoUsuario(cliente, idUsuario, dados.cursos);
      }
      if (temInteresses(atual.perfil)) {
        await substituirInteressesDoUsuario(cliente, idUsuario, dados.interesses);
      }
    });
  } catch (erro) {
    await removerFotoPerfil(novaFoto);
    if (violouUnicidade(erro)) throw new EmailJaCadastradoError();
    throw erro;
  }

  if (novaFoto) await removerFotoPerfil(atual.fotoPerfil);
}

async function atualizarDadosBasicos(
  cliente: PoolClient,
  idUsuario: number,
  dados: DadosBasicos
): Promise<void> {
  await cliente.query(
    `UPDATE usuario
        SET nome = $1,
            email = $2,
            foto_perfil = COALESCE($3, foto_perfil),
            senha_hash = COALESCE($4, senha_hash)
      WHERE id = $5`,
    [dados.nome, dados.email, dados.fotoPerfil, dados.senhaHash, idUsuario]
  );
}

const erroFoto = (mensagem: string): ErroCampo => ({ campo: "foto", mensagem });