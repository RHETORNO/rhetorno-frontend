import { Suspense } from "react";
import { buscarMinhasMentorias, diaDeHoje } from "../agendamento-mentor/_lib/buscarMentores";
import Calendario from "./_components/Calendario";

// busco no servidor e mando o "hoje" pronto, assim servidor e navegador desenham o mesmo dia
const ConteudoAgenda = async () => {
  const mentorias = await buscarMinhasMentorias({ diasAtras: 90 });
  return <Calendario hoje={diaDeHoje()} mentorias={mentorias} />;
};

const Agenda = () => {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-[40px] font-semibold text-[#2d2d2d] dark:text-foreground">Agenda</h1>
        <p className="text-xl text-[#595959] dark:text-muted-foreground">
          Veja seus agendamentos com nossos mentores através do calendário.
        </p>
      </header>

      <Suspense fallback={<p className="text-sm text-[#595959] dark:text-muted-foreground">Carregando calendário...</p>}>
        <ConteudoAgenda />
      </Suspense>
    </div>
  );
};

export default Agenda;
