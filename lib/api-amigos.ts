import type {
  AmigoNoEvento,
  PerfilUsuarioPublico,
  PrivacidadeAmizades,
  SolicitacoesAmizade,
  UsuarioComRelacao,
  UsuarioResumo,
} from "@/types/amizade";

const MENSAGEM_FALHA = "Não foi possível concluir a ação. Tente novamente.";

type RespostaMensagem = { mensagem: string };

async function requisitar<T>(url: string, init?: RequestInit): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(url, init);
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Tente novamente.");
  }

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) throw new Error(corpo?.mensagem ?? MENSAGEM_FALHA);
  return corpo as T;
}

const enviarJson = (method: string, corpo: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(corpo),
});

export const listarAmigos = () =>
  requisitar<{ amigos: UsuarioResumo[] }>("/api/amigos").then((r) => r.amigos);

export const removerAmizade = (amigoId: number) =>
  requisitar<RespostaMensagem>(`/api/amigos/${amigoId}`, { method: "DELETE" });

export const listarSolicitacoes = () =>
  requisitar<SolicitacoesAmizade>("/api/amigos/solicitacoes");

export const enviarSolicitacao = (usuarioId: number) =>
  requisitar<RespostaMensagem>("/api/amigos/solicitacoes", enviarJson("POST", { usuarioId }));

export const responderSolicitacao = (solicitacaoId: number, acao: "aceitar" | "recusar") =>
  requisitar<RespostaMensagem>(
    `/api/amigos/solicitacoes/${solicitacaoId}`,
    enviarJson("PATCH", { acao })
  );

export const cancelarSolicitacao = (solicitacaoId: number) =>
  requisitar<RespostaMensagem>(`/api/amigos/solicitacoes/${solicitacaoId}`, { method: "DELETE" });

export const buscarUsuarios = (busca: string) =>
  requisitar<{ usuarios: UsuarioComRelacao[] }>(
    `/api/usuarios?${new URLSearchParams({ busca })}`
  ).then((r) => r.usuarios);

export const buscarPerfilUsuario = (usuarioId: number) =>
  requisitar<{ usuario: PerfilUsuarioPublico }>(`/api/usuarios/${usuarioId}`).then(
    (r) => r.usuario
  );

export const listarAmigosNoEvento = (eventoId: number) =>
  requisitar<{ amigos: AmigoNoEvento[] }>(`/api/eventos/${eventoId}/amigos`).then(
    (r) => r.amigos
  );

export const compartilharEvento = (eventoId: number, amigosIds: number[]) =>
  requisitar<RespostaMensagem>(
    `/api/eventos/${eventoId}/compartilhar`,
    enviarJson("POST", { amigosIds })
  );

export const buscarPrivacidade = () =>
  requisitar<{ privacidade: PrivacidadeAmizades }>("/api/perfil/privacidade").then(
    (r) => r.privacidade
  );

export const salvarPrivacidade = (privacidade: PrivacidadeAmizades) =>
  requisitar<RespostaMensagem>("/api/perfil/privacidade", enviarJson("PUT", privacidade));
