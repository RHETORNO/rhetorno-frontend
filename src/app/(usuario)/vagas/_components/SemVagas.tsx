import Link from "next/link";
import { SearchX } from "lucide-react";

export default function SemVagas() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[16px] border border-dashed border-[#d9d9d9] dark:border-border bg-white dark:bg-card px-6 py-14 text-center">
      <SearchX className="size-10 text-[#94a3b8] dark:text-muted-foreground" aria-hidden />
      <h2 className="text-base font-semibold text-black dark:text-foreground">Nenhuma vaga encontrada</h2>
      <p className="max-w-sm text-sm text-[#64748b] dark:text-muted-foreground">
        Tente outras palavras-chave ou remova alguns filtros.
      </p>
      <Link href="/vagas" className="text-sm font-medium text-[#1a56db] dark:text-blue-300 hover:underline">
        Ver todas as vagas
      </Link>
    </div>
  );
}