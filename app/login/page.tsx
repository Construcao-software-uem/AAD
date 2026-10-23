"use client";

import { useState } from "react";
import Image from "next/image";

export default function LoginPage() {
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState({ campo: "", titulo: "", mensagem: "" });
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

        const email = String(formData.get("email") ?? "").trim();
        const senha = String(formData.get("senha") ?? "");

        function mostrarErro(campo: string, titulo: string, mensagem: string) {
            setErro({ campo, titulo, mensagem });
            document.getElementById(campo)?.focus();
        }

        if (!email) {
            mostrarErro("email", "E-mail obrigatório", "Informe seu e-mail.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            mostrarErro("email", "E-mail inválido", "Digite um endereço de e-mail válido.");
            return;
        }

        if (!senha.trim()) {
            mostrarErro("senha", "Senha obrigatória", "Informe sua senha.");
            return;
        }

                setErro({ campo: "", titulo: "", mensagem: "" });
        setEnviando(true);

        try {
            const resposta = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, senha }),
            });

            const corpo = await resposta.json().catch(() => null);

            if (!resposta.ok) {
                mostrarErro(
                    "",
                    corpo?.titulo ?? "Erro ao entrar",
                    corpo?.mensagem ?? "Não foi possível entrar. Tente novamente."
                );
                return;
            }

            const nomeUsuario = corpo?.usuario?.nome;
            setSucesso(
                nomeUsuario
                    ? `Bem-vindo(a), ${nomeUsuario}! Seu login foi realizado com sucesso.`
                    : "Seu login foi realizado com sucesso."
            );
            form.reset();
        } catch {
            mostrarErro(
                "",
                "Sem conexão com o servidor",
                "Não foi possível entrar. Verifique sua conexão e tente novamente."
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-linear-to-b from-blue-200 to-white text-black p-6">
            <div className="grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-2xl md:grid-cols-2 shadow-md">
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
                        className="mt-4 mx-auto w-full max-w-xs h-auto"
                    />
                </section>

                <section className="bg-slate-50 px-10 py-6 flex flex-col">
                    {/* Deixa alinhado os dois títulos principais*/}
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

                            <h1 className="text-3xl font-bold">Entrar na sua conta</h1>
                        </div>

                        <p className="mt-2 text-sm text-gray-600">
                            Descubra e participe de eventos universitários em Maringá!
                        </p>

                        <form className="mt-12 space-y-4" onSubmit={handleSubmit} noValidate>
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
                                        onClick={() =>
                                            setErro({ campo: "", titulo: "", mensagem: "" })
                                        }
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
                                        <h3 className="text-lg font-semibold">Login realizado!</h3>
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
                                <label htmlFor="email" className="block mb-2">
                                    Email institucional ou pessoal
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
                                        required
                                        className={`w-full border rounded-md p-3 bg-white pl-10 shadow-sm ${bordaCampo("email")}`}
                                        aria-invalid={erro.campo === "email"}
                                        autoComplete="username"
                                        onChange={() => limparErro("email")}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="senha" className="block mb-2">
                                    Senha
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
                                        required
                                        className={`w-full border rounded-md p-3 bg-white pl-10 pr-10 shadow-sm ${bordaCampo("senha")}`}
                                        aria-invalid={erro.campo === "senha"}
                                        autoComplete="current-password"
                                        onChange={() => limparErro("senha")}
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
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" />
                                    Manter conectado
                                </label>

                                <a
                                    href="/recuperar-senha"
                                    className="text-[#05479A] text-sm hover:underline"
                                >
                                    Esqueceu a senha?
                                </a>
                            </div>

                            <button
                                type="submit"
                                className="bg-[#05479A] text-white w-full rounded-md p-3 cursor-pointer transition hover:brightness-90 shadow-sm flex items-center justify-center gap-2 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                                disabled={enviando}
                            >
                                <Image
                                    src="/icons/log-in.svg"
                                    alt=""
                                    width={20}
                                    height={20}
                                />
                                {enviando ? "Entrando..." : "Entrar na minha conta"}
                            </button>
                        </form>

                        <p className="mt-4 text-center text-sm">
                            Ainda não possui uma conta?{" "}
                            <a
                                href="/cadastro"
                                className="text-[#05479A] font-semibold hover:underline"
                            >
                                Cadastre-se
                            </a>
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}