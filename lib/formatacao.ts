import type { StatusEvento } from "@/types/evento";

export function formatarDataHora(data: Date): string {
  return data.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export const ROTULOS_STATUS_EVENTO: Record<StatusEvento, string> = {
  pendente: "Pendente de aprovação",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
  cancelado: "Cancelado",
};

export const CLASSES_STATUS_EVENTO: Record<StatusEvento, string> = {
  pendente: "bg-yellow-100 text-yellow-800",
  aprovado: "bg-green-100 text-green-800",
  rejeitado: "bg-red-100 text-red-800",
  cancelado: "bg-gray-200 text-gray-700",
};