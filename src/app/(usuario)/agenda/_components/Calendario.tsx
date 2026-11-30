"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, ChevronLeft, ChevronRight, Video } from "lucide-react";
import { chaveDia, lerData } from "../../agendamento-mentor/_lib/horarios";
import type { MinhaMentoria } from "../../agendamento-mentor/_lib/tipos";

const diasDaSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const mesmoDia = (a: Date, b: Date) => chaveDia(a) === chaveDia(b);

type Props = {
  hoje: string; // "2026-11-30", já no fuso de SP
  mentorias: MinhaMentoria[];
};

const Calendario = ({ hoje: hojeTexto, mentorias }: Props) => {
  const [hoje] = useState(() => lerData(hojeTexto) ?? new Date());

  const [mesAtual, setMesAtual] = useState(
    new Date(hoje.getFullYear(), hoje.getMonth(), 1)
  );
  const [diaSelecionado, setDiaSelecionado] = useState(hoje); //Começa com o dia de hoje selecionado.
  const [direcao, setDirecao] = useState<"anterior" | "proximo">("proximo");

  // agrupo por dia pra marcar o calendário e listar embaixo
  const porDia = new Map<string, MinhaMentoria[]>();
  for (const item of mentorias) {
    porDia.set(item.dia, [...(porDia.get(item.dia) ?? []), item]);
  }

  const ano = mesAtual.getFullYear();
  const mes = mesAtual.getMonth();

  const espacosVazios = new Date(ano, mes, 1).getDay();
  const totalDeDias = new Date(ano, mes + 1, 0).getDate();

  const dias = Array.from(
    { length: totalDeDias },
    (_, i) => new Date(ano, mes, i + 1)
  );

  const ultimoDiaMesAnterior = new Date(ano, mes, 0).getDate();
  const diasMesAnterior = Array.from(
    { length: espacosVazios },
    (_, i) => ultimoDiaMesAnterior - espacosVazios + 1 + i
  );

  const sobraNaUltimaLinha = (espacosVazios + totalDeDias) % 7;
  const diasProximoMes = Array.from(
    { length: sobraNaUltimaLinha === 0 ? 0 : 7 - sobraNaUltimaLinha },
    (_, i) => i + 1
  );

  const nomeDoMes = mesAtual.toLocaleDateString("pt-BR", { month: "long" });

  const dataPorExtenso = diaSelecionado.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const mentoriasDoDia = porDia.get(chaveDia(diaSelecionado)) ?? [];

  const hojeEstaSelecionado = mesmoDia(diaSelecionado, hoje);
  const hojeEstaNaTela =
    ano === hoje.getFullYear() && mes === hoje.getMonth();//Usado para mostrar o botão "Voltar para hoje.

  const mudarMes = (passo: number) => {
    setDirecao(passo < 0 ? "anterior" : "proximo");
    setMesAtual(new Date(ano, mes + passo, 1));
  };

  const voltarParaHoje = () => {
    const inicioDoMesDeHoje = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    setDirecao(inicioDoMesDeHoje < mesAtual ? "anterior" : "proximo");
    setMesAtual(inicioDoMesDeHoje);
    setDiaSelecionado(hoje);
  };

  const animacaoDoMes =
    direcao === "proximo" ? "slide-in-from-right-4" : "slide-in-from-left-4";

  return (
    <section className="w-full max-w-[95%] overflow-hidden rounded-[20px] border border-[#e6eaf2] dark:border-border bg-white dark:bg-card shadow-[0_18px_40px_-24px_rgba(11,20,55,0.35)]">
      <header className="flex items-center justify-between bg-[#0b1437] px-8 pt-7 pb-6">
        <h2 className="flex items-baseline gap-2 text-white" aria-live="polite">
          <span className="text-[32px] font-semibold tracking-tight first-letter:uppercase">
            {nomeDoMes}
          </span>
          <span className="text-[32px] font-light text-white/45">{ano}</span>
        </h2>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => mudarMes(-1)}
            aria-label="Mês anterior"
            className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronLeft size={26} />
          </button>
          <button
            type="button"
            onClick={() => mudarMes(1)}
            aria-label="Próximo mês"
            className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronRight size={26} />
          </button>
        </div>
      </header>

      <div className="px-6 pt-5 pb-3">
        <div className="grid grid-cols-7 pb-2 text-center">
          {diasDaSemana.map((nome, i) => (
            <span
              key={nome}
              className={`text-[16px] font-medium ${
                i === 0 || i === 6 ? "text-[#9aa3b2] dark:text-muted-foreground" : "text-[#595959] dark:text-muted-foreground"
              }`}
            >
              {nome}
            </span>
          ))}
        </div>

        <div
          key={`${ano}-${mes}`}
          className={`grid grid-cols-7 gap-1 text-center animate-in fade-in-0 duration-300 motion-reduce:animate-none ${animacaoDoMes}`}
        >
          {diasMesAnterior.map((numero) => (
            <span
              key={`anterior-${numero}`}
              aria-hidden="true"
              className="flex aspect-square items-center justify-center text-[18px] text-[#c9cfd9] dark:text-muted-foreground/40 tabular-nums"
            >
              {numero}
            </span>
          ))}

          {dias.map((dia) => {
            const ehSelecionado = mesmoDia(dia, diaSelecionado);
            const quantas = porDia.get(chaveDia(dia))?.length ?? 0;
            const extenso = dia.toLocaleDateString("pt-BR", {
              weekday: "long",
              day: "numeric",
              month: "long",
            });

            return (
              <button
                key={dia.getDate()}
                type="button"
                onClick={() => setDiaSelecionado(dia)}
                aria-pressed={ehSelecionado}
                aria-label={
                  quantas > 0
                    ? `${extenso}, ${quantas} ${quantas === 1 ? "mentoria" : "mentorias"}`
                    : extenso
                }
                className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-[14px] text-[18px] tabular-nums transition duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0b1437] dark:focus-visible:outline-blue-300 ${
                  ehSelecionado
                    ? "bg-[#c3d1ef] dark:bg-blue-500/25 font-semibold text-[#0b1437] dark:text-blue-200 ring-1 ring-[#0b1437]/30 dark:ring-blue-300/40"
                    : "text-[#2d2d2d] dark:text-foreground hover:bg-[#e8edf8] dark:hover:bg-blue-500/15 hover:text-[#0b1437af] dark:hover:text-blue-100"
                }`}
              >
                {dia.getDate()}
                {/* bolinha nos dias que têm mentoria */}
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${quantas > 0 ? "bg-[#1a56db] dark:bg-blue-500" : "bg-transparent"}`}
                />
              </button>
            );
          })}

          {diasProximoMes.map((numero) => (
            <span
              key={`proximo-${numero}`}
              aria-hidden="true"
              className="flex aspect-square items-center justify-center text-[18px] text-[#c9cfd9] dark:text-muted-foreground/40 tabular-nums"
            >
              {numero}
            </span>
          ))}
        </div>
      </div>

      <footer className="mx-6 flex flex-col gap-3 border-t border-[#eef1f6] dark:border-border py-4">
        <div className="flex min-h-[44px] items-center justify-between gap-3">
          <p className="pl-2 text-[16px] font-medium text-[#0b1437] dark:text-blue-200 first-letter:uppercase">
            {dataPorExtenso}
          </p>

          {!(hojeEstaSelecionado && hojeEstaNaTela) && (
            <button
              type="button"
              onClick={voltarParaHoje}
              className="rounded-full border border-[#c3d1ef] dark:border-blue-300/30 px-4 py-2 text-[14px] font-medium text-[#0b1437] dark:text-blue-200 transition hover:bg-[#e8edf8] dark:hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b1437] dark:focus-visible:outline-blue-300"
            >
              Voltar para hoje
            </button>
          )}
        </div>

        {mentoriasDoDia.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-dashed border-[#d9d9d9] dark:border-border px-4 py-3">
            <p className="text-[15px] text-[#595959] dark:text-muted-foreground">Nenhuma mentoria neste dia.</p>
            <Link
              href="/agendamento-mentor"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0b1437] dark:text-blue-200 underline-offset-2 hover:underline"
            >
              <CalendarPlus className="size-4" aria-hidden />
              Agendar mentoria
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Mentorias do dia">
            {mentoriasDoDia.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-3 rounded-[14px] border border-[#e6eaf2] dark:border-border px-4 py-3"
              >
                <span className="w-[104px] shrink-0 text-[15px] font-semibold text-[#0b1437] dark:text-blue-200 tabular-nums">
                  {item.hora} – {item.fim}
                </span>

                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate text-[15px] font-medium text-[#2d2d2d] dark:text-foreground">{item.servicoNome}</p>
                  <Link
                    href={`/agendamento-mentor/${item.mentorId}`}
                    className="flex w-fit items-center gap-1.5 text-[14px] text-[#595959] dark:text-muted-foreground hover:text-[#0b1437] dark:hover:text-blue-100"
                  >
                    {item.fotoUrl && (
                      <Image
                        src={item.fotoUrl}
                        alt=""
                        width={20}
                        height={20}
                        className="size-5 rounded-full object-cover"
                      />
                    )}
                    com {item.mentorNome}
                  </Link>
                </div>

                {item.encerrada ? (
                  <span className="text-[13px] font-medium text-[#8a8a8a] dark:text-muted-foreground">Encerrada</span>
                ) : (
                  item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0b1437] dark:bg-blue-500 px-3 py-2 text-[14px] font-semibold text-white transition hover:bg-[#0b1437]/90 dark:hover:bg-blue-400"
                    >
                      <Video className="size-4" aria-hidden />
                      Entrar na chamada
                      <span className="sr-only">(abre em outra aba)</span>
                    </a>
                  )
                )}
              </li>
            ))}
          </ul>
        )}
      </footer>
    </section>
  );
};

export default Calendario;
