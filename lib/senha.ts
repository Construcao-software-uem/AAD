import type { ErroCampo } from "@/types/usuario";

export const SENHA_MINIMA = 8;
export const SENHA_MAXIMA = 72;

export function validarSenha(senha: string, senhaConfirmada: string): ErroCampo[] {
  const erros: ErroCampo[] = [];

  if (!senha) {
    erros.push({ campo: "senha", mensagem: "Informe a senha." });
  } else if (senha.length < SENHA_MINIMA) {
    erros.push({
      campo: "senha",
      mensagem: `A senha deve ter no mínimo ${SENHA_MINIMA} caracteres.`,
    });
  } else if (senha.length > SENHA_MAXIMA) {
    erros.push({
      campo: "senha",
      mensagem: `A senha deve ter no máximo ${SENHA_MAXIMA} caracteres.`,
    });
  }

  if (!senhaConfirmada) {
    erros.push({ campo: "senhaConfirmada", mensagem: "Confirme a senha." });
  } else if (senha && senha !== senhaConfirmada) {
    erros.push({ campo: "senhaConfirmada", mensagem: "As senhas não conferem." });
  }

  return erros;
}
