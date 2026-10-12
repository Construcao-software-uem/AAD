"use client";
import { useState } from "react";
import Image from "next/image";

export default function LoginPage() {
    const [mostrarSenha, setMostrarSenha] = useState(false);
  return (
    <main className="min-h-screen flex items-center justify-center bg-blue-100 text-black p-6">
        <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl md:grid-cols-2">
            <section className="bg-[#05479A] p-10 text-white">
                <h2 className="text-3xl font-bold">Conecte-se aos principais eventos acadêmicos universitários</h2>
                <p className="mt-4 text-sm">Descubra novas oportunidades, acompanhe atividades acadêmicas e participe da vida universitária em um só lugar. </p>
                <Image
                    src="/images/eventos-academicos.svg"
                    alt=""
                    width={500}
                    height={500}
                    className="mt-8 mx-auto w-full max-w-sm h-auto"/>
            </section>

            <section className="bg-slate-50 p-10 flex flex-col justify-center">
                <h1 className="text-3xl font-bold">Entrar na sua conta</h1>
                <p className="mt-2 text-sm text-gray-600">Descubra e participe de eventos universitários em Maringá!</p>
                <form className = "mt-8 space-y-4">
                    <div>
                        <label htmlFor="email" className='block mb-2' >Email institucional ou pessoal</label>
                        <div className="relative">
                                <Image
                                src="/icons/mail.svg"
                                alt=""
                                width={20}
                                height={20}
                                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                />
                            <input id="email" type="email" className = 'w-full border border-gray-300 rounded-md p-3 bg-white pl-10' autoComplete="username"/>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="senha" className='block mb-2'>Senha</label>
                        <div className="relative">
                            <Image
                                src="/icons/lock.svg"
                                alt=""
                                width={20}
                                height={20}
                                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                />
                        <input id="senha" type={mostrarSenha ? "text" : "password"}  className = 'w-full border border-gray-300 rounded-md p-3 bg-white pl-10 pr-10' autoComplete="current-password"/>
                        <button type="button" aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"} className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setMostrarSenha(atual => !atual)}>
                            <Image
                                src={mostrarSenha ? "/icons/eye-off.svg" : "/icons/eye.svg"}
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
                        <a href="/recuperar-senha" className="text-[#05479A] text-sm hover:underline">
                            Esqueceu a senha?
                        </a>
                    </div>
                    <button type="button" className="bg-[#05479A] text-white w-full rounded-md p-3 cursor-pointer transition hover:brightness-90">
                        Entrar na minha conta
                    </button>
                </form>      
                <p className="mt-4 text-center text-sm">Ainda não possui uma conta?
                    {" "}
                    <a href="/cadastro" className="text-[#05479A] font-semibold hover:underline">
                        Cadastre-se
                    </a>
                </p>
            </section>
        </div>
    </main>
  );
}