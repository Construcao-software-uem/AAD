import bcrypt from "bcryptjs";
import { consultar } from "@/lib/db";
import type { DadosCadastro, Usuario, ErroCampo, TipoOrganizacaoFormulario } from "@/types/usuario";

const CURSOS: Record<string, string> = {
  "ciencia-computacao": "Ciência da Computação",
  "engenharia-software": "Engenharia de Software",
  administracao: "Administração",
  direito: "Direito",
  medicina: "Medicina",
};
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

export class ErroValidacao extends Error {
  readonly campos: ErroCampo[];
  constructor(campos: ErroCampo[]) {
    super("Erro de validação.");
    this.name = "ErroValidacao";
    this.campos = campos;
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITE_NOME = 100;
const LIMITE_EMAIL = 255;
const LIMITE_CURSO = 100;
const SENHA_MINIMA = 8;
const SENHA_MAXIMA = 72;

const limpar = (valor: unknown): string =>
  typeof valor === "string" ? valor.trim() : "";

export async function cadastrarUsuario(dados: DadosCadastro): Promise<Usuario> {
  const nome = limpar(dados.nome);
  const email = limpar(dados.email).toLowerCase();
  const curso = limpar(dados.curso);
  const outroCurso = limpar(dados.outroCurso);
  const senha = typeof dados.senha === "string" ? dados.senha : "";
  const senhaConfirmada =
    typeof dados.senhaConfirmada === "string" ? dados.senhaConfirmada : "";
  const solicitaOrganizador = dados.perfil === "organizador";
  const nomeEntidade = limpar(dados.nomeEntidade);
  const tipo = limpar(dados.tipo);
  const erros: ErroCampo[] = [];

  if (!nome) erros.push({ campo: "nome", mensagem: "Informe o nome." });
  else if (nome.length > LIMITE_NOME)
    erros.push({ campo: "nome", mensagem: `O nome deve ter no máximo ${LIMITE_NOME} caracteres.` });

  if (!email) erros.push({ campo: "email", mensagem: "Informe o e-mail." });
  else if (!EMAIL_REGEX.test(email))
    erros.push({ campo: "email", mensagem: "E-mail inválido." });
  else if (email.length > LIMITE_EMAIL)
    erros.push({ campo: "email", mensagem: `O e-mail deve ter no máximo ${LIMITE_EMAIL} caracteres.` });

  if (!curso) erros.push({ campo: "curso", mensagem: "Selecione o curso." });
  else if (curso.length > LIMITE_CURSO)
    erros.push({ campo: "curso", mensagem: `O curso deve ter no máximo ${LIMITE_CURSO} caracteres.` });

  if (curso === "outro") {
    if (!outroCurso)
      erros.push({ campo: "outroCurso", mensagem: "Informe o curso." });
    else if (outroCurso.length > LIMITE_CURSO)
      erros.push({ campo: "outroCurso", mensagem: `O curso deve ter no máximo ${LIMITE_CURSO} caracteres.` });
  }

  if (!senha) erros.push({ campo: "senha", mensagem: "Informe a senha." });
  else if (senha.length < SENHA_MINIMA)
    erros.push({ campo: "senha", mensagem: `A senha deve ter no mínimo ${SENHA_MINIMA} caracteres.` });
  else if (senha.length > SENHA_MAXIMA)
    erros.push({ campo: "senha", mensagem: `A senha deve ter no máximo ${SENHA_MAXIMA} caracteres.` });

  if (!senhaConfirmada)
    erros.push({ campo: "senhaConfirmada", mensagem: "Confirme a senha." });
  else if (senha && senha !== senhaConfirmada)
    erros.push({ campo: "senhaConfirmada", mensagem: "As senhas não conferem." });
  if (solicitaOrganizador) {
    if (!nomeEntidade)
      erros.push({ campo: "nomeEntidade", mensagem: "Informe o nome da entidade." });
    else if (nomeEntidade.length > LIMITE_ENTIDADE)
      erros.push({ campo: "nomeEntidade", mensagem: `O nome da entidade deve ter no máximo ${LIMITE_ENTIDADE} caracteres.` });

    if (!tipo)
      erros.push({ campo: "tipo", mensagem: "Selecione o tipo de organização." });
    else if (!TIPOS_ORGANIZACAO.includes(tipo as TipoOrganizacaoFormulario))
      erros.push({ campo: "tipo", mensagem: "Tipo de organização inválido." });
  }
  if (erros.length > 0) throw new ErroValidacao(erros);

  let cursoFinal: string;
  if (curso === "outro") {
    cursoFinal = outroCurso;
  } else {
    const texto = CURSOS[curso];
    if (!texto) throw new ErroValidacao([{ campo: "curso", mensagem: "Curso inválido." }]);
    cursoFinal = texto;
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  try {
    const resultado = await consultar<Usuario>(
      `INSERT INTO usuario
         (nome, email, senha_hash, curso, perfil, tipo_organizador, nome_entidade, solicitou_organizador, status_solicitacao)
       VALUES ($1, $2, $3, $4, 'comum', $5, $6, $7, $8)
       RETURNING id, nome, email, curso, perfil`,
      [
        nome,
        email,
        senhaHash,
        cursoFinal,
        solicitaOrganizador ? tipo : null,
        solicitaOrganizador ? nomeEntidade : null,
        solicitaOrganizador,
        solicitaOrganizador ? "pendente" : null,
      ]
    );
    return resultado.rows[0];
  } catch (erro) {
    if (
      typeof erro === "object" &&
      erro !== null &&
      (erro as { code?: string }).code === "23505"
    ) {
      throw new EmailJaCadastradoError();
    }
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
    `SELECT id, nome, email, curso, perfil, senha_hash, status
       FROM usuario
      WHERE email = $1`,
    [limpar(email).toLowerCase()]
  );

  const registro = resultado.rows[0];
  if (!registro) return null;

  const senhaCorreta = await bcrypt.compare(senha, registro.senha_hash);
  if (!senhaCorreta) return null;

  if (registro.status !== "ativo") throw new ContaDesativadaError();

  return {
    id: registro.id,
    nome: registro.nome,
    email: registro.email,
    curso: registro.curso,
    perfil: registro.perfil,
  };
}