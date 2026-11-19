import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { TipoImagem } from "@/lib/imagem";

const URL_BASE_FOTOS = "/uploads/perfil";
const PASTA_FOTOS = path.join(process.cwd(), "public", URL_BASE_FOTOS);

export async function salvarFotoPerfil(
  idUsuario: number,
  conteudo: Buffer,
  tipo: TipoImagem
): Promise<string> {
  const nomeArquivo = `${idUsuario}-${randomUUID()}.${tipo}`;

  await mkdir(PASTA_FOTOS, { recursive: true });
  await writeFile(path.join(PASTA_FOTOS, nomeArquivo), conteudo);

  return `${URL_BASE_FOTOS}/${nomeArquivo}`;
}

export async function removerFotoPerfil(urlPublica: string | null) {
  if (!urlPublica?.startsWith(`${URL_BASE_FOTOS}/`)) return;

  const caminho = path.join(PASTA_FOTOS, path.basename(urlPublica));
  await unlink(caminho).catch((erro: NodeJS.ErrnoException) => {
    if (erro.code !== "ENOENT") throw erro;
  });
}