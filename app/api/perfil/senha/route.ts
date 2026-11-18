import { lerCorpoObjeto } from "@/lib/requisicao";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { alterarSenha } from "@/services/perfil";
import type { DadosAlteracaoSenha } from "@/types/perfil";

export async function PUT(request: Request) {
  const acesso = await verificarAcesso();
  if (!acesso.ok) return acesso.resposta;

  const corpo = await lerCorpoObjeto(request);
  if (!corpo) return corpoInvalido();

  try {
    await alterarSenha(
      acesso.usuario.id,
      corpo as unknown as DadosAlteracaoSenha
    );
    return Response.json({ mensagem: "Senha alterada com sucesso!" });
  } catch (erro) {
    return responderErro(erro, "alterar senha");
  }
}