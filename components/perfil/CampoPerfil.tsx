import type { ReactNode } from "react";

type CampoPerfilProps = {
  rotulo: string;
  children: ReactNode;
};

export default function CampoPerfil({ rotulo, children }: CampoPerfilProps) {
  return (
    <div>
      <dt className="text-sm font-medium text-gray-500">{rotulo}</dt>
      <dd className="mt-1 text-base">{children}</dd>
    </div>
  );
}