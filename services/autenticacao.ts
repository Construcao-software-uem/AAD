import { consultar, emTransacao, violouUnicidade } from "@/lib/db";
import { gerarHashSenha, senhaConfere } from "@/lib/senha";
import { substituirCursosDoUsuario } from "@/services/cursos";
import {
  erroInteresses,
  garantirInteressesExistem,
  substituirInteressesDoUsuario,
  validarIdsInteresses,
} from "@/services/interesses";
import {
  ErroValidacao,
  lerCursos,
  lerSenha,
  limpar,
  removerNulos,
  validarConfirmacaoSenha,
  validarCursos,
  validarEmail,
  validarNome,
  validarSenha,
} from "@/services/validacao-usuario";
import type {
  DadosCadastro,
  ErroCampo,
  TipoOrganizacaoFormulario,
  Usuario,
} from "@/types/usuario";

const TIPOS_ORGANIZACAO: TipoOrganizacaoFormulario[] = [
  "extensao",
  "pesquisa",
  "professor",
  "centro-academico",
  "empresa-junior",
  "organizacao-estudantil",
  "departamento",
  "instituicao",
  "outro",
];
const LIMITE_ENTIDADE = 150;
const STATUS_SOLICITACAO_INICIAL = "pendente";

export class EmailJaCadastradoError extends Error {
  constructor() {
    super("E-mail já cadastrado.");
    this.name = "EmailJaCadastradoError";
  }
}

export class ContaDesativadaError extends Error {
  constructor() {
    super("Conta desativada.");
    this.name = "ContaDesativadaError";
  }
}

export { ErroValidacao } from "@/services/validacao-usuario";

export async function cadastrarUsuario(dados: DadosCadastro): Promise<Usuario> {
  const solicitaOrganizador = dados.perfil === "organizador";
  const nome = limpar(dados.nome);
  const email = limpar(dados.email).toLowerCase();
  const cursos = lerCursos(dados.cursos);
  const interesses = dados.interesses === undefined ? [] : dados.interesses;
  const senha = lerSenha(dados.senha);
  const senhaConfirmada = lerSenha(dados.senhaConfirmada);
  const nomeEntidade = limpar(dados.nomeEntidade);
  const tipo = limpar(dados.tipo);

  const erros = removerNulos([
    validarNome(nome),
    validarEmail(email),
    validarCursos(cursos, { multiplo: solicitaOrganizador }),
    Array.isArray(interesses) ? validarIdsInteresses(interesses) : erroInteresses(),
    validarSenha(senha),
    validarConfirmacaoSenha(senha, senhaConfirmada),
    ...(solicitaOrganizador ? validarOrganizacao(nomeEntidade, tipo) : []),
  ]);
  if (erros.length > 0) throw new ErroValidacao(erros);

  const idsInteresses = [...new Set(interesses)];
  const organizacao = solicitaOrganizador
    ? { tipo, nomeEntidade, status: STATUS_SOLICITACAO_INICIAL }
    : null;
  const senhaHash = await gerarHashSenha(senha);

  try {
    return await emTransacao(async (cliente) => {
      await garantirInteressesExistem(idsInteresses, cliente);
      const resultado = await cliente.query<Usuario>(
        `INSERT INTO usuario
           (nome, email, senha_hash, perfil, tipo_organizador, nome_entidade, solicitou_organizador, status_solicitacao)
         VALUES ($1, $2, $3, 'comum', $4, $5, $6, $7)
         RETURNING id, nome, email, perfil`,
        [
          nome,
          email,
          senhaHash,
          organizacao?.tipo ?? null,
          organizacao?.nomeEntidade ?? null,
          solicitaOrganizador,
          organizacao?.status ?? null,
        ]
      );
      const usuario = resultado.rows[0];
      await substituirCursosDoUsuario(cliente, usuario.id, cursos);
      if (idsInteresses.length > 0) {
        await substituirInteressesDoUsuario(cliente, usuario.id, idsInteresses);
      }
      return usuario;
    });
  } catch (erro) {
    if (violouUnicidade(erro)) throw new EmailJaCadastradoError();
    throw erro;
  }
}

export async function autenticar(
  email: string,
  senha: string
): Promise<Usuario | null> {
  const resultado = await consultar<
    Usuario & { senha_hash: string; status: string }
  >(
    `SELECT id, nome, email, perfil, senha_hash, status
       FROM usuario
      WHERE email = $1`,
    [limpar(email).toLowerCase()]
  );

  const registro = resultado.rows[0];
  if (!registro) return null;
  if (!(await senhaConfere(senha, registro.senha_hash))) return null;
  if (registro.status !== "ativo") throw new ContaDesativadaError();

  return {
    id: registro.id,
    nome: registro.nome,
    email: registro.email,
    perfil: registro.perfil,
  };
}

function validarOrganizacao(
  nomeEntidade: string,
  tipo: string
): (ErroCampo | null)[] {
  return [validarNomeEntidade(nomeEntidade), validarTipoOrganizacao(tipo)];
}

function validarNomeEntidade(nomeEntidade: string): ErroCampo | null {
  if (!nomeEntidade) {
    return { campo: "nomeEntidade", mensagem: "Informe o nome da entidade." };
  }
  if (nomeEntidade.length > LIMITE_ENTIDADE) {
    return {
      campo: "nomeEntidade",
      mensagem: `O nome da entidade deve ter no máximo ${LIMITE_ENTIDADE} caracteres.`,
    };
  }
  return null;
}

function validarTipoOrganizacao(tipo: string): ErroCampo | null {
  if (!tipo) {
    return { campo: "tipo", mensagem: "Selecione o tipo de organização." };
  }
  if (!TIPOS_ORGANIZACAO.includes(tipo as TipoOrganizacaoFormulario)) {
    return { campo: "tipo", mensagem: "Tipo de organização inválido." };
  }
  return null;
}
