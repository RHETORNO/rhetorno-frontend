import { connection } from "next/server";
import { buscarMentores, buscarMinhasMentorias, diaDeHoje } from "../_lib/buscarMentores";
import { filtrarMentores, lerFiltros } from "../_lib/filtros";
import { chaveDia, lerData } from "../_lib/horarios";
import CardMentor from "./CardMentor";
import FiltrosMentores from "./FiltrosMentores";
import MinhasMentorias from "./MinhasMentorias";
import SemMentores from "./SemMentores";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const ConteudoMentores = async ({ searchParams }: Props) => {
  await connection();
  const hoje = lerData(diaDeHoje()) ?? new Date();
  const filtros = lerFiltros(await searchParams, hoje);

  const [todos, minhas] = await Promise.all([buscarMentores(), buscarMinhasMentorias()]);
  const mentores = filtrarMentores(todos, filtros);

  return (
    <>
      <MinhasMentorias mentorias={minhas} />

      <FiltrosMentores filtros={filtros} hoje={chaveDia(hoje)} />

      {mentores.length === 0 ? (
        <SemMentores />
      ) : (
        <>
          <p className="text-sm text-[#595959] dark:text-muted-foreground" aria-live="polite">
            {mentores.length} {mentores.length === 1 ? "mentor disponível" : "mentores disponíveis"}
          </p>

          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {mentores.map((mentor) => (
              <li key={mentor.id}>
                <CardMentor mentor={mentor} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};

export default ConteudoMentores;
