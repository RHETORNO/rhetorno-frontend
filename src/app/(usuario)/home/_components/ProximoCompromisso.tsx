import Link from "next/link";
import type { Compromisso } from "../_lib/buscarHome";

// o servidor roda em UTC, sem o fuso a mentoria das 14h ia aparecer 17h
const FUSO = "America/Sao_Paulo";

function formatarHorario(inicio: string, fim: string) {
  const dataInicio = new Date(inicio);
  const dataFim = new Date(fim);

  const diaSemana = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: FUSO })
    .format(dataInicio)
    .replace(".", "")
    .toUpperCase();
  const dia = new Intl.DateTimeFormat("pt-BR", { day: "numeric", timeZone: FUSO }).format(dataInicio);
  const data = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: FUSO }).format(dataInicio);

  // 14:00 vira 14h00
  const hora = (valor: Date) =>
    new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: FUSO })
      .format(valor)
      .replace(":", "h");

  return { diaSemana, dia, texto: `${data}, ${hora(dataInicio)} às ${hora(dataFim)}` };
}

const classeCard =
  "flex flex-col gap-[14px] rounded-[16px] border border-[#d9d9d9] bg-white px-6 pt-5 pb-6 shadow-[0px_2px_6px_rgba(0,0,0,0.06)] dark:border-border dark:bg-card";
const classePrimario =
  "rounded-[10px] bg-[#0f1b3d] px-[18px] py-3 text-[15px] leading-5 font-semibold text-white transition hover:bg-[#0f1b3d]/90 hover:shadow-[0_4px_12px_-2px_rgba(15,27,61,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f1b3d] dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:outline-blue-300";
const classeSecundario =
  "rounded-[10px] border border-[#0f1b3d] bg-white px-[18px] py-3 text-[15px] leading-5 font-semibold text-[#0f1b3d] transition hover:bg-gray-200/90 hover:shadow-[0_4px_12px_-2px_rgba(15,27,61,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f1b3d] dark:border-blue-300/50 dark:bg-transparent dark:text-blue-200 dark:hover:bg-blue-500/10 dark:focus-visible:outline-blue-300";

type Props = {
  compromisso: Compromisso | null;
};

export default function ProximoCompromisso({ compromisso }: Props) {
  // sem nada marcado eu chamo a pessoa pra agendar em vez de deixar o card vazio
  if (!compromisso) {
    return (
      <section className={classeCard}>
        <h2 className="text-base font-semibold text-black dark:text-foreground">
          Próximo compromisso
        </h2>
        <p className="text-sm leading-5 text-[#595959] dark:text-muted-foreground">
          Você ainda não tem nada agendado. Converse por 30 minutos com uma
          mentora de RH sobre o seu currículo.
        </p>
        <Link href="/agendamento-mentor" className={`self-start ${classePrimario}`}>
          Agendar mentoria
        </Link>
      </section>
    );
  }

  const { diaSemana, dia, texto } = formatarHorario(compromisso.inicio, compromisso.fim);
  const mentor = compromisso.mentorNome
    ? `Com ${compromisso.mentorNome}${compromisso.mentorCargo ? `, ${compromisso.mentorCargo}` : ""}`
    : null;

  return (
    <section className={classeCard}>
      <h2 className="text-base font-semibold text-black dark:text-foreground">
        Próximo compromisso
      </h2>

      <div className="flex items-center gap-4">
        <time
          dateTime={compromisso.inicio}
          className="flex shrink-0 flex-col items-center rounded-[12px] bg-[#f1f3f7] px-[14px] py-2 dark:bg-muted"
        >
          <span className="text-xs font-semibold text-[#64748b] dark:text-muted-foreground">{diaSemana}</span>
          <span className="text-[22px] font-semibold tabular-nums text-[#0f1b3d] dark:text-blue-200">{dia}</span>
        </time>

        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-[18px] font-semibold text-[#2d2d2d] dark:text-foreground">
            {compromisso.tipo ?? "Análise com o RH"}
          </h3>
          <p className="text-sm text-[#595959] dark:text-muted-foreground">{texto}</p>
          {mentor && <p className="text-sm text-[#595959] dark:text-muted-foreground">{mentor}</p>}
          {/* ainda não pagou, aviso pra pessoa não achar que tá tudo certo */}
          {compromisso.aguardandoPagamento && (
            <span className="mt-1 self-start rounded-[8px] bg-[#fdf3e1] px-2 py-1 text-xs font-semibold text-[#8a5a00] dark:bg-amber-500/15 dark:text-amber-300">
              Aguardando pagamento
            </span>
          )}
        </div>
      </div>

      <div className="h-px" />

      <div className="flex flex-wrap gap-[10px]">
        {compromisso.linkChamada ? (
          <a
            href={compromisso.linkChamada}
            target="_blank"
            rel="noopener noreferrer"
            className={classePrimario}
          >
            Entrar na chamada
          </a>
        ) : (
          // a mentora ainda não colocou o link, então deixo desabilitado explicando
          <button
            type="button"
            disabled
            title="O link aparece aqui quando a mentora liberar a chamada"
            className={`${classePrimario} cursor-not-allowed opacity-60`}
          >
            Entrar na chamada
          </button>
        )}
        <Link href="/agenda" className={classeSecundario}>
          Ver agenda
        </Link>
      </div>
    </section>
  );
}
