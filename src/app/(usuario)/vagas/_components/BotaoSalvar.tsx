"use client";

import { useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { alternarVagaSalva } from "../actions";

type Props = {
  idVaga: number;
  salva: boolean;
  desabilitado: boolean;
};

export default function BotaoSalvar({ idVaga, salva, desabilitado }: Props) {
  const [pendente, iniciarTransicao] = useTransition();
  const [erro, setErro] = useState("");

  function salvar() {
    setErro("");
    iniciarTransicao(async () => {
      const resultado = await alternarVagaSalva(idVaga);
      if (resultado?.erro) setErro(resultado.erro);
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={salvar}
        disabled={pendente || desabilitado}
        aria-pressed={salva}
        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-[#d9d9d9] dark:border-border bg-white dark:bg-card px-5 text-sm font-semibold text-[#2d2d2d] dark:text-foreground transition duration-200 hover:border-[#1a56db] dark:hover:border-blue-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Bookmark
          className={`size-5 ${salva ? "fill-[#092154] dark:fill-blue-300 text-[#08142e] dark:text-blue-300" : ""}`}
          strokeWidth={2}
        />
        {pendente ? "Salvando..." : salva ? "Vaga salva" : "Salvar vaga"}
      </button>
      {erro && <p role="alert" className="text-xs text-red-600">{erro}</p>}
    </div>
  );
}

