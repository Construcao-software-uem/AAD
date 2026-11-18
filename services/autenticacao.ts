import { consultar, violouUnicidade } from "@/lib/db";
import { gerarHashSenha, senhaConfere } from "@/lib/senha";
import { lerSenha, limpar, removerNulos, validarConfirmacaoSenha, validarEmail, validarNome, validarSenha,} from "@/services/validacao-usuario";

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

const LIMITE_CURSO = 100;

export async function cadastrarUsuario(dados: DadosCadastro): Promise<Usuario> {
  const nome = limpar(dados.nome);
  const email = limpar(dados.email).toLowerCase();
  const curso = limpar(dados.curso);
  const outroCurso = limpar(dados.outroCurso);
  const senha = lerSenha(dados.senha);
  const senhaConfirmada = lerSenha(dados.senhaConfirmada);const solicitaOrganizador = dados.perfil === "organizador";
  const nomeEntidade = limpar(dados.nomeEntidade);
  const tipo = limpar(dados.tipo);
  const erros: ErroCampo[] = [];

  erros.push(...removerNulos([validarNome(nome), validarEmail(email)]));

  if (!curso) erros.push({ campo: "curso", mensagem: "Selecione o curso." });
  else if (curso.length > LIMITE_CURSO)
    erros.push({ campo: "curso", mensagem: `O curso deve ter no máximo ${LIMITE_CURSO} caracteres.` });

  if (curso === "outro") {
    if (!outroCurso)
      erros.push({ campo: "outroCurso", mensagem: "Informe o curso." });
    else if (outroCurso.length > LIMITE_CURSO)
      erros.push({ campo: "outroCurso", mensagem: `O curso deve ter no máximo ${LIMITE_CURSO} caracteres.` });
  }

  erros.push(
  ...removerNulos([
    validarSenha(senha),
    validarConfirmacaoSenha(senha, senhaConfirmada),
  ])
);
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

  const senhaHash = await gerarHashSenha(senha);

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
    if (violouUnicidade(erro)) {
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

  const senhaCorreta = await senhaConfere(senha, registro.senha_hash);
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