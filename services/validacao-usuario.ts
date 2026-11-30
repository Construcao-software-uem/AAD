import type { ErroCampo } from "@/types/usuario";
import { LIMITE_NOME_CURSO } from "@/lib/cursos";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITE_NOME = 100;
const LIMITE_EMAIL = 255;
export const SENHA_MINIMA = 8;
export const SENHA_MAXIMA = 72;
const MAXIMO_CURSOS = 10;

export class ErroValidacao extends Error {
  readonly campos: ErroCampo[];
  constructor(campos: ErroCampo[]) {
    super("Erro de validação.");
    this.name = "ErroValidacao";
    this.campos = campos;
  }
}

export const limpar = (valor: unknown): string =>
  typeof valor === "string" ? valor.trim() : "";

export function validarNome(nome: string): ErroCampo | null {
  if (!nome) return { campo: "nome", mensagem: "Informe o nome." };
  if (nome.length > LIMITE_NOME) {
    return {
      campo: "nome",
      mensagem: `O nome deve ter no máximo ${LIMITE_NOME} caracteres.`,
    };
  }
  return null;
}

export function validarEmail(email: string): ErroCampo | null {
  if (!email) return { campo: "email", mensagem: "Informe o e-mail." };
  if (!EMAIL_REGEX.test(email)) {
    return { campo: "email", mensagem: "E-mail inválido." };
  }
  if (email.length > LIMITE_EMAIL) {
    return {
      campo: "email",
      mensagem: `O e-mail deve ter no máximo ${LIMITE_EMAIL} caracteres.`,
    };
  }
  return null;
}

export function removerNulos(erros: (ErroCampo | null)[]): ErroCampo[] {
  return erros.filter((erro): erro is ErroCampo => erro !== null);
}
export const lerSenha = (valor: unknown): string =>
  typeof valor === "string" ? valor : "";

export function validarSenha(
  senha: string,
  campo = "senha"
): ErroCampo | null {
  if (!senha) return { campo, mensagem: "Informe a senha." };
  if (senha.length < SENHA_MINIMA) {
    return {
      campo,
      mensagem: `A senha deve ter no mínimo ${SENHA_MINIMA} caracteres.`,
    };
  }
  if (senha.length > SENHA_MAXIMA) {
    return {
      campo,
      mensagem: `A senha deve ter no máximo ${SENHA_MAXIMA} caracteres.`,
    };
  }
  return null;
}

export function validarConfirmacaoSenha(
  senha: string,
  confirmacao: string,
  campo = "senhaConfirmada"
): ErroCampo | null {
  if (!confirmacao) return { campo, mensagem: "Confirme a senha." };
  if (senha && senha !== confirmacao) {
    return { campo, mensagem: "As senhas não conferem." };
  }
  return null;
}

export function validarSenhaAtual(senhaAtual: string): ErroCampo | null {
  return senhaAtual
    ? null
    : { campo: "senhaAtual", mensagem: "Informe a senha atual." };
}

export function validarSenhaDiferenteDaAtual(
  senhaAtual: string,
  novaSenha: string
): ErroCampo | null {
  return senhaAtual && senhaAtual === novaSenha
    ? {
        campo: "novaSenha",
        mensagem: "A nova senha deve ser diferente da atual.",
      }
    : null;
}
export function lerCursos(valor: unknown): string[] {
  if (!Array.isArray(valor)) return [];
  const nomes = valor.map(limpar).filter(Boolean);
  return [...new Set(nomes)];
}

type OpcoesCursos = { multiplo: boolean };

export function validarCursos(
  cursos: string[],
  { multiplo }: OpcoesCursos
): ErroCampo | null {
  const erro = (mensagem: string): ErroCampo => ({ campo: "cursos", mensagem });

  if (cursos.length === 0) {
    return erro(multiplo ? "Selecione ao menos um curso." : "Selecione o curso.");
  }
  if (!multiplo && cursos.length > 1) return erro("Selecione apenas um curso.");
  if (cursos.length > MAXIMO_CURSOS) {
    return erro(`Selecione no máximo ${MAXIMO_CURSOS} cursos.`);
  }
  if (cursos.some((curso) => curso.length > LIMITE_NOME_CURSO)) {
    return erro(`Cada curso deve ter no máximo ${LIMITE_NOME_CURSO} caracteres.`);
  }
  return null;
}
