"use client";

import { useRouter } from "next/navigation";

export default function BotaoSair() {
  const router = useRouter();

  async function sair() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={sair}
      className="bg-[#05479A] text-white rounded-md px-4 py-2 cursor-pointer transition hover:brightness-90 font-semibold"
    >
      Sair
    </button>
  );
}