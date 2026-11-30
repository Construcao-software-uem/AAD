"use client";

import { useEffect, useState } from "react";
import AcoesAmizade from "@/components/amigos/AcoesAmizade";
import EstadoLista from "@/components/amigos/EstadoLista";
import LinhaUsuario from "@/components/amigos/LinhaUsuario";
import { SELO } from "@/components/amigos/estilos";
import { buscarUsuarios } from "@/lib/api-amigos";
import type { UsuarioComRelacao } from "@/types/amizade";

const MINIMO_CARACTERES = 2;

type Resultado =
  | { situacao: "ocioso" }
  | { situacao: "carregando" }
  | { situacao: "erro"; mensagem: string }
  | { situacao: "pronto"; usuarios: UsuarioComRelacao[] };

type BuscaUsuariosProps = {
  onConcluido: (mensagem: string) => void;
  onErro: (mensagem: string) => void;
};

export default function BuscaUsuarios({ onConcluido, onErro }: BuscaUsuariosProps) {
  const [busca, setBusca] = useState("");
  const [versao, setVersao] = useState(0);
  const [resultado, setResultado] = useState<Resultado>({ situacao: "ocioso" });
  const termo = busca.trim();

  useEffect(() => {
    if (termo.length < MINIMO_CARACTERES) return;

    let ativo = true;
    const timer = window.setTimeout(() => {
      setResultado({ situacao: "carregando" });
      buscarUsuarios(termo)
        .then((usuarios) => ativo && setResultado({ situacao: "pronto", usuarios }))
        .catch((erro: Error) => ativo && setResultado({ situacao: "erro", mensagem: erro.message }));
    }, 300);

    return () => {
      ativo = false;
      window.clearTimeout(timer);
    };
  }, [termo, versao]);

  const recarregar = () => setVersao((atual) => atual + 1);

  return (
    <div className="space-y-2 py-4">
      <label className="grid gap-1 text-sm font-medium">
        Buscar usuários
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Digite o nome de um colega"
          className="rounded-lg border border-border-default bg-surface px-3 py-2 text-sm font-normal"
        />
      </label>

      {termo.length < MINIMO_CARACTERES ? (
        <EstadoLista tipo="vazio" mensagem={`Digite pelo menos ${MINIMO_CARACTERES} letras para buscar.`} />
      ) : resultado.situacao === "carregando" || resultado.situacao === "ocioso" ? (
        <EstadoLista tipo="carregando" />
      ) : resultado.situacao === "erro" ? (
        <EstadoLista tipo="erro" mensagem={resultado.mensagem} onTentarNovamente={recarregar} />
      ) : resultado.usuarios.length === 0 ? (
        <EstadoLista tipo="vazio" mensagem="Nenhum usuário encontrado" />
      ) : (
        <ul className="divide-y divide-gray-200">
          {resultado.usuarios.map((usuario) => (
            <LinhaUsuario key={usuario.id} usuario={usuario}>
              {usuario.relacao === "amigos" ? (
                <span className={`${SELO} bg-green-100 text-green-800`}>Amigos</span>
              ) : (
                <AcoesAmizade
                  usuarioId={usuario.id}
                  nome={usuario.nome}
                  relacao={usuario.relacao}
                  solicitacaoId={usuario.solicitacaoId}
                  onConcluido={(mensagem) => {
                    onConcluido(mensagem);
                    recarregar();
                  }}
                  onErro={onErro}
                />
              )}
            </LinhaUsuario>
          ))}
        </ul>
      )}
    </div>
  );
}
