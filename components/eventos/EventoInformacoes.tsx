import type { EventoPublico } from "@/types/evento";

export default function EventoInformacoes({ evento }: { evento: EventoPublico }) {
  return (
    <section className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="rounded-2xl bg-white p-6 shadow-md">
        <h2 className="mb-3 text-2xl font-bold text-[#05479A]">
          Sobre o evento
        </h2>

        <p className="whitespace-pre-wrap break-words text-gray-700">
          {evento.descricao}
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-md">
        <h2 className="mb-3 text-2xl font-bold text-[#05479A]">
          Organização
        </h2>

        <p className="text-gray-700">
          {evento.nomeOrganizador}
        </p>
      </div>
    </section>
  );
}