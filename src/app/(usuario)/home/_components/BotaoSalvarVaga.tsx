"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { alternarVagaSalva } from "../../vagas/actions";

type Props = {
  idVaga: number;
  titulo: string;
  salva: boolean;
};

export default function BotaoSalvarVaga({ idVaga, titulo, salva }: Props) {
  const [pendente, iniciarTransicao] = useTransition();
  const [salvaAgora, setSalvaAgora] = useOptimistic(salva);
  const [erro, setErro] = useState("");

  function alternar() {
    setErro("");
    iniciarTransicao(async () => {
      // pinta o ícone na hora, se der erro o useOptimistic volta sozinho
      setSalvaAgora(!salvaAgora);
      const resultado = await alternarVagaSalva(idVaga);
      if (resultado?.erro) setErro(resultado.erro);
    });
  }

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button
        type="button"
        onClick={alternar}
        disabled={pendente}
        aria-pressed={salvaAgora}
        aria-label={`${salvaAgora ? "Remover dos salvos" : "Salvar vaga"}: ${titulo}`}
        className="grid size-10 cursor-pointer place-items-center rounded-[10px] text-[#2d2d2d] transition hover:bg-[#f1f3f7] hover:text-[#0f1b3d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f1b3d] disabled:cursor-wait dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-blue-200 dark:focus-visible:outline-blue-300"
      >
        <Bookmark
          className={`size-6 transition-transform duration-200 ease-out ${
            salvaAgora
              ? "scale-110 fill-[#0f1b3d] text-[#0f1b3d] dark:fill-blue-300 dark:text-blue-300"
              : ""
          }`}
          strokeWidth={2}
        />
      </button>
      {erro && (
        <p role="alert" className="max-w-40 text-right text-xs text-red-600 dark:text-red-400">
          {erro}
        </p>
      )}
    </div>
  );
}
