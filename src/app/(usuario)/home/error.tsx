"use client";

import { useEffect } from "react";
import { WifiOff } from "lucide-react";

type Props = {
  error: unknown;
  retry: () => void;
};

// se o supabase falhar em alguma busca da Home cai aqui, no mesmo jeito do erro de cursos
export default function ErroHome({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex flex-col items-center gap-4 rounded-[16px] border border-[#d9d9d9] bg-white px-6 py-12 text-center dark:border-border dark:bg-card">
      <WifiOff className="size-8 text-[#1a56db] dark:text-blue-400" aria-hidden />

      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-[#2d2d2d] dark:text-foreground">
          Não conseguimos carregar sua página inicial
        </h2>
        <p className="text-sm text-[#595959] dark:text-muted-foreground">
          Pode ser a sua conexão ou uma instabilidade do nosso lado. Tente de novo em instantes.
        </p>
      </div>

      <button
        type="button"
        onClick={() => retry()}
        className="cursor-pointer rounded-[10px] bg-[#0f1b3d] px-[18px] py-3 text-[15px] leading-5 font-semibold text-white transition hover:bg-[#0f1b3d]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f1b3d] dark:bg-blue-500 dark:hover:bg-blue-400"
      >
        Tentar de novo
      </button>
    </section>
  );
}
