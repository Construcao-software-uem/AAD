import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getIronSession, type SessionOptions } from "iron-session";
import { consultar } from "@/lib/db";
import { connection } from "next/server";
import type { PerfilUsuario, Usuario } from "@/types/usuario";

// O cookie guarda só o id do usuário (criptografado). Perfil e status são
// lidos do banco a cada verificação, então mudanças valem imediatamente.
interface DadosSessao {
  usuarioId?: number;
}

const TRINTA_DIAS = 60 * 60 * 24 * 30;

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

export async function iniciarSessao(usuarioId: number, manterConectado: boolean) {
  const sessao = await abrirSessao(manterConectado);
  sessao.usuarioId = usuarioId;
  await sessao.save();
}

export async function encerrarSessao() {
  const sessao = await abrirSessao();
  sessao.destroy();
}

// Retorna o usuário logado (dados atuais do banco) ou null.
export async function obterUsuarioLogado(): Promise<Usuario | null> {
  const sessao = await abrirSessao();
  if (!sessao.usuarioId) return null;

  const { rows } = await consultar<Usuario & { status: string }>(
    "SELECT id, nome, email, curso, perfil, status FROM usuario WHERE id = $1",
    [sessao.usuarioId]
  );

  const registro = rows[0];
  if (!registro || registro.status !== "ativo") return null;

  return {
    id: registro.id,
    nome: registro.nome,
    email: registro.email,
    curso: registro.curso,
    perfil: registro.perfil,
  };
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
