"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarCheck, Check, Copy, Link2, X } from "lucide-react";
import { cancelarMentoria } from "../actions";
import { lerData } from "../_lib/horarios";
import type { MinhaMentoria } from "../_lib/tipos";

const ItemMentoria = ({ mentoria }: { mentoria: MinhaMentoria }) => {
  const [linkVisivel, setLinkVisivel] = useState(false);
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [erro, setErro] = useState("");
  const [cancelando, iniciarCancelamento] = useTransition();

  const dia = lerData(mentoria.dia);
  const semana = dia?.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
  const mes = dia?.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mentoria.link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // sem permissão para copiar
    }
  };

  const cancelar = () => {
    setErro("");
    iniciarCancelamento(async () => {
      const resultado = await cancelarMentoria(mentoria.id);
      if (resultado?.erro) setErro(resultado.erro);
    });
  };

  return (
    <li className="flex flex-col gap-3 rounded-[16px] border border-[#d9d9d9] dark:border-border bg-white dark:bg-card p-4 shadow-[0px_2px_6px_rgba(0,0,0,0.06)]">
      <div className="flex items-center gap-3">
        <div className="flex w-14 shrink-0 flex-col items-center rounded-[10px] bg-[#0f1b3d] dark:bg-blue-500 py-1.5 text-white">
          <span className="text-[11px] font-semibold uppercase opacity-70">{semana}</span>
          <span className="text-xl leading-tight font-semibold">{dia?.getDate()}</span>
          <span className="text-[11px] uppercase opacity-70">{mes}</span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-sm font-semibold text-[#2d2d2d] dark:text-foreground">{mentoria.servicoNome}</p>
          <p className="text-sm text-[#595959] dark:text-muted-foreground">
            {mentoria.hora} às {mentoria.fim}
          </p>
          <Link
            href={`/agendamento-mentor/${mentoria.mentorId}`}
            className="flex w-fit items-center gap-1.5 text-sm text-[#595959] dark:text-muted-foreground hover:text-[#0f1b3d] dark:hover:text-blue-100"
          >
            {mentoria.fotoUrl && (
              <Image src={mentoria.fotoUrl} alt="" width={20} height={20} className="size-5 rounded-full object-cover" />
            )}
            com {mentoria.mentorNome}
          </Link>
        </div>
      </div>

      {linkVisivel && (
        <div className="flex items-center gap-2 rounded-lg bg-[#e8edf8] dark:bg-blue-500/15 px-3 py-2">
          <a
            href={mentoria.link}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 flex-1 truncate text-xs font-medium text-[#0f1b3d] dark:text-blue-200 underline underline-offset-2"
          >
            {mentoria.link}
            <span className="sr-only">(abre em outra aba)</span>
          </a>
          <button
            type="button"
            onClick={copiar}
            aria-label="Copiar link"
            className="shrink-0 rounded-md p-1 text-[#0f1b3d] dark:text-blue-200 transition hover:bg-white dark:hover:bg-blue-500/20"
          >
            {copiado ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          </button>
        </div>
      )}

      {erro && (
        <p role="alert" className="text-sm font-medium text-[#c62828] dark:text-red-400">
          {erro}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-[#e5e5e5] dark:border-border pt-3">
        {confirmandoCancelamento ? (
          <>
            <span className="text-sm text-[#595959] dark:text-muted-foreground">Cancelar esta mentoria?</span>
            <span className="flex gap-1">
              <button
                type="button"
                disabled={cancelando}
                onClick={() => setConfirmandoCancelamento(false)}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#595959] dark:text-muted-foreground transition hover:bg-[#f1f3f7] dark:hover:bg-muted disabled:opacity-50"
              >
                Não
              </button>
              <button
                type="button"
                disabled={cancelando}
                onClick={cancelar}
                className="rounded-lg bg-[#c62828] px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-[#a52020] disabled:opacity-60"
              >
                {cancelando ? "Cancelando..." : "Sim, cancelar"}
              </button>
            </span>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setLinkVisivel((atual) => !atual)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-[#0f1b3d] dark:text-blue-200 transition hover:bg-[#f1f3f7] dark:hover:bg-muted"
            >
              <Link2 className="size-4" aria-hidden />
              {linkVisivel ? "Esconder link" : "Ver link da mentoria"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmandoCancelamento(true)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-[#8a8a8a] dark:text-muted-foreground transition hover:bg-[#fdecec] dark:hover:bg-red-500/10 hover:text-[#c62828] dark:hover:text-red-400"
            >
              <X className="size-4" aria-hidden />
              Cancelar
            </button>
          </>
        )}
      </div>
    </li>
  );
};

// o servidor já manda só as que ainda não acabaram, em ordem
const MinhasMentorias = ({ mentorias }: { mentorias: MinhaMentoria[] }) => {
  if (mentorias.length === 0) return null;

  return (
    <section aria-labelledby="titulo-minhas-mentorias" className="flex flex-col gap-3">
      <h2 id="titulo-minhas-mentorias" className="flex items-center gap-2 text-base font-semibold text-[#2d2d2d] dark:text-foreground">
        <CalendarCheck className="size-5 text-[#0f1b3d] dark:text-blue-200" aria-hidden />
        Suas mentorias
        <span className="rounded-full bg-[#e8edf8] dark:bg-blue-500/15 px-2 py-0.5 text-xs text-[#0f1b3d] dark:text-blue-200">{mentorias.length}</span>
      </h2>

      <ul className="grid gap-3 md:grid-cols-2">
        {mentorias.map((item) => (
          <ItemMentoria key={item.id} mentoria={item} />
        ))}
      </ul>
    </section>
  );
};

export default MinhasMentorias;
