import Link from "next/link";
import { X } from "lucide-react";
import type { Marco } from "../_lib/marcosTrilha";
import type { Filtros } from "../_lib/tipos";
import { hrefCursos } from "../_lib/utils";
import CenaTrilha from "./CenaTrilha";

type Props = {
  marcos: Marco[];
  cargoAlvo: string | null;
  filtros: Filtros;
};

const legenda = [
  { rotulo: "Concluída", ponto: "bg-[#1A56DB] dark:bg-[#9FE8FF]" },
  { rotulo: "Em andamento", ponto: "bg-[#D97706] dark:bg-[#FFB547]" },
  { rotulo: "Falta", ponto: "border border-[#94A3B8] dark:border-[#6B7FA8] bg-transparent" },
];

// sem análise ainda, a trilha mostra o caminho em si e todo marco leva pra análise
const caminhoInicial: Marco[] = [
  { id: -1, nome: "Seu currículo", estado: "em_curso", dica: "Comece aqui" },
  { id: -2, nome: "Lacunas", estado: "falta", dica: "O que falta" },
  { id: -3, nome: "Cursos", estado: "falta", dica: "Gratuitos" },
  { id: -4, nome: "A vaga", estado: "falta", dica: "Seu objetivo" },
];

// fundo transparente: o painel some na página e só a trilha aparece
const PainelTrilha = ({ marcos, cargoAlvo, filtros }: Props) => {
  const semAnalise = marcos.length === 0;
  const naTela = semAnalise ? caminhoInicial : marcos;

  const feitas = marcos.filter((marco) => marco.estado === "concluida").length;
  const andamento = marcos.filter((marco) => marco.estado === "em_curso").length;

  // clicar no marco filtra os cursos dele; clicar de novo tira o filtro
  const hrefs = semAnalise
    ? naTela.map(() => "/analise-curriculo")
    : marcos.map((marco) =>
        hrefCursos({ ...filtros, habilidade: filtros.habilidade === marco.nome ? "" : marco.nome }),
      );

  return (
    <section
      aria-labelledby="titulo-trilha"
      className="overflow-hidden rounded-[20px] border border-[#d9d9d9] bg-transparent text-[#2d2d2d] dark:border-border dark:text-foreground"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-6 pt-6 md:px-8 md:pt-7">
        <div className="flex flex-col gap-1">
          <h2 id="titulo-trilha" className="text-xl font-semibold tracking-tight text-balance md:text-2xl">
            {semAnalise ? "Sua trilha começa pelo currículo" : cargoAlvo ? `Sua trilha até ${cargoAlvo}` : "Sua trilha"}
          </h2>
          <p className="text-sm text-[#595959] dark:text-muted-foreground">
            {semAnalise
              ? "Analise o currículo e a gente desenha o caminho até a vaga."
              : `${feitas} de ${marcos.length} ${marcos.length === 1 ? "habilidade concluída" : "habilidades concluídas"}${
                  andamento > 0 ? `, ${andamento} em andamento` : ""
                }. Toque numa habilidade para ver os cursos dela.`}
          </p>
        </div>

        {!semAnalise && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-[#595959] dark:text-muted-foreground" aria-label="Legenda da trilha">
            {legenda.map((item) => (
              <li key={item.rotulo} className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${item.ponto}`} aria-hidden />
                {item.rotulo}
              </li>
            ))}
          </ul>
        )}
      </div>

      <CenaTrilha marcos={naTela} hrefs={hrefs} selecionada={filtros.habilidade} />

      {filtros.habilidade && (
        <div className="flex flex-wrap items-center gap-3 border-t border-[#d9d9d9] px-6 py-4 dark:border-border md:px-8" aria-live="polite">
          <p className="text-sm text-[#595959] dark:text-muted-foreground">
            Cursos de <span className="font-semibold text-[#1A56DB] dark:text-[#9FE8FF]">{filtros.habilidade}</span>
          </p>
          <Link
            href={hrefCursos({ ...filtros, habilidade: "" })}
            scroll={false}
            className="inline-flex items-center gap-1 rounded-full border border-[#d9d9d9] px-3 py-1 text-xs font-semibold text-[#595959] transition-colors hover:border-[#0f1b3d]/40 hover:text-[#2d2d2d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A56DB] dark:border-border dark:text-muted-foreground dark:hover:border-foreground/30 dark:hover:text-foreground dark:focus-visible:outline-[#9FE8FF]"
          >
            <X className="size-3.5" aria-hidden />
            Ver todos
          </Link>
        </div>
      )}
    </section>
  );
};

export default PainelTrilha;
