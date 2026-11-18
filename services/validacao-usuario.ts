import type { ErroCampo } from "@/types/usuario";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITE_NOME = 100;
const LIMITE_EMAIL = 255;
const SENHA_MINIMA = 8;
const SENHA_MAXIMA = 72;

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