"use client";

import { BOTAO_BASE, VARIANTES_BOTAO } from "@/lib/estilos-ui";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CATEGORIAS_EVENTO } from "@/lib/categorias-evento";
import {
  dataHoraValida,
  DESCRICAO_MAXIMA,
  DESCRICAO_MINIMA,
  MAX_TEMAS,
  MESES_DE_DURACAO,
  MESES_PARA_INICIO,
  somarMeses,
} from "@/lib/limites-evento";
import type { EventoGerenciavel } from "@/types/evento";
import type { Interesse } from "@/types/perfil";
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

type Retorno = { sucesso: boolean; titulo?: string; mensagem: string; campos?: ErroCampo[] };

export default function FormularioEvento({
  hoje,
  evento,
  interessesDisponiveis,
}: {
  hoje: string;
  evento?: EventoGerenciavel;
  interessesDisponiveis: Interesse[];
}) {
  const router = useRouter();
  const [temas, setTemas] = useState(evento?.interesses ?? []);
  const [retorno, setRetorno] = useState<Retorno>();
  const [enviando, setEnviando] = useState(false);
  const [inicio, setInicio] = useState(evento?.inicio ?? "");
  const [caracteres, setCaracteres] = useState(
    evento ? evento.descricao.replace(/\r\n/g, "\n").length : 0
  );
  const envioEmAndamento = useRef(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const inicioMinimo = `${hoje}T00:00`;
  const inicioMaximo = somarMeses(`${hoje}T23:59`, MESES_PARA_INICIO);
  const inicioInalterado = evento !== undefined && inicio === evento.inicio;
  const inicioNoIntervalo =
    dataHoraValida(inicio) &&
    (inicioInalterado || (inicio >= inicioMinimo && inicio <= inicioMaximo));
  const valoresIniciais: Record<string, string | number> | undefined = evento
    ? {
        titulo: evento.titulo,
        dataHoraInicio: evento.inicio,
        dataHoraFim: evento.fim,
        local: evento.local,
        capacidadeMaxima: evento.capacidade_maxima,
        categoria: evento.categoria,
        descricao: evento.descricao,
      }
    : undefined;

  useEffect(() => {
    if (retorno) dialogo.current?.showModal();
  }, [retorno]);

  async function enviar(evento_: FormEvent<HTMLFormElement>) {
    evento_.preventDefault();
    if (envioEmAndamento.current || retorno?.sucesso) return;

    const formulario = evento_.currentTarget;
    if (temas.length === 0 || temas.length > MAX_TEMAS) {
      setRetorno({ sucesso: false, mensagem: "Verifique os temas do evento.",
        campos: [{ campo: "interesses", mensagem: `Selecione de 1 a ${MAX_TEMAS} temas.` }] });
      return;
    }
    const dados = new FormData(formulario);
    envioEmAndamento.current = true;
    setEnviando(true);
    setRetorno(undefined);

    try {
      const resposta = await fetch(evento ? `/api/eventos/${evento.id}` : "/api/eventos", {
        method: evento ? "PATCH" : "POST",
        body: dados,
      });
      const { titulo, mensagem, campos } = await resposta.json();
      if (resposta.ok && !evento) {
        formulario.reset();
        setTemas([]);
        setInicio("");
        setCaracteres(0);
      }
      setRetorno({ sucesso: resposta.ok, titulo, mensagem, campos });
    } catch {
      setRetorno({
        sucesso: false,
        mensagem: evento
          ? "Não foi possível salvar o evento. Tente novamente."
          : "Não foi possível enviar o evento. Tente novamente.",
      });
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
          const valorInicial = valoresIniciais?.[campo.nome];
          const controle = {
            id: campo.nome,
            name: campo.nome,
            // Na edição a capa é opcional: sem arquivo novo, fica a atual.
            required: campo.nome === "imagemCapa" ? !evento : true,
            defaultValue: campo.nome === "categoria" ? (valorInicial ?? "") : valorInicial,
            "aria-invalid": erro ? true : undefined,
            "aria-describedby": descricoes || undefined,
            className: `w-full min-w-0 rounded-lg border bg-surface px-3.5 py-3 text-sm text-slate-900 transition focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${erro ? "border-error" : "border-border-default"}`,
          };

          return (
            <div key={campo.nome} className={`min-w-0 ${"larguraTotal" in campo ? "sm:col-span-2" : ""}`}>
              <label htmlFor={campo.nome} className="mb-2 block text-sm font-semibold">
                {campo.rotulo}
              </label>
              {campo.nome === "categoria" ? (
                <select {...controle}>
                  <option value="" disabled>Selecione a categoria</option>
                  {CATEGORIAS_EVENTO.map((categoria) => (
                    <option key={categoria} value={categoria}>{categoria}</option>
                  ))}
                </select>
              ) : campo.nome === "dataHoraInicio" ? (
                <input {...controle} {...campo.atributos}
                  min={inicioInalterado ? undefined : inicioMinimo}
                  max={inicioInalterado ? undefined : inicioMaximo}
                  onChange={(e) => setInicio(e.currentTarget.value)} />
              ) : campo.nome === "dataHoraFim" ? (
                <input {...controle} {...campo.atributos} min={inicioNoIntervalo ? inicio : undefined}
                  max={inicioNoIntervalo ? somarMeses(inicio, MESES_DE_DURACAO) : undefined} />
              ) : campo.nome === "imagemCapa" ? (
                <input {...controle} {...campo.atributos}
                  className={`${controle.className} border-dashed file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary hover:file:bg-blue-200`} />
              ) : "atributos" in campo ? (
                <input {...controle} {...campo.atributos} />
              ) : (
                <textarea {...controle} rows={4} minLength={DESCRICAO_MINIMA} maxLength={DESCRICAO_MAXIMA}
                  onChange={(e) => setCaracteres(e.currentTarget.value.length)} />
              )}
              {campo.nome === "dataHoraInicio" && (
                <p id="limite-inicio" className="mt-1 text-xs text-text-muted">De hoje até {MESES_PARA_INICIO} meses à frente.</p>
              )}
              {campo.nome === "dataHoraFim" && (
                <p id="limite-fim" className="mt-1 text-xs text-text-muted">Após o início e em até {MESES_DE_DURACAO} meses.</p>
              )}
              {campo.nome === "descricao" && (
                <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-text-muted">
                  <p id="limites-descricao">Mínimo de {DESCRICAO_MINIMA} caracteres.</p>
                  <p>{caracteres.toLocaleString("pt-BR")} / {DESCRICAO_MAXIMA.toLocaleString("pt-BR")} caracteres</p>
                </div>
              )}
              {campo.nome === "imagemCapa" && (
                <p id="formatos-capa" className="mt-1 text-xs text-text-muted">
                  JPEG ou PNG, até 5 MB.{evento && " Deixe vazio para manter a capa atual."}
                </p>
              )}
              {campo.nome === "imagemCapa" && evento && (

                <img
                  src={evento.imagem_capa}
                  alt="Capa atual do evento"
                  className="mt-2 h-28 rounded-md border border-slate-300 object-cover"
                />
              )}
              {erro && (
                <p id={`${campo.nome}-erro`} className="mt-1 text-sm text-red-700">{erro.mensagem}</p>
              )}
            </div>
          );
        })}
        <TemasEvento
          disponiveis={interessesDisponiveis}
          selecionados={temas}
          atualizarTemas={setTemas}
          erro={retorno?.campos?.find(({ campo }) => campo === "interesses")?.mensagem}
        />
      </fieldset>
      <div className="mt-7 flex justify-end border-t border-slate-200 pt-5">
        <button
          type="submit"
          disabled={enviando || retorno?.sucesso}
          className="w-full cursor-pointer rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-footer-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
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
            router.replace(evento ? "/eventos/gerenciar" : "/inicio");
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-black shadow-lg backdrop:bg-black/45"
      >
        <h2 id="titulo-retorno" className="text-xl font-bold">
          {retorno?.sucesso
            ? evento ? "Evento atualizado" : "Evento enviado"
            : evento
              ? (retorno?.titulo ?? "Não foi possível salvar o evento")
              : "Não foi possível criar o evento"}
        </h2>
        <p id="mensagem-retorno" className="mt-2 text-sm text-gray-700">
          {retorno?.sucesso && !evento && <strong>Status: Pendente. </strong>}
          {retorno?.mensagem}
        </p>
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          className={`${BOTAO_BASE} ${VARIANTES_BOTAO.primario} mt-5 w-full`}
        >
          {retorno?.sucesso
            ? evento ? "Voltar aos eventos" : "Voltar ao início"
            : "Voltar ao formulário"}
        </button>
      </dialog>
    </form>
  );
}

function TemasEvento({
  disponiveis,
  selecionados,
  atualizarTemas,
  erro,
}: {
  disponiveis: Interesse[];
  selecionados: number[];
  atualizarTemas: (ids: number[]) => void;
  erro?: string;
}) {
  return (
    <fieldset
      id="interesses"
      tabIndex={-1}
      aria-describedby={`dica-interesses${erro ? " interesses-erro" : ""}`}
      aria-invalid={erro ? true : undefined}
      className="min-w-0 sm:col-span-2"
    >
      <legend className="mb-2 block text-sm font-semibold">Temas do evento</legend>
      <p id="dica-interesses" className="mb-3 text-xs text-text-muted">
        Selecione de 1 a {MAX_TEMAS} temas. Para trocar um tema, desmarque uma opção.
      </p>
      <div className="flex flex-wrap gap-2">
        {disponiveis.map((interesse) => (
          <label key={interesse.id} className="cursor-pointer">
            <input
              type="checkbox"
              name="interesses"
              value={interesse.id}
              checked={selecionados.includes(interesse.id)}
              disabled={selecionados.length >= MAX_TEMAS && !selecionados.includes(interesse.id)}
              onChange={(e) => atualizarTemas(e.target.checked
                ? [...selecionados, interesse.id]
                : selecionados.filter((id) => id !== interesse.id))}
              className="peer sr-only"
            />
            <span className="inline-block rounded-full border border-border-default bg-white px-4 py-1 text-sm text-gray-700 transition hover:bg-blue-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-checked:border-blue-200 peer-checked:bg-blue-200 peer-checked:font-medium peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-600">
              {interesse.nome}
            </span>
          </label>
        ))}
      </div>
      {erro && (
        <p id="interesses-erro" className="mt-1 text-sm text-red-700">{erro}</p>
      )}
    </fieldset>
  );
}
