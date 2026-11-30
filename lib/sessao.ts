import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getIronSession, type SessionOptions } from "iron-session";
import { consultar } from "@/lib/db";
import type { PerfilUsuario, Usuario } from "@/types/usuario";

interface DadosSessao {
  usuarioId?: number;
  chave?: string;
  manterConectado?: boolean;
  expiraEm?: number;
}

interface DadosAtividade {
  chave?: string;
  expiraEm?: number;
}

const TRINTA_DIAS = 60 * 60 * 24 * 30;
const INATIVIDADE = 2 * 60 * 60 * 1000;

function opcoesSessao(manterConectado: boolean): SessionOptions {
  const senha = process.env.SESSION_SECRET;
  if (!senha || senha.length < 32) {
    throw new Error(
      "SESSION_SECRET não definida (mínimo 32 caracteres). Crie no .env.local"
    );
  }

  return {
    password: senha,
    cookieName: "aad_sessao",
    ttl: TRINTA_DIAS,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      // Sem "manter conectado", o cookie some quando o navegador fecha.
      ...(manterConectado ? {} : { maxAge: undefined }),
    },
  };
}

async function abrirSessao(manterConectado = true) {
  await connection();
  return getIronSession<DadosSessao>(await cookies(), opcoesSessao(manterConectado));
}

async function abrirAtividade(manterConectado = true) {
  // renovar a atividade em outro cookie evita recriar a sessao apos o logout
  return getIronSession<DadosAtividade>(await cookies(), {
    ...opcoesSessao(manterConectado),
    cookieName: "aad_atividade",
  });
}

export async function iniciarSessao(usuarioId: number, manterConectado: boolean) {
  const sessao = await abrirSessao(manterConectado);
  const atividade = await abrirAtividade(manterConectado);
  const agora = Date.now();
  sessao.usuarioId = usuarioId;
  sessao.chave = randomUUID();
  sessao.manterConectado = manterConectado;
  sessao.expiraEm = agora + TRINTA_DIAS * 1000;
  atividade.chave = sessao.chave;
  atividade.expiraEm = agora + INATIVIDADE;
  await atividade.save();
  await sessao.save();
}

export async function encerrarSessao() {
  const sessao = await abrirSessao();
  sessao.destroy();
  const atividade = await abrirAtividade();
  atividade.destroy();
}

export async function consultarSessao(renovar = false) {
  const sessao = await abrirSessao();
  if (!sessao.usuarioId || !sessao.chave || !sessao.expiraEm) return null;

  const atividade = await abrirAtividade(sessao.manterConectado);
  if (atividade.chave !== sessao.chave || !atividade.expiraEm) return null;
  const expiraEm = Math.min(sessao.expiraEm, atividade.expiraEm);
  if (expiraEm <= Date.now()) return null;

  const { rows } = await consultar<Usuario & { status: string }>(
    "SELECT id, nome, email, perfil, status FROM usuario WHERE id = $1",
    [sessao.usuarioId]
  );

  const registro = rows[0];
  const agora = Date.now();
  if (!registro || registro.status !== "ativo" || expiraEm <= agora) return null;

  const usuario: Usuario = {
    id: registro.id,
    nome: registro.nome,
    email: registro.email,
    perfil: registro.perfil,
  };
  if (renovar) {
    atividade.expiraEm = Math.min(sessao.expiraEm, agora + INATIVIDADE);
    await atividade.save();
    return { usuario, expiraEm: atividade.expiraEm };
  }
  return { usuario, expiraEm };
}

export async function obterUsuarioLogado(): Promise<Usuario | null> {
  return (await consultarSessao())?.usuario ?? null;
}

type ResultadoAcesso =
  | { ok: true; usuario: Usuario }
  | { ok: false; resposta: Response };

// Para rotas de API: 401 se não estiver logado, 403 se o perfil não for permitido.
// Uso: const acesso = await verificarAcesso(["administrador"]);
//      if (!acesso.ok) return acesso.resposta;
export async function verificarAcesso(
  perfisPermitidos?: PerfilUsuario[]
): Promise<ResultadoAcesso> {
  const usuario = await obterUsuarioLogado();

  if (!usuario) {
    return {
      ok: false,
      resposta: Response.json(
        { titulo: "Não autenticado", mensagem: "Faça login para continuar." },
        { status: 401 }
      ),
    };
  }

  if (perfisPermitidos && !perfisPermitidos.includes(usuario.perfil)) {
    return {
      ok: false,
      resposta: Response.json(
        { titulo: "Acesso negado", mensagem: "Você não tem permissão para esta ação." },
        { status: 403 }
      ),
    };
  }

  return { ok: true, usuario };
}

// Para páginas: sem login vai pro /login; perfil não permitido vai pro /inicio.
export async function exigirPagina(
  perfisPermitidos?: PerfilUsuario[]
): Promise<Usuario> {
  await connection();
  const usuario = await obterUsuarioLogado();
  if (!usuario) redirect("/login");

  if (perfisPermitidos && !perfisPermitidos.includes(usuario.perfil)) {
    redirect("/inicio");
  }

  return usuario;
}
