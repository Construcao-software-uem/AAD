import { lerFormulario } from "@/lib/requisicao";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { atualizarPerfil } from "@/services/perfil";
import { lerSenha, limpar } from "@/services/validacao-usuario";
import type { AlteracoesPerfil } from "@/types/perfil";

export async function PUT(request: Request) {
  const acesso = await verificarAcesso();
  if (!acesso.ok) return acesso.resposta;

  const formulario = await lerFormulario(request);
  if (!formulario) {
    return corpoInvalido(
      "O corpo da requisição deve ser um formulário (multipart/form-data)."
    );
  }

  try {
    const perfil = await atualizarPerfil(
      acesso.usuario.id,
      lerAlteracoes(formulario)
    );
    return Response.json({ mensagem: "Perfil atualizado com sucesso!", perfil });
  } catch (erro) {
    return responderErro(erro, "atualizar perfil");
  }
}

function lerAlteracoes(formulario: FormData): AlteracoesPerfil {
  return {
    nome: limpar(formulario.get("nome")),
    email: limpar(formulario.get("email")),
    cursos: formulario.getAll("cursos"),
    interesses: formulario.getAll("interesses").map(Number),
    foto: formulario.get("foto"),
    senhaAtual: lerSenha(formulario.get("senhaAtual")),
    novaSenha: lerSenha(formulario.get("novaSenha")),
    novaSenhaConfirmada: lerSenha(formulario.get("novaSenhaConfirmada")),
  };
}