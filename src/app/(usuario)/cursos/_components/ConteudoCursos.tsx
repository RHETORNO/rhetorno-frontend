import Link from "next/link";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/supabase/auth";
import { buscarCursos } from "../_lib/buscarCursos";
import { buscarLacunas } from "../_lib/buscarLacunas";
import { montarMarcos } from "../_lib/marcosTrilha";
import { montarTrilha } from "../_lib/montarTrilha";
import { hrefCursos, lerFiltros } from "../_lib/utils";
import AbasCursos from "./AbasCursos";
import CardCurso from "./CardCurso";
import PainelTrilha from "./PainelTrilha";
import ResumoLacunas from "./ResumoLacunas";
import SemCursos from "./SemCursos";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ConteudoCursos({ searchParams }: Props) {
  await connection();
  const filtros = lerFiltros(await searchParams);

  // 1. Quem é a pessoa e o que falta no currículo dela (as duas buscas ao mesmo tempo).
  const [user, lacunas] = await Promise.all([getCurrentUser(), buscarLacunas()]);
  // 2. Quais cursos cobrem essas lacunas (sem os filtros da tela).
  const trilha = await montarTrilha(lacunas.habilidades);
  // 3. A lista da aba escolhida e os marcos da trilha 3D (as duas buscas ao mesmo tempo).
  const [{ cursos, temMais }, marcos] = await Promise.all([
    buscarCursos(filtros, {
      idPerfil: user.id,
      lacunas,
      trilha,
    }),
    montarMarcos(user.id, lacunas.habilidades),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="py-1 text-3xl font-semibold text-black dark:text-foreground">Trilha de Cursos</h1>
        <p className="text-sm text-[#64748b] dark:text-muted-foreground">
          Cursos gratuitos para desenvolver o que falta no seu currículo
        </p>
      </header>

      <PainelTrilha marcos={marcos} cargoAlvo={lacunas.cargoAlvo} filtros={filtros} />

      <AbasCursos filtros={filtros} />

      {filtros.aba === "recomendados" && (
        <ResumoLacunas
          lacunas={lacunas}
          trilhaLonga={trilha.trilhaLonga}
          semCurso={trilha.semCurso}
        />
      )}

      {cursos.length === 0 ? (
        <SemCursos filtros={filtros} />
      ) : (
        <>
          <p className="text-sm text-[#595959] dark:text-muted-foreground">
            {temMais
              ? `Mostrando os primeiros ${cursos.length} cursos`
              : `${cursos.length} ${cursos.length === 1 ? "curso encontrado" : "cursos encontrados"}`}
          </p>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cursos.map((curso) => (
              <li key={curso.id}>
                <CardCurso curso={curso} />
              </li>
            ))}
          </ul>

          {temMais && (
            <Link
              href={hrefCursos(filtros, filtros.aba, filtros.pagina + 1)}
              scroll={false}
              className="self-center rounded-full border border-[#1a56db] dark:border-blue-400 px-5 py-2 text-sm font-semibold text-[#1a56db] dark:text-blue-300 transition-colors hover:bg-[#eaf1ff] dark:hover:bg-blue-500/15"
            >
              Carregar mais cursos
            </Link>
          )}
        </>
      )}
    </div>
  );
}
