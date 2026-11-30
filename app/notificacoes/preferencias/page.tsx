import LinkVoltar from "@/components/ui/LinkVoltar";
import { Suspense } from "react";
import Carregando from "@/components/Carregando";
import Header from "@/components/Header";
import { exigirPagina } from "@/lib/sessao";
import { listarPreferenciasNotificacao } from "@/services/preferencias-notificacao";
import FormularioPreferencias from "./formulario-preferencias";

export default function PreferenciasNotificacaoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<Carregando />}>
        <ConteudoPreferencias />
      </Suspense>
    </div>
  );
}

async function ConteudoPreferencias() {
  const usuario = await exigirPagina(["comum"]);
  const preferencias = await listarPreferenciasNotificacao(usuario.id);

  return (
    <>
      <Header usuario={usuario} />
      <main className="flex-1 px-4 py-8 sm:px-6 text-black">
        <div className="mx-auto w-full max-w-4xl space-y-8">
          <header>
            <LinkVoltar href="/notificacoes" texto="Voltar às notificações" />
            <h1 className="mt-2 text-3xl font-bold">
              Preferências de notificação
            </h1>
            <p className="mt-2 text-sm text-text-muted">
              Escolha quais avisos personalizados você quer receber e se eles também chegam por e-mail.
              Avisos sobre seus eventos, inscrições e sua conta são sempre enviados.
            </p>
          </header>

          <FormularioPreferencias preferenciasIniciais={preferencias} />
        </div>
      </main>
    </>
  );
}
