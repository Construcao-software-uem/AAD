import { Suspense } from "react";
import { connection } from "next/server";
import Carregando from "@/components/Carregando";
import { listarInteresses } from "@/services/interesses";
import FormularioCadastro from "./formulario-cadastro";

export default function CadastroPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <CadastroComInteresses />
    </Suspense>
  );
}

async function CadastroComInteresses() {
  await connection();
  const interesses = await listarInteresses();
  return <FormularioCadastro interessesDisponiveis={interesses} />;
}
