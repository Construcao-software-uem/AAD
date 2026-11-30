"use client";

import { useCallback, useState } from "react";
import AcoesAmizade from "@/components/amigos/AcoesAmizade";
import EstadoLista from "@/components/amigos/EstadoLista";
import { useRequisicao } from "@/components/amigos/useRequisicao";
import AvatarPerfil from "@/components/perfil/AvatarPerfil";
import CampoPerfil from "@/components/perfil/CampoPerfil";
import Aviso from "@/components/ui/Aviso";
import { buscarPerfilUsuario } from "@/lib/api-amigos";

type Retorno = { tipo: "sucesso" | "erro"; mensagem: string };

export default function PerfilUsuario({ usuarioId }: { usuarioId: number }) {
  const carregar = useCallback(() => buscarPerfilUsuario(usuarioId), [usuarioId]);
  const { estado, recarregar } = useRequisicao(carregar);
  const [retorno, setRetorno] = useState<Retorno | null>(null);

  if (estado.situacao !== "pronto") {
    return (
      <div className="rounded-xl bg-white p-8 shadow">
        {estado.situacao === "carregando" ? (
          <EstadoLista tipo="carregando" />
        ) : (
          <EstadoLista tipo="erro" mensagem={estado.mensagem} onTentarNovamente={recarregar} />
        )}
      </div>
    );
  }

  const perfil = estado.dados;

  return (
    <div className="rounded-xl bg-white p-8 shadow">
      {retorno && (
        <Aviso
          tipo={retorno.tipo}
          titulo={retorno.tipo === "sucesso" ? "Pronto" : "Ação não realizada"}
          mensagem={retorno.mensagem}
          fixo
          onFechar={() => setRetorno(null)}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-6">
          <AvatarPerfil nome={perfil.nome} fotoPerfil={perfil.fotoPerfil} />
          <p className="text-2xl font-semibold wrap-anywhere">{perfil.nome}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <AcoesAmizade
            usuarioId={perfil.id}
            nome={perfil.nome}
            relacao={perfil.relacao}
            solicitacaoId={perfil.solicitacaoId}
            onConcluido={(mensagem) => {
              setRetorno({ tipo: "sucesso", mensagem });
              recarregar();
            }}
            onErro={(mensagem) => setRetorno({ tipo: "erro", mensagem })}
          />
        </div>
      </div>

      <dl className="mt-8 space-y-6">
        <CampoPerfil rotulo={perfil.cursos.length > 1 ? "Cursos" : "Curso"}>
          {perfil.cursos.join(", ") || "Não informado"}
        </CampoPerfil>
        <CampoPerfil rotulo="Interesses">
          {perfil.interesses.length === 0 ? (
            <span className="text-text-muted">Nenhum interesse selecionado.</span>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {perfil.interesses.map((interesse) => (
                <li key={interesse} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-primary">
                  {interesse}
                </li>
              ))}
            </ul>
          )}
        </CampoPerfil>
      </dl>
    </div>
  );
}
