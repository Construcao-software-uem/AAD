import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export default function CartaoRecuperacao({
  titulo,
  descricao,
  children,
}: {
  titulo: string;
  descricao: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-b from-blue-200 to-white p-6 text-black">
      <section
        aria-labelledby="titulo-recuperacao"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-slate-50 shadow-md"
      >
        <div className="flex items-center gap-2 bg-[#05479A] px-6 py-5 text-white sm:px-10">
          <Image src="/icons/graduation-cap.svg" alt="" width={24} height={24} />
          <span className="font-semibold">AAD - Agenda Acadêmica Digital</span>
        </div>
        <div className="px-6 py-8 sm:px-10">
          <h1 id="titulo-recuperacao" className="text-3xl font-bold">{titulo}</h1>
          <p className="mt-3 text-sm text-gray-600">{descricao}</p>
          <div className="mt-6">{children}</div>
          <Link
            href="/login"
            className="mt-6 block text-center text-sm font-semibold text-[#05479A] hover:underline"
          >
            Voltar para o login
          </Link>
        </div>
      </section>
    </main>
  );
}
