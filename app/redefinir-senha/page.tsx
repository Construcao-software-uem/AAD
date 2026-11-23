import { Suspense } from "react";
import FormularioRedefinicao from "./formulario-redefinicao";

export default function RedefinirSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<p role="status" className="p-6">Carregando...</p>}>
      <FormularioRedefinicao searchParams={searchParams} />
    </Suspense>
  );
}
