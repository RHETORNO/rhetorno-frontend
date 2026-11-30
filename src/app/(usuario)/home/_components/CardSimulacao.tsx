"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { OrbState } from "@/components/bots/orb";
import type { CardAcaoDados } from "../homeMock";

// o three.js é pesado, então a Orb só carrega no navegador e depois do resto da Home
const Orb = dynamic(() => import("@/components/bots/orb").then((m) => m.Orb), {
  ssr: false,
  loading: () => <div className="aspect-square w-full" />,
});

export default function CardSimulacao({ titulo, descricao, textoBotao, link }: CardAcaoDados) {
  // quando a pessoa chega perto do card a Orb passa a "escutar", igual na sala da entrevista
  const [estado, setEstado] = useState<OrbState>("idle");
  const escutar = () => setEstado("listening");
  const descansar = () => setEstado("idle");

  return (
    <section
      onPointerEnter={escutar}
      onPointerLeave={descansar}
      onFocus={escutar}
      onBlur={descansar}
      className="grid grid-cols-[minmax(0,1fr)_88px] items-start gap-x-4 gap-y-3 rounded-[16px] border border-[#d9d9d9] bg-white px-6 pt-5 pb-6 shadow-[0px_2px_6px_rgba(0,0,0,0.06)] dark:border-border dark:bg-card"
    >
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-balance text-black dark:text-foreground">{titulo}</h2>
        <p className="text-sm leading-5 text-[#595959] dark:text-muted-foreground">{descricao}</p>
      </div>

      <Orb
        state={estado}
        interactive
        quality="low"
        label="Orbe, a entrevistadora da simulação"
        className="-mt-1"
      />

      <Link
        href={link}
        className="col-span-2 self-start justify-self-start rounded-[10px] border border-[#0f1b3d] bg-white px-[18px] py-3 text-[15px] leading-5 font-semibold text-[#0f1b3d] transition hover:bg-gray-200/90 hover:shadow-[0_4px_12px_-2px_rgba(15,27,61,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f1b3d] dark:border-blue-300/50 dark:bg-transparent dark:text-blue-200 dark:hover:bg-blue-500/10 dark:focus-visible:outline-blue-300"
      >
        {textoBotao}
      </Link>
    </section>
  );
}
