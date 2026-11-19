import Image from "next/image";

const TAMANHO_AVATAR = 128;

type AvatarPerfilProps = {
  nome: string;
  fotoPerfil: string | null;
};

export default function AvatarPerfil({ nome, fotoPerfil }: AvatarPerfilProps) {
  const classes = "h-32 w-32 rounded-full";

  if (fotoPerfil) {
    return (
      <Image
        src={fotoPerfil}
        alt={`Foto de perfil de ${nome}`}
        width={TAMANHO_AVATAR}
        height={TAMANHO_AVATAR}
        unoptimized
        className={`${classes} object-cover`}
      />
    );
  }

  return (
    <div
      aria-label={`Sem foto de perfil: ${nome}`}
      className={`${classes} flex items-center justify-center bg-[#05479A] text-5xl font-bold text-white`}
    >
      {nome.trim().charAt(0).toUpperCase()}
    </div>
  );
}