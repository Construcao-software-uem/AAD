"use client";

import { useState } from "react";
import AcoesAmizade from "@/components/amigos/AcoesAmizade";
import EstadoLista from "@/components/amigos/EstadoLista";
import LinhaUsuario from "@/components/amigos/LinhaUsuario";
import { useRequisicao } from "@/components/amigos/useRequisicao";
import Aviso from "@/components/ui/Aviso";
import { listarAmigos, listarSolicitacoes } from "@/lib/api-amigos";
import BuscaUsuarios from "./busca-usuarios";

type Aba = "amigos" | "solicitacoes" | "adicionar";
type Retorno = { tipo: "sucesso" | "erro"; mensagem: string };

export default function PainelAmigos() {
  const [aba, setAba] = useState<Aba>("amigos");
  const [retorno, setRetorno] = useState<Retorno | null>(null);
  const amigos = useRequisicao(listarAmigos);
  const solicitacoes = useRequisicao(listarSolicitacoes);

  const recebidas = solicitacoes.estado.situacao === "pronto" ? solicitacoes.estado.dados.recebidas.length : 0;
  const totalAmigos = amigos.estado.situacao === "pronto" ? ` (${amigos.estado.dados.length})` : "";

  const abas: { valor: Aba; rotulo: string; contador?: number }[] = [
    { valor: "amigos", rotulo: `Amigos${totalAmigos}` },
    { valor: "solicitacoes", rotulo: "Solicitações", contador: recebidas },
    { valor: "adicionar", rotulo: "Adicionar amigos" },
  ];

  function aoConcluir(mensagem: string) {
    setRetorno({ tipo: "sucesso", mensagem });
    amigos.recarregar();
    solicitacoes.recarregar();
  }

  const acoes = {
    onConcluido: aoConcluir,
    onErro: (mensagem: string) => setRetorno({ tipo: "erro", mensagem }),
  };

  return (
    <div className="space-y-4">
      {retorno && (
        <Aviso
          tipo={retorno.tipo}
          titulo={retorno.tipo === "sucesso" ? "Pronto" : "Ação não realizada"}
          mensagem={retorno.mensagem}
          fixo
          onFechar={() => setRetorno(null)}
        />
      )}

      <div role="tablist" aria-label="Seções de amigos" className="flex flex-wrap gap-2">
        {abas.map(({ valor, rotulo, contador }) => (
          <button
            key={valor}
            type="button"
            role="tab"
            aria-selected={aba === valor}
            onClick={() => setAba(valor)}
            className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-1 text-sm font-medium transition ${
              aba === valor ? "bg-primary text-white" : "bg-white text-gray-700 hover:bg-blue-50"
            }`}
          >
            {rotulo}
            {contador ? (
              <span aria-label={`${contador} pendentes`} className="rounded-full bg-red-600 px-2 text-xs text-white">
                {contador}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <section role="tabpanel" className="rounded-xl bg-white px-6 py-2 shadow">
        {aba === "amigos" &&
          (amigos.estado.situacao === "carregando" ? (
            <EstadoLista tipo="carregando" />
          ) : amigos.estado.situacao === "erro" ? (
            <EstadoLista tipo="erro" mensagem={amigos.estado.mensagem} onTentarNovamente={amigos.recarregar} />
          ) : amigos.estado.dados.length === 0 ? (
            <EstadoLista tipo="vazio" mensagem="Você ainda não tem amigos. Use “Adicionar amigos” para encontrar colegas." />
          ) : (
            <ul className="divide-y divide-gray-200">
              {amigos.estado.dados.map((amigo) => (
                <LinhaUsuario key={amigo.id} usuario={amigo}>
                  <AcoesAmizade usuarioId={amigo.id} nome={amigo.nome} relacao="amigos" solicitacaoId={null} {...acoes} />
                </LinhaUsuario>
              ))}
            </ul>
          ))}

        {aba === "solicitacoes" &&
          (solicitacoes.estado.situacao === "carregando" ? (
            <EstadoLista tipo="carregando" />
          ) : solicitacoes.estado.situacao === "erro" ? (
            <EstadoLista tipo="erro" mensagem={solicitacoes.estado.mensagem} onTentarNovamente={solicitacoes.recarregar} />
          ) : (
            <div className="space-y-4 py-4">
              {(["recebidas", "enviadas"] as const).map((grupo) => {
                const lista = solicitacoes.estado.situacao === "pronto" ? solicitacoes.estado.dados[grupo] : [];
                return (
                  <div key={grupo}>
                    <h2 className="text-lg font-semibold">{grupo === "recebidas" ? "Recebidas" : "Enviadas"}</h2>
                    {lista.length === 0 ? (
                      <EstadoLista
                        tipo="vazio"
                        mensagem={grupo === "recebidas" ? "Nenhuma solicitação recebida." : "Nenhuma solicitação enviada."}
                      />
                    ) : (
                      <ul className="divide-y divide-gray-200">
                        {lista.map((solicitacao) => (
                          <LinhaUsuario
                            key={solicitacao.id}
                            usuario={solicitacao.usuario}
                            detalhe={grupo === "recebidas" ? "Quer ser seu amigo" : "Aguardando resposta"}
                          >
                            <AcoesAmizade
                              usuarioId={solicitacao.usuario.id}
                              nome={solicitacao.usuario.nome}
                              relacao={grupo === "recebidas" ? "recebida" : "enviada"}
                              solicitacaoId={solicitacao.id}
                              {...acoes}
                            />
                          </LinhaUsuario>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

        {aba === "adicionar" && <BuscaUsuarios {...acoes} />}
      </section>
    </div>
  );
}
