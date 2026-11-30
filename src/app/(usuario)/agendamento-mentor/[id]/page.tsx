import { Suspense } from "react";
import { notFound } from "next/navigation";
import PerfilMentor from "../_components/PerfilMentor";
import { buscarMentor, buscarMinhasMentorias } from "../_lib/buscarMentores";

const CarregarMentor = async ({ id }: { id: string }) => {
  const [mentor, minhas] = await Promise.all([buscarMentor(id), buscarMinhasMentorias()]);
  if (!mentor) notFound();
  return <PerfilMentor mentor={mentor} minhas={minhas} />;
};

const PaginaMentor = ({ params }: PageProps<"/agendamento-mentor/[id]">) => {
  return (
    <Suspense fallback={<p className="text-sm text-[#595959] dark:text-muted-foreground">Carregando mentor...</p>}>
      {params.then(({ id }) => (
        <CarregarMentor id={id} />
      ))}
    </Suspense>
  );
};

export default PaginaMentor;
