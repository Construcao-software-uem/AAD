"use client";
import { useState } from "react";
import Image from "next/image";
export default function CadastroPage() {
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mostrarSenhaConfirmada, setMostrarSenhaConfirmada] = useState(false);
    const [perfil, setPerfil] = useState("participante");
    const [senha, setSenha] = useState("");
    const [senhaConfirmada, setSenhaConfirmada] = useState("");
    const [erro, setErro] = useState({ campo: "", titulo: "", mensagem: "" });
    const [curso, setCurso] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [enviando, setEnviando] = useState(false);
    function limparErro(campo: string) {
        if (erro.campo === campo) {
            setErro({ campo: "", titulo: "", mensagem: "" });
        }
    }
    function bordaCampo(campo: string) {
        return erro.campo === campo ? "border-red-600" : "border-gray-300";
    }
    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();        
        setSucesso("");
        const form = event.currentTarget;
        const formData = new FormData(form);
        const nome = String(formData.get("nome") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const outroCurso = String(formData.get("outroCurso") ?? "").trim();
        const nomeEntidade = String(formData.get("nomeEntidade") ?? "").trim();
        const tipo = String(formData.get("tipo") ?? "");
        function mostrarErro(campo: string, titulo: string, mensagem: string) {
            setErro({ campo, titulo, mensagem });
            document.getElementById(campo)?.focus();
        }
        if (!nome) {
            mostrarErro("nome", "Nome inválido", "Informe seu nome completo.");
            return;
        }
        if (!email) {
            mostrarErro("email", "E-mail inválido", "Informe um e-mail válido.");
            return;
        }
        if (curso === "outro" && !outroCurso) {
            mostrarErro("outroCurso", "Curso inválido", "Informe o nome do seu curso.");
            return;
        }
        if (perfil === "organizador" && !nomeEntidade) {
            mostrarErro("nomeEntidade", "Entidade inválida", "Informe o nome da entidade.");
            return;
        }
        if (perfil === "organizador" && !tipo) {
            mostrarErro("tipo", "Tipo obrigatório", "Selecione o tipo de organização.");
            return;
        }
        if (senha !== senhaConfirmada) {
            mostrarErro("senhaConfirmada", "As senhas não coincidem", "Verifique se as senhas digitadas são iguais e tente novamente.");
            return;
        }
        if (!curso) {
            mostrarErro("curso", "Curso obrigatório", "Selecione seu curso universitário.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            mostrarErro("email", "E-mail inválido", "Digite um endereço de e-mail válido.");
            return;
        }
        if (!senha.trim()) {
            mostrarErro("senha", "Senha obrigatória", "Digite uma senha.");
            return;
        }
        if (senha.length < 8) {
            mostrarErro("senha", "Senha muito curta", "Sua senha deve conter ao menos 8 caracteres.");
            return;
        }
        if (!senhaConfirmada) {
            mostrarErro("senhaConfirmada", "Confirmação obrigatória", "Confirme sua senha.");
            return;
        }
        setErro({ campo: "", titulo: "", mensagem: "" });
        setSucesso("");
        setEnviando(true);

        try {
            const resposta = await fetch("/api/cadastro", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    perfil,
                    nome,
                    email,
                    curso,
                    outroCurso,
                    senha,
                    senhaConfirmada,
                    nomeEntidade,
                    tipo,
                }),
            });

            const corpo = await resposta.json().catch(() => null);

            if (!resposta.ok) {
                const primeiro = corpo?.campos?.[0];
                mostrarErro(
                    primeiro?.campo ?? "",
                    corpo?.titulo ?? "Erro ao cadastrar",
                    primeiro?.mensagem ??
                        corpo?.mensagem ??
                        "Não foi possível concluir o cadastro. Tente novamente."
                );
                return;
            }

            setSucesso(
                perfil === "organizador"
                    ? "Sua conta foi criada. A solicitação para ser organizador foi enviada e aguarda a aprovação de um administrador. Enquanto isso, você pode entrar como participante."
                    : "Sua conta foi criada com sucesso. Agora você já pode entrar."
            );
            form.reset();
            setSenha("");
            setSenhaConfirmada("");
            setCurso("");
            setPerfil("participante");
        } catch {
            mostrarErro(
                "",
                "Sem conexão com o servidor",
                "Não foi possível concluir o cadastro. Verifique sua conexão e tente novamente."
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-linear-to-b from-blue-200 to-white text-black p-6">
            <div className="grid w-full max-w-7xl grid-cols-1 overflow-hidden rounded-2xl lg:grid-cols-[2fr_3fr] shadow-md">
                <section className="bg-[#05479A] px-10 py-6 text-white flex flex-col">
                    <div className="flex items-center gap-2 mb-4">
                        <Image
                            src="/icons/graduation-cap.svg"
                            alt=""
                            width={24}
                            height={24}
                        />
                        <span className="font-semibold">
                            AAD - Agenda Acadêmica Digital
                        </span>
                    </div>
                    <h2 className="text-3xl font-bold">
                        Conecte-se aos principais eventos universitários
                    </h2>
                    <p className="mt-4 text-sm">
                        Descubra novas oportunidades, acompanhe atividades acadêmicas e
                        participe da vida universitária em um só lugar.
                    </p>
                    <Image
                        src="/images/eventos-academicos.svg"
                        alt=""
                        width={500}
                        height={500}
                        className="mt-8 mx-auto w-full max-w-md h-auto"
                    />
                </section>
                <section className="bg-slate-50 px-10 py-6 flex flex-col">
                    <div className="md:mt-10">
                        <div className="flex items-center gap-2">
                            <span className="bg-blue-300 p-2 rounded shrink-0">
                                <Image
                                    src="/icons/user.svg"
                                    alt=""
                                    width={20}
                                    height={20}
                                />
                            </span>
                            <h1 className="text-3xl font-bold">Criar uma nova conta</h1>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">
                            Cadastre-se para descobrir e participar de eventos universitários em Maringá!
                        </p>
                        <form className="mt-8 space-y-4" onSubmit={handleSubmit} noValidate>
                            {erro.titulo && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-4 bg-red-200 rounded-xl p-4"
                                >
                                    <div className="bg-red-700 rounded-full p-2 shrink-0">
                                        <Image
                                            src="/icons/circle-alert.svg"
                                            alt=""
                                            width={24}
                                            height={24}
                                            className="brightness-0 invert"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold">
                                            {erro.titulo}
                                        </h3>
                                        <p className="text-sm text-gray-800">
                                            {erro.mensagem}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label="Fechar alerta"
                                        onClick={() => setErro({ campo: "", titulo: "", mensagem: "" })}
                                        className="cursor-pointer shrink-0"
                                    >
                                        <Image
                                            src="/icons/x.svg"
                                            alt=""
                                            width={20}
                                            height={20}
                                        />
                                    </button>
                                </div>
                            )}
                            {sucesso && (
                                <div
                                    role="status"
                                    className="flex items-start gap-4 bg-green-200 rounded-xl p-4"
                                >
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold">Cadastro realizado!</h3>
                                        <p className="text-sm text-gray-800">{sucesso}</p>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label="Fechar aviso"
                                        onClick={() => setSucesso("")}
                                        className="cursor-pointer shrink-0"
                                    >
                                        <Image src="/icons/x.svg" alt="" width={20} height={20} />
                                    </button>
                                </div>
                            )}
                            <div>
                                <p className="mb-3">Selecione seu perfil</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setPerfil("participante")}
                                        className={`border rounded-md p-3 cursor-pointer ${perfil === "participante"
                                            ? "border-[#05479A] bg-blue-100"
                                            : "border-gray-300 bg-white"
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">
                                                {perfil === "participante" ? "◉" : "O"}
                                            </span>
                                            <div className="text-left">
                                                <p className="text-sm font-semibold">
                                                    Participante/estudante
                                                </p>
                                                <p className="text-xs text-gray-600">
                                                    Inscreva-se em eventos
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPerfil("organizador")}
                                        className={`border rounded-md p-3 cursor-pointer ${perfil === "organizador"
                                            ? "border-[#05479A] bg-blue-100"
                                            : "border-gray-300 bg-white"
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">
                                                {perfil === "organizador" ? "◉" : "O"}
                                            </span>
                                            <div className="text-left">
                                                <p className="text-sm font-semibold">
                                                    Organizador de eventos
                                                </p>
                                                <p className="text-xs text-gray-600">
                                                    Planeje e gerencie eventos
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="nome" className="block mb-2">
                                        Nome completo  <span className="text-red-600">*</span>
                                    </label>
                                    <div className="relative">
                                        <Image
                                            src="/icons/id-card.svg"
                                            alt=""
                                            width={20}
                                            height={20}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                        />
                                        <input
                                            id="nome"
                                            name="nome"
                                            type="text"
                                            placeholder="Digite seu nome completo"
                                            required
                                            className={`w-full border rounded-md p-3 bg-white pl-10 shadow-sm placeholder:text-gray-400 ${bordaCampo("nome")}`}
                                            aria-invalid={erro.campo === "nome"}
                                            autoComplete="name"
                                            onChange={() => limparErro("nome")}
                                            />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="email" className="block mb-2">
                                        Email institucional ou pessoal  <span className="text-red-600">*</span>
                                    </label>
                                    <div className="relative">
                                        <Image
                                            src="/icons/mail.svg"
                                            alt=""
                                            width={20}
                                            height={20}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                        />
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="exemplo@uem.br"
                                            required
                                            className={`w-full border ${bordaCampo("email")} rounded-md p-3 bg-white pl-10 shadow-sm placeholder:text-gray-400`}
                                            aria-invalid={erro.campo === "email"}
                                            autoComplete="email"
                                            onChange={() => limparErro("email")}
                                            />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="curso" className="block mb-2">
                                    Curso universitário <span className="text-red-600">*</span>
                                </label>
                                <div className="relative">
                                    <Image
                                        src="/icons/graduation-cap.svg"
                                        alt=""
                                        width={20}
                                        height={20}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                    />
                                    <select
                                        id="curso"
                                        name="curso"
                                        required
                                        value={curso}
                                        onChange={(e) => { setCurso(e.target.value); limparErro("curso"); }}
                                        className={`w-full border rounded-md p-3 bg-white pl-10 shadow-sm ${bordaCampo("curso")} ${curso === "" ? "text-gray-400" : "text-black"}`}
                                    aria-invalid={erro.campo === "curso"}
                                    >
                                        <option value="" disabled>Selecione seu curso</option>
                                        <option value="ciencia-computacao">Ciência da Computação</option>
                                        <option value="engenharia-software">Engenharia de Software</option>
                                        <option value="administracao">Administração</option>
                                        <option value="direito">Direito</option>
                                        <option value="medicina">Medicina</option>
                                        <option value="outro">Outro</option>
                                    </select>
                                </div>
                                {curso === "outro" && (
                                    <div className="mt-3">
                                        <label htmlFor="outroCurso" className="block mb-2">
                                            Informe seu curso <span className="text-red-600">*</span>
                                        </label>
                                        <div className="relative">
                                            <Image
                                                src="/icons/graduation-cap.svg"
                                                alt=""
                                                width={20}
                                                height={20}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                            />
                                            <input
                                                id="outroCurso"
                                                name="outroCurso"
                                                placeholder="Digite o nome do seu curso"
                                                type="text"
                                                required
                                                className={`w-full border ${bordaCampo("outroCurso")} rounded-md p-3 bg-white pl-10 shadow-sm placeholder:text-gray-400`}
                                            aria-invalid={erro.campo === "outroCurso"}
                                            onChange={() => limparErro("outroCurso")}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                            {perfil === "organizador" && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="nomeEntidade" className="block mb-2">
                                            Nome da entidade <span className="text-red-600">*</span>
                                        </label>
                                        <div className="relative">
                                            <Image
                                                src="/icons/building.svg"
                                                alt=""
                                                width={20}
                                                height={20}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                            />
                                            <input
                                                id="nomeEntidade"
                                                name="nomeEntidade"
                                                type="text"
                                                required
                                                placeholder="Exemplo: Conectadas"
                                                className={`w-full border ${bordaCampo("nomeEntidade")} rounded-md p-3 bg-white pl-10 shadow-sm placeholder:text-gray-400`}
                                            aria-invalid={erro.campo === "nomeEntidade"}
                                            onChange={() => limparErro("nomeEntidade")}
                                        />
                                        </div>
                                    </div>
                                    <div>
                                        <label htmlFor="tipo" className="block mb-2">
                                            Tipo de organização <span className="text-red-600">*</span>
                                        </label>
                                        <div className="relative">
                                            <Image
                                                src="/icons/university.svg"
                                                alt=""
                                                width={20}
                                                height={20}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                            />
                                            <select
                                                id="tipo"
                                                name="tipo"
                                                required
                                                defaultValue=""
                                                className={`w-full border rounded-md p-3 bg-white pl-10 pr-8 shadow-sm ${bordaCampo("tipo")}`}
                                                aria-invalid={erro.campo === "tipo"}
                                                onChange={() => limparErro("tipo")}
                                            >
                                                <option value="" disabled>
                                                    Selecione o tipo de organizador
                                                </option>
                                                <option value="extensao">Projeto de extensão</option>
                                                <option value="pesquisa">Projeto de pesquisa</option>
                                                <option value="professor">Professor(a) universitário(a)</option>
                                                <option value="centro-academico">Centro / Diretório acadêmico</option>
                                                <option value="empresa-junior">Empresa júnior</option>
                                                <option value="organizacao-estudantil">Organização estudantil</option>
                                                <option value="departamento">Departamento / Coordenação de curso</option>
                                                <option value="instituicao">Instituição de ensino</option>
                                                <option value="outro">Outro</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="senha" className="block mb-2">
                                        Senha  <span className="text-red-600">*</span>
                                    </label>
                                    <div className="relative">
                                        <Image
                                            src="/icons/lock.svg"
                                            alt=""
                                            width={20}
                                            height={20}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                        />
                                        <input
                                            id="senha"
                                            name="senha"
                                            type={mostrarSenha ? "text" : "password"}
                                            placeholder="Digite sua senha"
                                            required
                                            className={`w-full border ${bordaCampo("senha")} rounded-md p-3 bg-white pl-10 pr-10 shadow-sm placeholder:text-gray-400`}
                                            aria-invalid={erro.campo === "senha"}
                                            autoComplete="new-password"
                                            value={senha}
                                            onChange={(e) => {
                                                setSenha(e.target.value);
                                                limparErro("senha");
                                            }}
                                        />
                                        <button
                                            type="button"
                                            aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                                            className="absolute right-3 top-1/2 -translate-y-1/2"
                                            onClick={() => setMostrarSenha((atual) => !atual)}
                                        >
                                            <Image
                                                src={
                                                    mostrarSenha
                                                        ? "/icons/eye-off.svg"
                                                        : "/icons/eye.svg"
                                                }
                                                alt=""
                                                width={20}
                                                height={20}
                                            />
                                        </button>
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500">
                                        A senha deve conter pelo menos 8 caracteres
                                    </p>
                                </div>
                                <div>
                                    <label htmlFor="senhaConfirmada" className="block mb-2">
                                        Confirmar senha  <span className="text-red-600">*</span>
                                    </label>
                                    <div className="relative">
                                        <Image
                                            src="/icons/lock.svg"
                                            alt=""
                                            width={20}
                                            height={20}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                        />
                                        <input
                                            id="senhaConfirmada"
                                            name="senhaConfirmada"
                                            type={mostrarSenhaConfirmada ? "text" : "password"}
                                            placeholder="Confirme sua senha"
                                            required
                                            className={`w-full border ${bordaCampo("senhaConfirmada")} rounded-md p-3 bg-white pl-10 pr-10 shadow-sm placeholder:text-gray-400`}
                                            aria-invalid={erro.campo === "senhaConfirmada"}
                                            autoComplete="new-password"
                                            value={senhaConfirmada}
                                            onChange={(e) => {
                                                setSenhaConfirmada(e.target.value);
                                                limparErro("senhaConfirmada");
                                            }}
                                        />
                                        <button
                                            type="button"
                                            aria-label={mostrarSenhaConfirmada ? "Ocultar senha" : "Mostrar senha"}
                                            className="absolute right-3 top-1/2 -translate-y-1/2"
                                            onClick={() => setMostrarSenhaConfirmada((atual) => !atual)}
                                        >
                                            <Image
                                                src={
                                                    mostrarSenhaConfirmada
                                                        ? "/icons/eye-off.svg"
                                                        : "/icons/eye.svg"
                                                }
                                                alt=""
                                                width={20}
                                                height={20}
                                            />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="bg-[#05479A] text-white w-full rounded-md p-3 cursor-pointer transition hover:brightness-90 shadow-sm flex items-center justify-center gap-2 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                                disabled={enviando}
                            >
                                <Image
                                    src="/icons/check.svg"
                                    alt=""
                                    width={20}
                                    height={20}
                                />
                                {enviando ? "Criando conta..." : "Criar minha conta"}
                            </button>
                        </form>
                        <p className="mt-4 text-center text-sm">
                            Já possui uma conta?{" "}
                            <a
                                href="/login"
                                className="text-[#05479A] font-semibold hover:underline"
                            >
                                Entrar
                            </a>
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
