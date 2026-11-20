import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export const gerarHashSenha = (senha: string): Promise<string> =>
  bcrypt.hash(senha, SALT_ROUNDS);

export const senhaConfere = (senha: string, hash: string): Promise<boolean> =>
  bcrypt.compare(senha, hash);