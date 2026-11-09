import { randomUUID } from "node:crypto";
import { mkdir, open, readFile, unlink } from "node:fs/promises";
import { join } from "node:path";

export const LIMITE_CAPA = 5 * 1024 * 1024;
const PASTA_CAPAS = join(process.cwd(), "uploads", "capas");
const TIPOS = { jpg: "image/jpeg", png: "image/png" } as const;

export async function validarCapa(arquivo: unknown) {
  if (!(arquivo instanceof File) || arquivo.size === 0) {
    return { erro: "Envie uma imagem de capa." } as const;
  }
  if (arquivo.size > LIMITE_CAPA) {
    return { erro: "A imagem de capa deve ter até 5 MB." } as const;
  }

  const dados = Buffer.from(await arquivo.arrayBuffer());
  let extensao: keyof typeof TIPOS | undefined;
  if (dados.length > 8 && dados.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) {
    extensao = "png";
  } else if (dados.length > 4 && dados.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) {
    extensao = "jpg";
  }

  if (!extensao || arquivo.type !== TIPOS[extensao]) {
    return { erro: "Envie uma imagem JPEG ou PNG válida." } as const;
  }
  return { dados, extensao } as const;
}

export async function salvarCapa(capa: { dados: Buffer; extensao: keyof typeof TIPOS }) {
  const nome = `${randomUUID()}.${capa.extensao}`;
  const caminho = join(PASTA_CAPAS, nome);
  await mkdir(PASTA_CAPAS, { recursive: true });
  const arquivo = await open(caminho, "wx");
  try {
    await arquivo.writeFile(capa.dados);
  } catch (erro) {
    await arquivo.close();
    await unlink(caminho);
    throw erro;
  }
  await arquivo.close();
  return nome;
}

export function removerCapa(nome: string) {
  return unlink(join(PASTA_CAPAS, nome));
}

export async function lerCapa(nome: string) {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png)$/.test(nome)) {
    return null;
  }

  const extensao = nome.slice(nome.lastIndexOf(".") + 1) as keyof typeof TIPOS;
  try {
    return { dados: await readFile(join(PASTA_CAPAS, nome)), tipo: TIPOS[extensao] };
  } catch (erro) {
    if ((erro as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw erro;
  }
}
