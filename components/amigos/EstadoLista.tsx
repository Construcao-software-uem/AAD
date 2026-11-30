import { BOTAO_SECUNDARIO } from "@/components/amigos/estilos";

type EstadoListaProps =
  | { tipo: "carregando" }
  | { tipo: "erro"; mensagem: string; onTentarNovamente: () => void }
  | { tipo: "vazio"; mensagem: string };

export default function EstadoLista(props: EstadoListaProps) {
  if (props.tipo === "carregando") {
    return <p role="status" className="py-6 text-center text-sm text-text-muted">Carregando...</p>;
  }

  if (props.tipo === "erro") {
    return (
      <div role="alert" className="space-y-3 py-6 text-center">
        <p className="text-sm text-text-muted">{props.mensagem}</p>
        <button type="button" onClick={props.onTentarNovamente} className={BOTAO_SECUNDARIO}>
          Tentar novamente
        </button>
      </div>
    );
  }

  return <p className="py-6 text-center text-sm text-text-muted">{props.mensagem}</p>;
}
