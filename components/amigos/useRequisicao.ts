"use client";

import { useCallback, useEffect, useState } from "react";

type EstadoRequisicao<T> =
  | { situacao: "carregando" }
  | { situacao: "erro"; mensagem: string }
  | { situacao: "pronto"; dados: T };

export function useRequisicao<T>(carregar: () => Promise<T>) {
  const [estado, setEstado] = useState<EstadoRequisicao<T>>({ situacao: "carregando" });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    carregar()
      .then((dados) => ativo && setEstado({ situacao: "pronto", dados }))
      .catch((erro: Error) => ativo && setEstado({ situacao: "erro", mensagem: erro.message }));
    return () => {
      ativo = false;
    };
  }, [carregar, versao]);

  const recarregar = useCallback(() => {
    setEstado({ situacao: "carregando" });
    setVersao((atual) => atual + 1);
  }, []);

  return { estado, recarregar };
}
