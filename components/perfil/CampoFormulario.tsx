import MensagemErro from "@/components/perfil/MensagemErro";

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
      <label htmlFor={id} className="mb-2 block">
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
        className={`w-full rounded-md border bg-white p-3 shadow-sm ${
          erro ? "border-red-600" : "border-gray-300"
        }`}
      />
      <MensagemErro id={idErro} texto={erro} />
    </div>
  );
}