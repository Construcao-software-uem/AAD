"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CATEGORIAS_EVENTO } from "@/lib/categorias-evento";
import {
  dataHoraValida,
  DESCRICAO_MAXIMA,
  DESCRICAO_MINIMA,
  MESES_DE_DURACAO,
  MESES_PARA_INICIO,
  somarMeses,
} from "@/lib/limites-evento";
import type { ErroCampo } from "@/types/usuario";

const CAMPOS = [
  { nome: "titulo", rotulo: "Nome do evento", larguraTotal: true, atributos: { maxLength: 150 } },
  { nome: "categoria", rotulo: "Categoria" },
  { nome: "capacidadeMaxima", rotulo: "Número máximo de inscritos", atributos: { type: "number", min: 1, max: 2147483647 } },
  { nome: "dataHoraInicio", rotulo: "Data e horário de início", atributos: { type: "datetime-local" } },
  { nome: "dataHoraFim", rotulo: "Data e horário de término", atributos: { type: "datetime-local" } },
  { nome: "local", rotulo: "Local", larguraTotal: true, atributos: { maxLength: 150 } },
  { nome: "descricao", rotulo: "Descrição", larguraTotal: true },
  { nome: "imagemCapa", rotulo: "Imagem de capa", larguraTotal: true, atributos: { type: "file", accept: "image/jpeg,image/png" } },
] as const;

type Retorno = { sucesso: boolean; mensagem: string; campos?: ErroCampo[] };

export default function FormularioEvento({ hoje }: { hoje: string }) {
  const router = useRouter();
  const [retorno, setRetorno] = useState<Retorno>();
  const [enviando, setEnviando] = useState(false);
  const [inicio, setInicio] = useState("");
  const [caracteres, setCaracteres] = useState(0);
  const envioEmAndamento = useRef(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const inicioMinimo = `${hoje}T00:00`;
  const inicioMaximo = somarMeses(`${hoje}T23:59`, MESES_PARA_INICIO);
  const inicioNoIntervalo = dataHoraValida(inicio) && inicio >= inicioMinimo && inicio <= inicioMaximo;

  useEffect(() => {
    if (retorno) dialogo.current?.showModal();
  }, [retorno]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (envioEmAndamento.current || retorno?.sucesso) return;

    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);
    envioEmAndamento.current = true;
    setEnviando(true);
    setRetorno(undefined);

    try {
      const resposta = await fetch("/api/eventos", { method: "POST", body: dados });
      const { mensagem, campos } = await resposta.json();
      if (resposta.ok) {
        formulario.reset();
        setInicio("");
        setCaracteres(0);
      }
      setRetorno({ sucesso: resposta.ok, mensagem, campos });
    } catch {
      setRetorno({ sucesso: false, mensagem: "Não foi possível enviar o evento. Tente novamente." });
    } finally {
      envioEmAndamento.current = false;
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar}>
      <fieldset disabled={enviando} className="grid min-w-0 gap-x-5 gap-y-6 sm:grid-cols-2">
        {CAMPOS.map((campo) => {
          const erro = retorno?.campos?.find(({ campo: nome }) => nome === campo.nome);
          const descricoes = [
            campo.nome === "imagemCapa" ? "formatos-capa" : "",
            campo.nome === "descricao" ? "limites-descricao" : "",
            campo.nome === "dataHoraInicio" ? "limite-inicio" : "",
            campo.nome === "dataHoraFim" ? "limite-fim" : "",
            erro ? `${campo.nome}-erro` : "",
          ].filter(Boolean).join(" ");
          const controle = {
            id: campo.nome,
            name: campo.nome,
            required: true,
            "aria-invalid": erro ? true : undefined,
            "aria-describedby": descricoes || undefined,
            className: `w-full min-w-0 rounded-xl border bg-slate-50/70 px-3.5 py-3 text-sm text-slate-900 transition focus-visible:border-[#05479A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${erro ? "border-red-600" : "border-slate-300"}`,
          };

          return (
            <div key={campo.nome} className={`min-w-0 ${"larguraTotal" in campo ? "sm:col-span-2" : ""}`}>
              <label htmlFor={campo.nome} className="mb-2 block text-sm font-semibold">
                {campo.rotulo}
              </label>
              {campo.nome === "categoria" ? (
                <select {...controle} defaultValue="">
                  <option value="" disabled>Selecione a categoria</option>
                  {CATEGORIAS_EVENTO.map((categoria) => (
                    <option key={categoria} value={categoria}>{categoria}</option>
                  ))}
                </select>
              ) : campo.nome === "dataHoraInicio" ? (
                <input {...controle} {...campo.atributos} min={inicioMinimo} max={inicioMaximo}
                  onChange={(evento) => setInicio(evento.currentTarget.value)} />
              ) : campo.nome === "dataHoraFim" ? (
                <input {...controle} {...campo.atributos} min={inicioNoIntervalo ? inicio : undefined}
                  max={inicioNoIntervalo ? somarMeses(inicio, MESES_DE_DURACAO) : undefined} />
              ) : campo.nome === "imagemCapa" ? (
                <input {...controle} {...campo.atributos}
                  className={`${controle.className} border-dashed file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#05479A] hover:file:bg-blue-200`} />
              ) : "atributos" in campo ? (
                <input {...controle} {...campo.atributos} />
              ) : (
                <textarea {...controle} rows={4} minLength={DESCRICAO_MINIMA} maxLength={DESCRICAO_MAXIMA}
                  onChange={(evento) => setCaracteres(evento.currentTarget.value.length)} />
              )}
              {campo.nome === "dataHoraInicio" && (
                <p id="limite-inicio" className="mt-1 text-xs text-gray-600">De hoje até {MESES_PARA_INICIO} meses à frente.</p>
              )}
              {campo.nome === "dataHoraFim" && (
                <p id="limite-fim" className="mt-1 text-xs text-gray-600">Após o início e em até {MESES_DE_DURACAO} meses.</p>
              )}
              {campo.nome === "descricao" && (
                <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-gray-600">
                  <p id="limites-descricao">Mínimo de {DESCRICAO_MINIMA} caracteres.</p>
                  <p>{caracteres.toLocaleString("pt-BR")} / {DESCRICAO_MAXIMA.toLocaleString("pt-BR")} caracteres</p>
                </div>
              )}
              {campo.nome === "imagemCapa" && (
                <p id="formatos-capa" className="mt-1 text-xs text-gray-600">JPEG ou PNG, até 5 MB.</p>
              )}
              {erro && (
                <p id={`${campo.nome}-erro`} className="mt-1 text-sm text-red-700">{erro.mensagem}</p>
              )}
            </div>
          );
        })}
      </fieldset>
      <div className="mt-7 flex justify-end border-t border-slate-200 pt-5">
        <button
          type="submit"
          disabled={enviando || retorno?.sucesso}
          className="w-full cursor-pointer rounded-xl bg-[#05479A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#073B73] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {enviando ? "Enviando..." : "Enviar para aprovação"}
        </button>
      </div>
      <dialog
        ref={dialogo}
        aria-labelledby="titulo-retorno"
        aria-describedby="mensagem-retorno"
        onClose={() => {
          if (retorno?.sucesso) {
            setRetorno(undefined);
            router.replace("/inicio");
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-black shadow-lg backdrop:bg-black/45"
      >
        <h2 id="titulo-retorno" className="text-xl font-bold">
          {retorno?.sucesso ? "Evento enviado" : "Não foi possível criar o evento"}
        </h2>
        <p id="mensagem-retorno" className="mt-2 text-sm text-gray-700">
          {retorno?.sucesso && <strong>Status: Pendente. </strong>}
          {retorno?.mensagem}
        </p>
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          className="mt-5 w-full cursor-pointer rounded-md bg-[#05479A] p-3 font-semibold text-white hover:brightness-90"
        >
          {retorno?.sucesso ? "Voltar ao início" : "Voltar ao formulário"}
        </button>
      </dialog>
    </form>
  );
}
