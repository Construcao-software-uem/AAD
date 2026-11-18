import { lerCorpoObjeto } from "@/lib/requisicao";
import { corpoInvalido, responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { atualizarNomeEmail } from "@/services/perfil";
import type { DadosNomeEmail } from "@/types/perfil";

export async function PUT(request: Request) {
  const acesso = await verificarAcesso();
  if (!acesso.ok) return acesso.resposta;

  const corpo = await lerCorpoObjeto(request);
  if (!corpo) return corpoInvalido();

  try {
    const perfil = await atualizarNomeEmail(
      acesso.usuario.id,
      corpo as unknown as DadosNomeEmail
    );
    return Response.json({ mensagem: "Perfil atualizado com sucesso!", perfil });
  } catch (erro) {
    return responderErro(erro, "atualizar perfil");
  }
}