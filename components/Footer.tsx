import Image from "next/image";
import Link from "next/link";

export default function Footer() {
    return (
        <footer className="bg-[#073B73] text-white">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-3">
                        <Link href="/" className="flex items-center gap-2">
                            <Image src="/icons/graduation-cap.svg" alt="" width={24} height={24} />

                            <span className="text-sm font-semibold">
                                AAD – Agenda Acadêmica Digital
                            </span>
                        </Link>

                    <p className="max-w-xs text-sm leading-relaxed text-white/70">
                        Encontre eventos e conecte-se à comunidade acadêmica
                    </p>
                </div>

                <div>
                    <h2 className="mb-3 text-sm font-semibold">Explore</h2>

                    <ul className="space-y-2 text-sm text-white/70">
                        <li>Eventos disponíveis</li>
                        <li>Categorias</li>
                    </ul>
                </div>

                <div>
                    <h2 className="mb-3 text-sm font-semibold">
                        Para organizadores
                    </h2>

                    <ul className="space-y-2 text-sm text-white/70">
                        <li>Como publicar eventos</li>
                        <li>Cadastro de organizador</li>
                    </ul>
                </div>

                <div>
                    <h2 className="mb-3 text-sm font-semibold">Ajuda</h2>

                    <ul className="space-y-2 text-sm text-white/70">
                        <li>Perguntas frequentes</li>
                        <li>Contato</li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-white/15">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
                    <p>AAD – Agenda Acadêmica Digital</p>

                    <div className="flex gap-4">
                        <span>Termos de uso</span>
                        <span>Privacidade</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}