import MensagemErro from "@/components/perfil/MensagemErro";
import { CAMPO_ESTRUTURA } from "@/lib/estilos-ui";

type CampoFormularioProps = {
  id: string;
  rotulo: string;
  valor: string;
  tipo?: "text" | "email" | "password";
  autoComplete?: string;
  erro?: string;
  onChange: (valor: string) => void;
};

export default function CampoFormulario({
  id,
  rotulo,
  valor,
  tipo = "text",
  autoComplete,
  erro,
  onChange,
}: CampoFormularioProps) {
  const idErro = `${id}-erro`;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {rotulo}
      </label>
      <input
        id={id}
        name={id}
        type={tipo}
        value={valor}
        autoComplete={autoComplete}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? idErro : undefined}
        onChange={(evento) => onChange(evento.target.value)}
        className={`${CAMPO_ESTRUTURA} w-full p-3 ${erro ? "border-error" : "border-border-default"}`}
      />
      <MensagemErro id={idErro} texto={erro} />
    </div>
  );
}