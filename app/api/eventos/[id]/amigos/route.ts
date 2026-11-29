import { lerIdEvento, respostaIdInvalido } from "@/lib/api-eventos";
import { transacao } from "@/lib/db";
import { responderErro } from "@/lib/respostas-http";
import { verificarAcesso } from "@/lib/sessao";
import { listarAmigos } from "@/services/amizades";
import { listarIdsEventosFavoritos } from "@/services/favoritos";
import { listarInscritosConfirmados } from "@/services/inscricoes";
import { AmigoNoEvento } from "@/types/amizade";

type Contexto = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Contexto) {
  const acesso = await verificarAcesso(["comum"]);
  if (!acesso.ok) return acesso.resposta;

  try {
    const usuarios = await listarAmigos(acesso.usuario.id);

    const eventoId = lerIdEvento((await params).id);
    if (eventoId === null) return respostaIdInvalido();

    let inscritos: number[];
    await transacao(async cliente => {
      inscritos = await listarInscritosConfirmados(cliente, eventoId); // TODO - Se necessário, usar função listarInscritos da branch de estatísticas
    });

    const interessados = usuarios
      .flatMap(usuario => usuario.id)
      .filter(async usuario =>
        (await listarIdsEventosFavoritos(usuario))
          .includes(eventoId)
      );

    const resultado: AmigoNoEvento[] = usuarios
      .filter(usuario => inscritos.includes(usuario.id) || interessados.includes(usuario.id))
      .map<AmigoNoEvento>(usuario => ({
        id: usuario.id,
        nome: usuario.nome,
        fotoPerfil: usuario.fotoPerfil,
        cursos: usuario.cursos,
        participacao: inscritos.includes(usuario.id) ? "inscrito" : "interessado",
      }));

    return Response.json({ amigos: resultado }, { headers: { "Cache-Control": "no-store" } });
  } catch (erro) {
    return responderErro(erro, "listar amigos no evento");
  }
}
