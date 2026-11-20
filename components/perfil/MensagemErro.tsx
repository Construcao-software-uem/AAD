type MensagemErroProps = {
  id: string;
  texto?: string;
};

export default function MensagemErro({ id, texto }: MensagemErroProps) {
  if (!texto) return null;

  return (
    <p id={id} className="mt-1 text-sm text-red-600">
      {texto}
    </p>
  );
}