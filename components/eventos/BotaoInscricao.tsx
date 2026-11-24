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

    const [popup, setPopup] = useState<"login" | "confirmacao" | null>(null);
    const [enviando, setEnviando] = useState(false);
    const [inscricaoConfirmada, setInscricaoConfirmada] = useState(false);

    const [feedback, setFeedback] = useState<{
        mensagem: string;
        sucesso: boolean;
    } | null>(null);

    function aoClicar() {
        if (!autenticado) {
            setPopup("login");
        } else {
            setPopup("confirmacao");
        }
    }

    async function confirmarInscricao() {
        if (enviando) return;

        setEnviando(true);
        setFeedback(null);

        try {
            const resposta = await fetch(
                `/api/eventos/${disponibilidade.eventoId}/inscricao`,
                { method: "POST" }
            );

            const dados = await resposta.json();

            setFeedback({
                mensagem: dados.mensagem,
                sucesso: resposta.ok,
            });

            if (resposta.ok) {
                setInscricaoConfirmada(true);
                router.refresh();
            }
        } catch {
            setFeedback({
                mensagem: "Não foi possível realizar a inscrição. Tente novamente.",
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

    const desabilitado =
        jaInscrito || semVagas || !eventoDisponivel || enviando;

    let textoBotao = "Inscrever-se";

    if (jaInscrito) {
        textoBotao = "Já inscrito";
    } else if (!eventoDisponivel) {
        textoBotao = "Indisponível";
    } else if (semVagas) {
        textoBotao = "Esgotado";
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

            {feedback && (
                <Aviso
                    tipo={feedback.sucesso ? "sucesso" : "erro"}
                    titulo={feedback.sucesso
                        ? "Inscrição confirmada!"
                        : "Falha na inscrição"}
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
                onConfirmar={confirmarInscricao}
                onCancelar={() => setPopup(null)}
            />
        </>
    );
}