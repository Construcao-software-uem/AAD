"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import ChipSelecionavel from "@/components/ChipSelecionavel";
import SeletorCursos from "@/components/SeletorCursos";
import AvatarPerfil from "@/components/perfil/AvatarPerfil";
import CampoFormulario from "@/components/perfil/CampoFormulario";
import MensagemErro from "@/components/perfil/MensagemErro";
import Aviso from "@/components/ui/Aviso";
import { temCursos, temInteresses } from "@/lib/campos-perfil";
import type { Interesse, Perfil } from "@/types/perfil";

type FormularioEdicaoPerfilProps = {
  perfil: Perfil;
  interessesDisponiveis: Interesse[];
  multiplosCursos: boolean;
};

type Valores = {
  nome: string;
  email: string;
  cursos: string[];
  interesses: number[];
  foto: File | null;
  senhaAtual: string;
  novaSenha: string;
  novaSenhaConfirmada: string;
};

type ErrosCampos = Record<string, string>;
type CorpoResposta = {
  mensagem?: string;
  campos?: { campo: string; mensagem: string }[];
  perfil?: Perfil;
} | null;

const DURACAO_AVISO_SUCESSO_MS = 6000;
const ORDEM_CAMPOS = [
  "foto",
  "nome",
  "email",
  "cursos",
  "interesses",
  "senhaAtual",
  "novaSenha",
  "novaSenhaConfirmada",
];
const CAMPO_GERAL = "geral";
const MENSAGEM_SUCESSO = "Perfil atualizado com sucesso!";
const MENSAGEM_VERIFICAR_CAMPOS =
  "Verifique os campos destacados e tente novamente.";
const MENSAGEM_ERRO_PADRAO = "Não foi possível salvar as alterações.";
const MENSAGEM_SEM_CONEXAO =
  "Sem conexão com o servidor. Verifique sua conexão e tente novamente.";

const valoresIniciais = (perfil: Perfil): Valores => ({
  nome: perfil.nome,
  email: perfil.email,
  cursos: perfil.cursos,
  interesses: perfil.interesses.map((interesse) => interesse.id),
  foto: null,
  senhaAtual: "",
  novaSenha: "",
  novaSenhaConfirmada: "",
});

const mesmosElementos = <T,>(a: T[], b: T[]): boolean =>
  a.length === b.length && a.every((item) => b.includes(item));

function houveAlteracao(valores: Valores, base: Valores): boolean {
  return (
    valores.nome.trim() !== base.nome ||
    valores.email.trim().toLowerCase() !== base.email ||
    !mesmosElementos(valores.cursos, base.cursos) ||
    !mesmosElementos(valores.interesses, base.interesses) ||
    valores.foto !== null ||
    Boolean(valores.senhaAtual || valores.novaSenha || valores.novaSenhaConfirmada)
  );
}

function montarFormulario(valores: Valores): FormData {
  const formulario = new FormData();
  formulario.append("nome", valores.nome);
  formulario.append("email", valores.email);
  valores.cursos.forEach((curso) => formulario.append("cursos", curso));
  valores.interesses.forEach((id) =>
    formulario.append("interesses", String(id))
  );
  if (valores.foto) formulario.append("foto", valores.foto);
  formulario.append("senhaAtual", valores.senhaAtual);
  formulario.append("novaSenha", valores.novaSenha);
  formulario.append("novaSenhaConfirmada", valores.novaSenhaConfirmada);
  return formulario;
}

function extrairErros(corpo: CorpoResposta): ErrosCampos {
  const campos = corpo?.campos ?? [];
  if (campos.length === 0) {
    return { [CAMPO_GERAL]: corpo?.mensagem ?? MENSAGEM_ERRO_PADRAO };
  }
  return Object.fromEntries(campos.map(({ campo, mensagem }) => [campo, mensagem]));
}
function focarPrimeiroErro(erros: ErrosCampos) {
  const campo = ORDEM_CAMPOS.find((id) => id in erros);
  if (campo) document.getElementById(campo)?.focus();
}

export default function FormularioEdicaoPerfil({
  perfil,
  interessesDisponiveis,
  multiplosCursos,
}: FormularioEdicaoPerfilProps) {
  const router = useRouter();
  const [base, setBase] = useState(() => valoresIniciais(perfil));
  const [valores, setValores] = useState(base);
  const [fotoSalva, setFotoSalva] = useState(perfil.fotoPerfil);
  const [erros, setErros] = useState<ErrosCampos>({});
  const [sucesso, setSucesso] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const previaFoto = useMemo(
    () => (valores.foto ? URL.createObjectURL(valores.foto) : null),
    [valores.foto]
  );
  useEffect(
    () => () => {
      if (previaFoto) URL.revokeObjectURL(previaFoto);
    },
    [previaFoto]
  );
  useEffect(() => {
    if (!sucesso) return;
    const temporizador = setTimeout(
      () => setSucesso(false),
      DURACAO_AVISO_SUCESSO_MS
    );
    return () => clearTimeout(temporizador);
  }, [sucesso]);

  const alterado = houveAlteracao(valores, base);
  const temErros = Object.keys(erros).length > 0;

  function limparErro(campo: string) {
    setErros((atuais) => {
      const restantes = { ...atuais };
      delete restantes[campo];
      return restantes;
    });
  }

  function alterar<K extends keyof Valores>(campo: K, valor: Valores[K]) {
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
    limparErro(campo);
    setSucesso(false);
  }

  function alternarInteresse(id: number) {
    const selecionados = valores.interesses;
    alterar(
      "interesses",
      selecionados.includes(id)
        ? selecionados.filter((atual) => atual !== id)
        : [...selecionados, id]
    );
  }

  function aoEscolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    alterar("foto", evento.target.files?.[0] ?? null);
  }

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setErros({});
    setSucesso(false);

    try {
      const resposta = await fetch("/api/perfil", {
        method: "PUT",
        body: montarFormulario(valores),
      });
      const corpo: CorpoResposta = await resposta.json().catch(() => null);

      if (!resposta.ok || !corpo?.perfil) {
        const novosErros = extrairErros(corpo);
        setErros(novosErros);
        focarPrimeiroErro(novosErros);
        return;
      }

      const salvo = valoresIniciais(corpo.perfil);
      setBase(salvo);
      setValores(salvo);
      setFotoSalva(corpo.perfil.fotoPerfil);
      setSucesso(true);
      router.refresh();
    } catch {
      setErros({ [CAMPO_GERAL]: MENSAGEM_SEM_CONEXAO });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={aoEnviar}
      noValidate
      className="space-y-8 rounded-xl bg-white p-8 shadow"
    >
      {temErros && (
        <Aviso
          tipo="erro"
          titulo="Falha na atualização"
          mensagem={erros[CAMPO_GERAL] ?? MENSAGEM_VERIFICAR_CAMPOS}
          onFechar={() => setErros({})}
          fixo
        />
      )}

      {sucesso && (
        <Aviso
          tipo="sucesso"
          titulo="Alterações salvas"
          mensagem={MENSAGEM_SUCESSO}
          onFechar={() => setSucesso(false)}
          fixo
        />
      )}

      <Secao titulo="Foto de perfil">
        <div className="flex flex-wrap items-center gap-6">
          <AvatarPerfil nome={valores.nome} fotoPerfil={previaFoto ?? fotoSalva} />
          <div>
            <label className="cursor-pointer rounded-full border border-[#05479A] px-4 py-1 text-sm font-medium text-[#05479A] focus-within:ring-2 hover:bg-blue-50">
              Escolher foto
              <input
                id="foto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={aoEscolherFoto}
                className="sr-only"
              />
            </label>
            <p className="mt-2 text-xs text-gray-500">JPG, PNG ou WEBP, até 2 MB.</p>
            <MensagemErro id="foto-erro" texto={erros.foto} />
          </div>
        </div>
      </Secao>

      <Secao titulo="Dados pessoais">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoFormulario
            id="nome"
            rotulo="Nome completo"
            valor={valores.nome}
            autoComplete="name"
            erro={erros.nome}
            onChange={(valor) => alterar("nome", valor)}
          />
          <CampoFormulario
            id="email"
            rotulo="E-mail"
            tipo="email"
            valor={valores.email}
            autoComplete="email"
            erro={erros.email}
            onChange={(valor) => alterar("email", valor)}
          />
        </div>
      </Secao>

      {temCursos(perfil.perfil) && (
      <Secao
        titulo={multiplosCursos ? "Cursos" : "Curso"}
        descricao={multiplosCursos ? "Você pode selecionar mais de um curso." : undefined}
      >
        <SeletorCursos
          cursos={valores.cursos}
          multiplo={multiplosCursos}
          invalido={Boolean(erros.cursos)}
          onChange={(cursos) => alterar("cursos", cursos)}
        />
        <MensagemErro id="cursos-erro" texto={erros.cursos} />
      </Secao>
      )}

      {temInteresses(perfil.perfil) && (
      <Secao
        titulo="Seus interesses"
        descricao="Usamos seus interesses para recomendar eventos."
      >
        <div id="interesses" tabIndex={-1} role="group" aria-label="Interesses" className="flex flex-wrap gap-2">
          {interessesDisponiveis.map((interesse) => (
            <ChipSelecionavel
              key={interesse.id}
              rotulo={interesse.nome}
              selecionado={valores.interesses.includes(interesse.id)}
              onAlternar={() => alternarInteresse(interesse.id)}
            />
          ))}
        </div>
        <MensagemErro id="interesses-erro" texto={erros.interesses} />
      </Secao>
      )}

      <Secao
        titulo="Alterar senha"
        descricao="Opcional. Preencha apenas se quiser trocar a senha."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <CampoFormulario
            id="senhaAtual"
            rotulo="Senha atual"
            tipo="password"
            valor={valores.senhaAtual}
            autoComplete="current-password"
            erro={erros.senhaAtual}
            onChange={(valor) => alterar("senhaAtual", valor)}
          />
          <CampoFormulario
            id="novaSenha"
            rotulo="Nova senha"
            tipo="password"
            valor={valores.novaSenha}
            autoComplete="new-password"
            erro={erros.novaSenha}
            onChange={(valor) => alterar("novaSenha", valor)}
          />
          <CampoFormulario
            id="novaSenhaConfirmada"
            rotulo="Confirmar nova senha"
            tipo="password"
            valor={valores.novaSenhaConfirmada}
            autoComplete="new-password"
            erro={erros.novaSenhaConfirmada}
            onChange={(valor) => alterar("novaSenhaConfirmada", valor)}
          />
        </div>
      </Secao>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!alterado || enviando}
          className="cursor-pointer rounded-full bg-[#05479A] px-6 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enviando ? "Salvando..." : "Salvar alterações"}
        </button>
        <Link href="/perfil" className="text-sm text-[#05479A] hover:underline">
          {sucesso ? "Voltar ao perfil" : "Cancelar"}
        </Link>
        {!alterado && !sucesso && (
          <p className="text-xs text-gray-500">
            Altere algum dado para habilitar o botão.
          </p>
        )}
      </div>
    </form>
  );
}

type SecaoProps = {
  titulo: string;
  descricao?: string;
  children: ReactNode;
};

function Secao({ titulo, descricao, children }: SecaoProps) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {descricao && <p className="mb-3 text-sm text-gray-600">{descricao}</p>}
      <div className={descricao ? "" : "mt-3"}>{children}</div>
    </section>
  );
}