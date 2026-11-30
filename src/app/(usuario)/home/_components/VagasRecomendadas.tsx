import Link from "next/link";
import type { VagaRecomendada } from "../_lib/buscarHome";
import BotaoSalvarVaga from "./BotaoSalvarVaga";

type Props = {
  vagas: VagaRecomendada[];
};

export default function VagasRecomendadas({ vagas }: Props) {
  return (
    <section className="flex flex-col gap-1 self-start rounded-[16px] border border-[#d9d9d9] bg-white px-6 pt-5 pb-3 shadow-[0px_2px_6px_rgba(0,0,0,0.06)] dark:border-border dark:bg-card">
      <div className="flex items-center justify-between gap-4 pb-2">
        <h2 className="text-base font-semibold text-black dark:text-foreground">
          Vagas recomendadas para você
        </h2>
        <Link
          href="/vagas"
          className="shrink-0 rounded-sm text-sm font-medium text-[#1a56db] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a56db] dark:text-blue-400 dark:focus-visible:outline-blue-400"
        >
          Ver todas as vagas
        </Link>
      </div>

      {/* tem análise mas nenhuma vaga ativa bateu com ela ainda */}
      {vagas.length === 0 ? (
        <p className="py-[14px] text-sm leading-5 text-[#595959] dark:text-muted-foreground">
          Ainda não encontramos vagas abertas compatíveis com a sua última
          análise. Enquanto isso, dá para explorar todas as vagas.
        </p>
      ) : (
        <ul className="divide-y divide-[#e5e5e5] dark:divide-border">
          {vagas.map((vaga) => (
            <li key={vaga.id} className="flex items-center gap-4 py-[14px]">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="text-[18px] font-semibold text-[#2d2d2d] dark:text-foreground">
                  {vaga.titulo}
                </h3>
                <p className="text-sm text-[#595959] dark:text-muted-foreground">{vaga.local}</p>
              </div>

              <span
                className={`shrink-0 rounded-[8px] px-2.5 py-1.5 text-[13px] font-semibold tabular-nums whitespace-nowrap ${
                  vaga.compatibilidade >= 80
                    ? "bg-[#e6f4ea] text-[#1e7b34] dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-[#f1f3f7] text-[#454545] dark:bg-muted dark:text-foreground/80"
                }`}
              >
                {vaga.compatibilidade}% compatível
              </span>

              <BotaoSalvarVaga idVaga={vaga.id} titulo={vaga.titulo} salva={vaga.salva} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
