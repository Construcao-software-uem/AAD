"use client";

import type { DisponibilidadeInscricao } from "@/types/inscricao";
import { useState, useEffect } from "react";
import PopupConfirmacao from "@/components/ui/PopupConfirmacao";
import { useRouter } from "next/navigation";
import Aviso from "@/components/ui/Aviso";

type BotaoInscricaoProps = {
    disponibilidade: DisponibilidadeInscricao;
    autenticado: boolean;
};

export default function BotaoInscricao({
    disponibilidade,
    autenticado,
}: BotaoInscricaoProps) {
    const router = useRouter();

    const [popup, setPopup] = useState<
        "login" | "confirmacao" | "entrarFila" | "sairFila" | null
    >(null);
    const [enviando, setEnviando] = useState(false);
    const [inscricaoConfirmada, setInscricaoConfirmada] = useState(false);
    const [naFilaLocal, setNaFilaLocal] = useState<boolean | null>(null);

    const [feedback, setFeedback] = useState<{
        titulo?: string;
        mensagem: string;
        sucesso: boolean;
    } | null>(null);

    const posicaoFila = disponibilidade.posicaoListaEspera;
    const naFila = naFilaLocal ?? posicaoFila !== null;

    function aoClicar() {
        if (!autenticado) {
            setPopup("login");
        } else if (semVagas) {
            setPopup(naFila ? "sairFila" : "entrarFila");
        } else {
            setPopup("confirmacao");
        }
    }

    async function executar(acao: "inscrever" | "entrarFila" | "sairFila") {
        if (enviando) return;

        setEnviando(true);
        setFeedback(null);

        const rota = acao === "inscrever" ? "inscricao" : "lista-espera";
        const metodo = acao === "sairFila" ? "DELETE" : "POST";

        try {
            const resposta = await fetch(
                `/api/eventos/${disponibilidade.eventoId}/${rota}`,
                { method: metodo }
            );

            const dados = await resposta.json();

            setFeedback({
                titulo: dados.titulo,
                mensagem: dados.mensagem,
                sucesso: resposta.ok,
            });

            if (resposta.ok) {
                if (acao === "inscrever") setInscricaoConfirmada(true);
                if (acao === "entrarFila") setNaFilaLocal(true);
                if (acao === "sairFila") setNaFilaLocal(false);
            }

            router.refresh();
        } catch {
            setFeedback({
                mensagem: "Não foi possível concluir a ação. Tente novamente.",
                sucesso: false,
            });
        } finally {
            setPopup(null);
            setEnviando(false);
        }
    }

    const jaInscrito =
        disponibilidade.statusInscricao === "confirmada" ||
        inscricaoConfirmada;

    const semVagas = disponibilidade.vagasRestantes === 0;

    const eventoDisponivel =
        disponibilidade.statusEvento === "aprovado" &&
        !disponibilidade.encerrado;

    const desabilitado = jaInscrito || !eventoDisponivel || enviando;

    let textoBotao = "Inscrever-se";

    if (jaInscrito) {
        textoBotao = "Já inscrito";
    } else if (!eventoDisponivel) {
        textoBotao = "Indisponível";
    } else if (semVagas) {
        textoBotao = naFila ? "Sair da lista de espera" : "Entrar na lista de espera";
    } else if (enviando) {
        textoBotao = "Realizando inscrição...";
    }

    useEffect(() => {
        if (!feedback?.sucesso) return;

        const timer = setTimeout(() => {
            setFeedback(null);
        }, 4000);

        return () => clearTimeout(timer);
    }, [feedback]);

    return (
        <>
            <button
                type="button"
                disabled={desabilitado}
                onClick={aoClicar}
                className={`w-full rounded-lg px-6 py-3 font-semibold transition ${desabilitado
                    ? "cursor-not-allowed bg-gray-200 text-gray-500"
                    : "cursor-pointer bg-white text-[#05479A] hover:brightness-90"
                    }`}
            >
                {textoBotao}
            </button>

            {!jaInscrito && semVagas && naFila && posicaoFila !== null && (
                <p className="mt-2 text-sm font-medium">
                    Você está na posição {posicaoFila} da lista de espera.
                </p>
            )}

            {feedback && (
                <Aviso
                    tipo={feedback.sucesso ? "sucesso" : "erro"}
                    titulo={feedback.titulo ?? (feedback.sucesso
                        ? "Ação concluída"
                        : "Falha na operação")}
                    mensagem={feedback.mensagem}
                    onFechar={() => setFeedback(null)}
                    fixo
                />
            )}

            <PopupConfirmacao
                aberto={popup === "login"}
                titulo="Inscrição em evento"
                mensagem="Você precisa estar logado para se inscrever."
                textoConfirmar="Fazer login"
                onConfirmar={() => {
                    setPopup(null);
                    router.push("/login");
                }}
                onCancelar={() => setPopup(null)}
            />

            <PopupConfirmacao
                aberto={popup === "confirmacao"}
                titulo="Confirmar inscrição"
                mensagem="Deseja confirmar sua inscrição neste evento?"
                textoConfirmar={enviando ? "Confirmando..." : "Confirmar"}
                onConfirmar={() => executar("inscrever")}
                onCancelar={() => setPopup(null)}
            />

            <PopupConfirmacao
                aberto={popup === "entrarFila"}
                titulo="Lista de espera"
                mensagem="Este evento não tem vagas. Deseja entrar na lista de espera? Se uma vaga for liberada, sua inscrição será confirmada automaticamente."
                textoConfirmar={enviando ? "Entrando..." : "Entrar na lista"}
                onConfirmar={() => executar("entrarFila")}
                onCancelar={() => setPopup(null)}
            />

            <PopupConfirmacao
                aberto={popup === "sairFila"}
                titulo="Sair da lista de espera"
                mensagem="Tem certeza de que deseja sair da lista de espera? Você perderá sua posição na fila."
                textoConfirmar={enviando ? "Saindo..." : "Sair da lista"}
                onConfirmar={() => executar("sairFila")}
                onCancelar={() => setPopup(null)}
            />
        </>
    );
}