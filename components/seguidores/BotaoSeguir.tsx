"use client";
 
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Aviso from "@/components/ui/Aviso";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
 
type BotaoSeguirProps = {
  organizadorId: number;
  organizadorNome: string;
  seguindoInicial: boolean;
  autenticado: boolean;
  // "claro" para fundos escuros (banner azul), "escuro" para fundos claros.
  variante?: "claro" | "escuro";
};
 
const ESTILOS = {
  claro: {
    seguir: "bg-white text-[#05479A] hover:brightness-90",
    seguindo: "border border-white bg-transparent text-white hover:bg-white/10",
  },
  escuro: {
    seguir: "bg-[#05479A] text-white hover:opacity-90",
    seguindo: "border border-[#05479A] bg-white text-[#05479A] hover:bg-blue-50",
  },
};
 
export default function BotaoSeguir({
  organizadorId,
  organizadorNome,
  seguindoInicial,
  autenticado,
  variante = "escuro",
}: BotaoSeguirProps) {
  const router = useRouter();
 
  const [seguindo, setSeguindo] = useState(seguindoInicial);
  const [enviando, setEnviando] = useState(false);
  const [popupLogin, setPopupLogin] = useState(false);
  const [feedback, setFeedback] = useState<{
    titulo: string;
    mensagem: string;
    sucesso: boolean;
  } | null>(null);
 
  // Mensagem de sucesso some sozinha; a de erro fica até ser fechada.
  useEffect(() => {
    if (!feedback?.sucesso) return;
 
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);
 
  async function alternar() {
    if (enviando) return;
 
    if (!autenticado) {
      setPopupLogin(true);
      return;
    }
 
    setEnviando(true);
    setFeedback(null);
 
    try {
      const resposta = await fetch(
        `/api/organizadores/${organizadorId}/seguir`,
        { method: seguindo ? "DELETE" : "POST" }
      );
 
      const dados = await resposta.json().catch(() => ({}));
 
      // Mostra a mensagem que a própria API devolve.
      setFeedback({
        titulo: dados.titulo ?? (resposta.ok ? "Tudo certo" : "Falha na ação"),
        mensagem:
          dados.mensagem ??
          "Não foi possível concluir a ação. Tente novamente.",
        sucesso: resposta.ok,
      });
 
      if (resposta.ok) {
        setSeguindo(!seguindo);
        router.refresh();
      } else if (dados.codigo === "JA_SEGUE") {
        // O vínculo já existia: só sincroniza o botão com o servidor.
        setSeguindo(true);
        router.refresh();
      } else if (dados.codigo === "NAO_SEGUE") {
        setSeguindo(false);
        router.refresh();
      }
    } catch {
      setFeedback({
        titulo: "Falha na ação",
        mensagem: "Não foi possível concluir a ação. Tente novamente.",
        sucesso: false,
      });
    } finally {
      setEnviando(false);
    }
  }
 
  const estilo = seguindo ? ESTILOS[variante].seguindo : ESTILOS[variante].seguir;
 
  return (
    <>
      <button
        type="button"
        onClick={alternar}
        disabled={enviando}
        aria-pressed={seguindo}
        aria-label={
          seguindo
            ? `Deixar de seguir ${organizadorNome}`
            : `Seguir ${organizadorNome}`
        }
        className={`rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${estilo} ${
          enviando ? "" : "cursor-pointer"
        }`}
      >
        {enviando ? "Aguarde..." : seguindo ? "Seguindo" : "Seguir"}
      </button>
 
      {feedback && (
        <Aviso
          tipo={feedback.sucesso ? "sucesso" : "erro"}
          titulo={feedback.titulo}
          mensagem={feedback.mensagem}
          onFechar={() => setFeedback(null)}
          fixo
        />
      )}
 
      <PopupConfirmacao
        aberto={popupLogin}
        titulo="Seguir perfil"
        mensagem="Você precisa estar logado para seguir organizadores e professores."
        textoConfirmar="Fazer login"
        onConfirmar={() => router.push("/login")}
        onCancelar={() => setPopupLogin(false)}
      />
    </>
  );
}
 