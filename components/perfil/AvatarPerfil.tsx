import Image from "next/image";

type AvatarPerfilProps = {
  nome: string;
  fotoPerfil: string | null;
  tamanho?: "pequeno" | "grande";
};

export default function AvatarPerfil({
  nome,
  fotoPerfil,
  tamanho = "grande",
}: AvatarPerfilProps) {
  const dimensao = tamanho === "pequeno" ? 48 : 128;
  const classes = tamanho === "pequeno"
    ? "h-12 w-12 shrink-0 rounded-full text-lg"
    : "h-32 w-32 shrink-0 rounded-full text-5xl";

  if (fotoPerfil) {
    return (
      <Image
        src={fotoPerfil}
        alt={`Foto de perfil de ${nome}`}
        width={dimensao}
        height={dimensao}
        unoptimized
        className={`${classes} object-cover`}
      />
    );
  }

  return (
    <div
      aria-label={`Sem foto de perfil: ${nome}`}
      className={`${classes} flex items-center justify-center bg-[#05479A] font-bold text-white`}
    >
      {nome.trim().charAt(0).toUpperCase()}
    </div>
  );
}
